# Fix Stage-Locked Scroll Freeze, CSS Snap Jumps, and Overshoot Flights on Zoomed & Small Viewports

> **Target label:** `ready-for-agent`

## Problem Statement

On zoomed-in desktop viewports (for example 125%–150% zoom on a 1440×900 screen) and phones (such as 412×869), two defects break the stage-locked airplane choreography in `src/lib/flight-engine.ts` and `src/styles/global.css`:

1. **Late takeoff on overshoot:** When a section is taller than the viewport, `canScrollInside()` allows native scrolling inside it. Momentum, trackpad inertia, scrollbar dragging, or `html.snap { scroll-snap-type: y mandatory; }` can carry the scroll position past the boundary into the next section without going through `goTo()`. Inside `render()`, `if (F.mode === 'parked' && view !== F.target) fly(view)` reacts after the new section is already in view by playing a late takeoff off the old section/logo before landing.
2. **Premature scroll unlock mid-landing:** `goTo()` currently sets `busyUntil = performance.now() + 850 + delay` (`flight-engine.ts:765`), which expires roughly halfway through `LANDING_MS` (`1700 ms`). In addition, `wheel`, `touchmove`, and keyboard `step()` check `canScrollInside()` before checking `busyUntil`, allowing inner scrolling inside tall sections to fire while a stage transition is still taking off, scrolling, or landing.

## Solution

Tighten stage transition locking and eliminate uncommanded overshoot takeoffs across `src/lib/flight-engine.ts` and `src/styles/flight.css`:

- **Disable CSS `scroll-snap-type` while the engine is active:** Override `html.snap.flight-ready { scroll-snap-type: none; }` in `src/styles/flight.css`, preserving `scroll-snap-type: y mandatory` from `src/styles/global.css` only when `flight-engine.ts` does not load (reduced motion or Data Saver).
- **Freeze all scroll input until landing completes:** Track an explicit lock across the full transition (`takeoff` -> smooth scroll / `wait` -> `landing` -> `parked`, or `zoomin`/`reveal`/`zoomout`/`fromZoom`), clearing it the frame the plane returns to `'parked'`, and block `wheel`, `touchmove`/`touchend`, scroll keys, and duplicate nav clicks while locked — including scrolling inside tall sections.
- **Land-only recovery on accidental overshoot:** Distinguish `goTo()` transitions from passive `render()` boundary crossings (`{ overshoot: true }`). When momentum or a scrollbar drag overshoots into another stage (outside Stage 04 `cabin`, which is out of scope for this pass), skip the late takeoff and transition directly through `'wait'` into `'landing'` once scrolling settles. Keep `visibleSpot()` takeoff for intentional `goTo()` exits from tall sections and keep scroll-up targeting the top of the previous section.

## User Stories

1. As a visitor scrolling on a zoomed-in laptop (125%–150% zoom) or phone, I want wheel/swipe/key scrolling to work normally inside tall sections without unexpected CSS `mandatory` snap jumps, and I want accidental overshoots into the next section to land the plane directly instead of replaying a late takeoff.
2. As a visitor moving between stages, I want the Hero/stage takeoff overlap to stay intact while all wheel, touch, and key scroll input remains locked until the airplane finishes landing on the destination pad.
3. As a visitor using `prefers-reduced-motion: reduce` or Data Saver where the flight engine skips loading, I want CSS `scroll-snap-type: y mandatory` to remain active as a clean fallback.

## Implementation Decisions

### 1. Conditional CSS Scroll-Snap Disable (`src/styles/flight.css`)
- Keep `html.snap { scroll-snap-type: y mandatory; }` unchanged in `src/styles/global.css` (`@layer base`).
- Add inside `@layer components` in `src/styles/flight.css`:
  ```css
  html.snap.flight-ready {
    scroll-snap-type: none;
  }
  ```
- Because `initFlightEngine()` adds `flight-ready` on boot and removes it in `destroy()`, CSS snapping stays off whenever the JS engine manages stage transitions and automatically falls back when the engine is disabled.

### 2. Full-Transition Scroll Lock (`src/lib/flight-engine.ts`)
- Define `isLocked()`:
  ```ts
  const isLocked = (): boolean =>
    isZoomPhase() || (F.mode !== 'parked' && performance.now() < busyUntil);
  ```
- In `goTo(i, opts)`:
  - If `smooth && isLocked()`, return early.
  - For zoom transitions (`zoomy`), set `busyUntil` to `(kindTo === 'cabin' ? ZOOMIN_MS + REVEAL_MS : ZOOMOUT_MS + ZLAND_MS) + 300`.
  - For non-zoom `smooth` transitions, compute `delay = i !== F.target ? takeoffLead() : 0` (keeping existing ~85% overlap) and set:
    ```ts
    const scrollTravelMs = Math.min(2200, 900 + Math.abs(top - window.scrollY) * 0.25);
    busyUntil = performance.now() + delay + scrollTravelMs + LANDING_MS;
    ```
- Clear `busyUntil = 0;` in `render()` whenever `landing` or `reveal` completes (`F.mode` returns to `'parked'`) and in `destroy()`.
- Enforce `isLocked()` *before* `canScrollInside()` / `inside` checks across all user input handlers:
  - **`wheel`:** Update `lastWheelT` and `lastMag` to absorb trackpad inertia tails, then if `isLocked()` call `ev.preventDefault()` (when cancelable) and return.
  - **`keydown`:** For scroll keys (`PageDown`, `PageUp`, `Space`, `ArrowDown`, `ArrowUp`), check `isLocked()` first; if locked, `ev.preventDefault()` and return.
  - **`touchstart` / `touchmove` / `touchend`:** Track `tLocked = isLocked()` on `touchstart`; in `touchmove`, if `tLocked || isLocked()` call `ev.preventDefault()` (when cancelable) and return; in `touchend`, bail on swipe navigation if `tLocked || isLocked()` and reset `tLocked = false`.
  - **`click` (`[data-next]`, `#anchor`):** Ignore clicks to navigate while `isLocked()` is true.

### 3. Overshoot Land-Only Detection (`src/lib/flight-engine.ts`)
- Update `fly(k: number, { overshoot = false }: { overshoot?: boolean } = {})`:
  - Leave Stage 04 (`next === 'cabin' || prev === 'cabin'`) logic unchanged (deferred to dedicated cabin rework).
  - When `overshoot` is `true` on non-cabin stages:
    - Skip `'takeoff'`; set `F.away = false`, `F.fromZoom = false`, `F.target = k`, `F.mode = 'wait'`, `F.waitUntil = now + 80`, `F.lockUntil = now + 120`, and `startLoop()`.
  - When `overshoot` is `false` (`goTo`), keep existing takeoff behavior (including `logo` on Hero and `visibleSpot()` on tall sections where the parked pad has scrolled off-screen).
- In `render()` under `if (F.mode === 'parked' && view !== F.target)`:
  - When `parkOf(view) !== 'cabin' && parkOf(F.target) !== 'cabin'`, call `fly(view, { overshoot: true })`; otherwise call `fly(view)`.
- In `render()` under `F.mode === 'wait'`, when settling into `'landing'`: if `interactive` is true and `busyUntil === 0`, set `busyUntil = tNow + LANDING_MS + 100` so the overshoot landing finishes before accepting subsequent scroll steps (without locking initial un-scrolled loads).

## Testing Decisions

- **Type sync & build:** `pnpm astro sync` and `pnpm build` succeed cleanly (`0` errors, all static routes prerendered).
- **Bundle & CSS inspection:** Confirm `html.snap.flight-ready` emits `scroll-snap-type:none` after `global.css`'s `scroll-snap-type:y mandatory`, and verify `flight-engine` chunk contains the updated lock/overshoot logic.
- **PR Preview deployment:** Branch off `feat/plane-flight-animation`, open a PR targeting `feat/plane-flight-animation`, and verify the new Cloudflare Workers preview URL via GitHub Actions.

## Out of Scope

- Changing stage timing constants or adding a duration config (`Q1`, `Q2` — scheduled for the follow-up pass after this PR).
- Modifying Stage 04 (`cabin`) zoom-in/zoom-out choreography or cabin overshoot behavior (`Q8` — scheduled for its own overhaul).
- Modifying header auto-hide behavior (`site-ui.ts`, `Header.astro`, `marketing.css`).
