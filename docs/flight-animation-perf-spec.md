# Optimize Homepage Plane Animation for Core Web Vitals, Smooth Native Scrolling, and SEO

> **Target label:** `ready-for-agent`

## Problem Statement

The homepage (`/`) currently loads and boots the 7-stage airplane animation engine eagerly on `DOMContentLoaded` (`src/components/home/FlightController.astro` + `src/lib/flight-engine.ts`, 16.6 KB raw JS) and intercepts all scrolling via non-passive `wheel` and `touchmove` listeners (`{ passive: false }`). While the page is already statically prerendered with zero third-party animation dependencies, this architecture creates measurable performance, responsiveness, and SEO risks:

1. **Critical-path competition (LCP / TBT):** `initFlightEngine()` downloads, parses, and immediately executes synchronous `getBoundingClientRect()` layout measurements on `DOMContentLoaded`, competing with the Hero LCP image (`hero-classroom.webp`) and `Be Vietnam Pro` font paint — even for `prefers-reduced-motion: reduce`, `saveData`, and small-screen mobile visitors who gain little or nothing from the plane overlay.
2. **Main-thread scroll blocking (INP / Lighthouse):** Non-passive `wheel` and `touchmove` listeners on `window` force the browser to block compositor-thread scrolling on every scroll gesture, fail Lighthouse's passive-listener audit, and introduce ~1.1 s `takeoffLead()` scroll delays that feel sluggish during normal scrolling.
3. **Redundant DOM, GPU blur filters, and layout thrashing:** `PLANE_SVG` (21 SVG elements) is injected twice (`.plane__body` + `.plane__shadow`), `.plane__shadow` rasterizes `filter: blur(4px)` every frame (including up to `15×` scale during Stage 04 cabin zoom), `will-change: transform` is permanently pinned on `.plane`, `.plane__body`, `.plane__shadow`, and `.cloud`, and un-debounced `relayout()` fires on `resize`, `load`, `document.fonts.ready`, and `ResizeObserver(document.body)`.
4. **Crawler visibility edge case (SEO):** Adding `html.flight-ready` flips Stage 05 semester cards (`.case`) to `opacity: 0; transform: translateX(-60px)` until `#khoa-hoc` receives `.is-current`. Headless JS-rendering crawlers (e.g., Googlebot WRS rendering a tall viewport without scrolling) can capture those four cards as invisible.

## Solution

Combine **Tier 1 (zero-critical-path loading, GPU/DOM hygiene, SEO visibility safeguard)** and **Tier 2 (passive native scrolling + `IntersectionObserver`-driven flight)** across `FlightController.astro`, `flight-engine.ts`, `flight.css`, `HeroStage.astro`, and `site-ui.ts`:

- **Defer & conditionally lazy-load** `flight-engine.ts` via dynamic `import()` after initial paint/idle (or first user interaction), skipping the plane engine entirely when `prefers-reduced-motion: reduce`, `navigator.connection?.saveData`, or viewport `< 768px` matches — while keeping `cabin-seats.ts`, sticky header shadow (`site-ui.ts`), and Hero primary CTA (`<a href="#tran-tro" data-next>`) working progressively with zero JS dependency.
- **Eliminate scroll-hijacking** by removing the non-passive `wheel`, `touchmove`, `touchstart`, `touchend`, and `keydown` pager listeners (~130 lines), restoring compositor-thread native scrolling with gentle desktop CSS `scroll-snap-type: y proximity`, and driving active stage state (`.is-current`, `.rail` active dot) and plane transitions (`fly(stageIndex)`) from an `IntersectionObserver` watching `[data-stage]`.
- **Keep explicit click-to-fly choreography intact** on `.rail__dot`, `[data-next]`, and same-page `#anchor` links (including Stage 04 cabin zoom-in/zoom-out), while letting passive native scroll through Stage 04 animate cleanly without calling `window.scrollTo` or hijacking scroll position.
- **Trim GPU & layout overhead** by replacing the duplicated blurred shadow `<svg>` with a single CSS radial-gradient ellipse, scoping `will-change: transform` to active flight/stage states, coalescing `relayout()` into a single `requestAnimationFrame` pass, gating `window.__flight` behind `import.meta.env.DEV`, and ensuring Stage 05 `.case` cards remain `opacity: 1` by default for crawlers and initial paint.

## User Stories

### Fast First Paint & Progressive Enhancement

1. As a first-time visitor loading `/`, I want the Hero headline, classroom photo (LCP), and CTAs to paint immediately without waiting on airplane animation JS or forced synchronous layout calculations, so that the page feels instant.
2. As a visitor clicking the Hero `Bắt đầu hành trình` CTA before the flight script finishes idle-loading (or with reduced motion / Save-Data / mobile viewport), I want it to navigate smoothly to `#tran-tro` using a standard anchor link, so that the primary CTA never feels broken.
3. As a visitor with `prefers-reduced-motion: reduce`, Data Saver (`saveData`), or a mobile viewport (`< 768px`), I want the homepage to skip downloading `flight-engine.ts` altogether while still rendering the sticky header scroll shadow, Stage 04 cabin seat pagination, Stage 05 suitcase cards, and Stage 07 runway cleanly.

### Smooth Native Scrolling & Flight Choreography

4. As a desktop visitor scrolling `/` with a trackpad, mouse wheel, scrollbar, or keyboard, I want completely native, 60 fps compositor-thread scrolling with gentle proximity snapping between stages and zero scroll blocking or 1-second scroll lag.
5. As a desktop visitor scrolling from one stage to the next, I want the airplane to launch from the header logo (after the idle intro), fly along its curved Bézier arcs between landing pads (`tr`, `tl`, `runway`), and land cleanly on the active stage's pad ring without fighting my scroll direction.
6. As a desktop visitor scrolling natively into or out of Stage 04 (`Đội ngũ`), I want the plane to transition cleanly out of view and reveal the drifting clouds and cabin fuselage without abrupt `window.scrollTo` jumps or scroll locking.
7. As a desktop visitor clicking a `.rail` stage dot, the Hero `Bắt đầu hành trình` CTA, or a `#section` anchor link, I want the full intentional flight choreography (including smooth scrolling to the target stage and the signature Stage 04 `15×` cabin zoom-in / zoom-out veil transition) to play cleanly.

### Visual Efficiency & SEO Safety

8. As a visitor on a laptop or integrated GPU, I want the airplane's ground shadow to render softly beneath the plane without duplicating the 21-node SVG or running a per-frame Gaussian blur filter, and without holding idle `will-change` compositor layers when the plane is parked or off-stage.
9. As a search engine crawler (such as Googlebot WRS) rendering `/` without scrolling, I want all 4 Stage 05 semester suitcase cards (`.case`) and all stage copy to remain visible (`opacity: 1`) in the rendered DOM rather than hidden behind a scroll-gated JS class.

## Implementation Decisions

### 1. Deferred, Guarded Dynamic Boot (`src/components/home/FlightController.astro`)

- Replace eager static `import { initFlightEngine } from '../../lib/flight-engine'` with a lightweight inline bootstrap script:
  - Always initialize `initCabinSeats()` lazily (either via `IntersectionObserver` on `[data-seats]` with `rootMargin: '200px'` or on idle — keeping `cabin-seats.ts` out of the critical path too).
  - Compute eligibility before requesting `flight-engine.ts`:
    ```ts
    const shouldBootFlight = () => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const desktop = window.matchMedia('(min-width: 768px)').matches;
      const saveData = Boolean(
        (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData,
      );
      return !reduced && desktop && !saveData;
    };
    ```
  - If `shouldBootFlight()` is `false`, **do not import `flight-engine.ts`** (0 bytes downloaded/parsed).
  - If `shouldBootFlight()` is `true`, defer `import('../../lib/flight-engine').then((m) => m.initFlightEngine())` until the earliest of:
    1. `requestIdleCallback` (with `{ timeout: 800 }`, or `setTimeout(..., 250)` fallback where `requestIdleCallback` is unavailable), OR
    2. First user interaction (`scroll`, `pointerdown`, `keydown` — `{ once: true, passive: true }`) so an eager scroller/clicker triggers boot immediately.
  - Because the Hero logo intro already waits ~1,100 ms in the original design, adjust the engine's internal intro delay relative to `performance.now()` (e.g., `Math.max(250, 1100 - performance.now())`) so the intro takeoff timing feels consistent even after deferred boot.
  - If a desktop user resizes across `768px` or toggles `prefers-reduced-motion` during a session, handle graceful teardown (`destroy` / hide plane + disconnect observers) when motion is disabled or viewport drops below `768px`.

### 2. Progressive Fallbacks Outside `flight-engine.ts`

- **`src/components/home/HeroStage.astro`:** Change the primary CTA from `<button class="btn btn--primary" type="button" data-next>` to `<a class="btn btn--primary" href="#tran-tro" data-next>`. When `flight-engine.ts` is not loaded (or before idle boot), clicking it performs native anchor navigation to `#tran-tro`. When `flight-engine.ts` is active, its click handler intercepts `[data-next]` and runs `goTo(currentIndex + 1, { focus: true })`.
- **`src/lib/site-ui.ts`:** Remove the `if (!document.querySelector('[data-stage]'))` guard around the passive `.site-header` `is-scrolled` listener so every page — including `/` when `flight-engine.ts` is skipped or deferred — gets the sticky header elevation shadow from one single place. Remove the duplicate `headerState()` function from `flight-engine.ts`.

### 3. Passive Native Scrolling + `IntersectionObserver` Stage Tracking (`src/lib/flight-engine.ts` & `src/styles/flight.css`)

- **Remove all non-passive scroll hijacking** from `src/lib/flight-engine.ts`:
  - Delete `wheel` (`{ passive: false }`), `touchstart`, `touchmove` (`{ passive: false }`), `touchend`, `keydown` (`ArrowUp`/`ArrowDown`/`PageUp`/`PageDown`/`Space` hijack), `canScrollInside()`, `step()`, `lastWheelT`, `lastMag`, and `takeoffLead()` delay-before-scroll.
  - Keep **only** `{ passive: true }` listeners on `scroll` (lightweight `rAF`-throttled parked-plane position sync) and `resize`.
- **Restore gentle native CSS scroll-snap (`src/styles/flight.css`):**
  - Replace the blanket `html.snap { scroll-snap-type: none; }` override at `flight.css:1389-1390` with:
    ```css
    html.snap {
      scroll-snap-type: none;
    }

    @media (min-width: 768px) and (prefers-reduced-motion: no-preference) {
      html.snap {
        scroll-snap-type: y proximity;
      }
    }
    ```
  - Existing `.stage { scroll-snap-align: start; }` and `.site-footer { scroll-snap-align: end; }` already align cleanly with `scroll-padding-top: var(--header)` (verify `html.snap` sets `scroll-padding-top: var(--header)` so native anchor jumps and proximity snaps never tuck headings under the sticky header).
- **Drive stage changes via `IntersectionObserver`:**
  - Observe all `[data-stage]` sections with an `IntersectionObserver` configured with a centered viewport band (e.g., `rootMargin: '-35% 0px -35% 0px'`, `threshold: 0`) — or multi-threshold `[0, 0.25, 0.5]` selecting the stage with the largest visible intersection ratio.
  - When the observed active stage index `nextIdx` changes:
    - Call `setActive(nextIdx)` (updates `.is-current` on `[data-stage]` and `aria-current` on `.rail__dot`).
    - Call `fly(nextIdx, { source: 'scroll' })`.
- **Differentiate `source: 'scroll'` vs. `source: 'nav'` for Stage 04 (`cabin`):**
  - **`source: 'nav'` (`.rail__dot`, `[data-next]`, `#anchor` clicks):** Keep the full `zoomin → jumpTo → reveal` (entering Stage 04) and `zoomout → jumpTo → landing` (leaving Stage 04) choreography, plus smooth `window.scrollTo({ top, behavior: 'smooth' })` for non-cabin targets without the 1.1 s `takeoffLead` stall (scroll begins immediately while the plane takes off cleanly).
  - **`source: 'scroll'` (native user scrolling):** Never call `window.scrollTo` or `jumpTo`.
    - Entering `cabin` via native scroll: fly the plane cleanly off/away (or run a brief non-blocking zoom-fade while `.cabin-arrive` plays) and hide the plane without locking or jumping scroll.
    - Leaving `cabin` via native scroll: skip `zoomout`'s `jumpTo` and transition straight into `landing` toward the newly visible stage's pad.
- **Lightweight parked-position tracking on passive scroll:**
  - While `F.mode === 'parked'` on a visible pad (`tr`, `tl`, `runway`), the `{ passive: true }` `scroll` handler schedules a single `rAF` to update `plane.style.transform` (`p.y - window.scrollY`) and `vis` opacity — doing zero `getBoundingClientRect()` reads during scroll.
  - When `F.mode === 'parked'` and the plane is hidden (`logo`, `cabin`, or `F.away`), the scroll listener exits in O(1) without queuing a `rAF`.

### 4. Debounced Layout & Narrower Observation (`src/lib/flight-engine.ts`)

- Coalesce `relayout()` behind a single `requestAnimationFrame` token (`relayoutRaf`):
  ```ts
  let relayoutRaf = 0;
  function scheduleRelayout(): void {
    if (relayoutRaf) return;
    relayoutRaf = requestAnimationFrame(() => {
      relayoutRaf = 0;
      layout();
      render();
    });
  }
  ```
- Bind `scheduleRelayout` to `resize`, `load`, and `document.fonts.ready`.
- Replace `new ResizeObserver(() => relayout()).observe(document.body)` with observing `#main` (if present, else `document.body`) routed through `scheduleRelayout()`, and ignore width/height deltas `< 1px` to avoid spurious layout loops.
- Gate `window.__flight` debug exposure behind `if (import.meta.env.DEV)`.

### 5. Lighter Plane Shadow & GPU Layer Hygiene (`src/lib/flight-engine.ts` & `src/styles/flight.css`)

- **Single SVG injection:** Change `src/lib/flight-engine.ts:165` from:
  ```ts
  plane.innerHTML = `<div class="plane__shadow">${PLANE_SVG}</div><div class="plane__body">${PLANE_SVG}</div>`;
  ```
  to:
  ```ts
  plane.innerHTML = `<div class="plane__shadow"></div><div class="plane__body">${PLANE_SVG}</div>`;
  ```
- **Zero-blur CSS elliptical shadow (`src/styles/flight.css`):**
  - Remove `filter: blur(4px)` and `.plane__shadow svg` rules.
  - Style `.plane__shadow` as a soft radial-gradient oval (`background: radial-gradient(ellipse at center, rgba(23, 17, 45, 0.32) 0%, rgba(23, 17, 45, 0.14) 48%, transparent 72%)`), sized to match the plane footprint (`width: 82%; height: 22px; border-radius: 50%`). Keep the altitude offset, horizontal flip, and scale/opacity modulation in `draw()` so the shadow still shrinks and fades cleanly with altitude — at a fraction of the GPU raster cost.
  - Evaluate `.plane__body svg { filter: drop-shadow(...); }` — remove or replace with a lightweight static stroke contrast if frame profiling shows raster spikes during `ZOOM_MAX = 15` cabin zoom.
- **Scoped `will-change`:**
  - Remove permanent `will-change: transform` from `.plane`, `.plane__body`, `.plane__shadow`, and `.cloud` (`flight.css:390, 401, 570`).
  - Apply `will-change: transform` only on `.plane.is-flying`, `.plane.is-flying .plane__body`, `.plane.is-flying .plane__shadow`, and `.is-current .cloud` (and `.zoomveil` only while visible via an `.is-veiling` class).

### 6. SEO Visibility Safeguard for Stage 05 Suitcases (`src/styles/flight.css` & `src/lib/flight-engine.ts`)

- Remove the `opacity: 0; transform: translateX(-60px);` default hidden state on `.case` in `src/styles/flight.css:1057-1071`.
- Keep `.case` rendered at `opacity: 1; transform: none;` by default (so initial HTML, Googlebot WRS, reduced-motion, mobile, and Save-Data all render every semester card visibly).
- For the desktop arrival motion when scrolling/navigating into Stage 05:
  - Only arm the slide-in animation after a real user interaction/scroll event (`html.flight-interactive`) OR trigger a purely additive `@keyframes case-arrive` (`from { opacity: 0.01; transform: translateX(-48px); } to { opacity: 1; transform: none; }` with `animation-delay: calc(var(--i) * 100ms)` and `animation-fill-mode: backwards`) when `#khoa-hoc` transitions into `.is-current` while `html.flight-interactive` is set.
  - Because `html.flight-interactive` is never added on initial non-scrolled crawler render, Googlebot WRS always sees all 4 `.case` cards at full `opacity: 1`.

## Testing Decisions

- **No new automated test framework in this pass** (aligned with the current UI prototype milestone).
- **Build & bundle verification gates:**
  - `pnpm astro check` and `pnpm build` pass cleanly with zero TypeScript or Astro errors.
  - Inspect `dist/client/_astro/` output to confirm `flight-engine` is emitted as a separate async chunk (not statically imported in the initial entry chunk) and is smaller than the current 16.6 KB baseline.
- **Manual browser & Lighthouse verification (desktop `1440×900` + mobile `390×844`):**
  1. **Network / lazy-load check:** On desktop, verify `flight-engine` chunk loads _after_ initial paint; on mobile (`390×844`), `prefers-reduced-motion: reduce`, and Save-Data (`navigator.connection.saveData`), verify `flight-engine` chunk is **never fetched** (0 requests).
  2. **Lighthouse audit on `/`:** Confirm zero _"Does not use passive listeners to improve scrolling performance"_ warnings, zero CLS, improved TBT/LCP, and visible Stage 05 content in a tall non-scrolled viewport snapshot (simulating Googlebot WRS).
  3. **Interactive choreography check (desktop):**
     - Smooth native wheel/trackpad/keyboard scrolling through all 7 stages + footer, with proximity snapping and zero scroll blocking.
     - Logo takeoff intro fires cleanly; plane flies and lands on pads for Stages 02, 03, 05, 06, and 07 runway; parked plane stays aligned to its pad during scroll.
     - Native scroll into/out of Stage 04 (`Đội ngũ`) never jumps or locks scroll; clicking `.rail` dot 04 or `#doi-ngu` plays the full cabin zoom-in/zoom-out transition.
     - Clicking Hero `Bắt đầu hành trình`, `.rail` dots, and `#anchor` links navigates cleanly with focus management.
  4. **Fallback check (mobile & reduced motion):** Hero `Bắt đầu hành trình` jumps to `#tran-tro`, sticky header gains `.is-scrolled`, Stage 04 cabin seat pagination still works, and all Stage 05 cards are visible.

## Out of Scope

- Changing visual copy, layout structure, color tokens, or sub-pages (`/ve-chung-toi`, `/phuong-phap`, `/doi-ngu`, `/khoa-hoc`, `/khoa-hoc/[slug]`, `/cam-nhan`, `/hoc-phi`, `/hop-tac`, `/dang-ky`, `/login`).
- Image compression, font self-hosting, or global CSS splitting outside the homepage flight animation (`FlightController.astro`, `flight-engine.ts`, `flight.css`, `HeroStage.astro`, `site-ui.ts`).
- Introducing third-party animation libraries (GSAP, Framer Motion, Lenis) or automated Playwright/Vitest test suites.
- Deleting the `ldv-demo/` reference folder (remains deferred to the final PR #1 cleanup commit).

## Further Notes

- **CSS `scroll-padding-top`:** Verify `html.snap` (or `html`) defines `scroll-padding-top: var(--header)` so native `#tran-tro` anchor jumps and `scroll-snap-type: y proximity` land directly beneath the sticky header without clipping stage eyebrows or landing pads.
- **Stage 04 `IntersectionObserver` sensitivity:** Because Stage 04 (`#doi-ngu`) is full-viewport height, test rapid scrolling across Stage 03 → 04 → 05 to confirm `F.mode` never gets stuck in `takeoff`/`wait`/`zoomin` and always settles cleanly on the currently visible stage.
- **Reference baseline (pre-optimization on commit `a080922`):**
  - `FlightController` bundle: `16,576 bytes` raw (eagerly loaded on `DOMContentLoaded`).
  - `index` flight CSS (`src/styles/flight.css`): `17,970 bytes` raw.
