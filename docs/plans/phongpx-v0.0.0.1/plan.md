---
build_id: phongpx-v0.0.0.1
requirement: ./requirement.md
created_at: 2026-12-20
---

# Plan — Homepage: consistent plane transitions that fit the screen and run smoothly on every device (phongpx-v0.0.0.1)

## Problem Statement

The homepage is a chain of 8 stages joined by a flying plane. It only behaves as designed on a
large, fast screen. On laptops most stages are taller than the screen (stage 03 by 64% at
1366×633), so the browser and the engine fight over the scroll and the same key or wheel notch
gives different results. A normal stage change takes about 3.4 seconds and ignores input meanwhile.
Without a GPU, entering and leaving stage 04 drops to 47 fps.

What shapes the solution:

- Order of work: #13 (layout), then #14 (smoothness), then #15 (input). #15 is accepted on top of
  the layout of #13.
- No Playwright, no CI change and no animation library. Logic gets unit tests with `node --test`;
  browser behaviour is checked by hand or with temporary scripts that are not committed.
- The content of the stages and the subpages do not change. The subpages share `global.css` and
  `marketing.css` with the homepage.
- INV-001 (layer boundaries) applies to the homepage code. No other invariant is touched, and there
  is no accepted ADR yet.

### Reading of the requirement

Two criteria were made precise at the plan gate (Revision 1 of the requirement). Both follow the
decision already recorded in issue #14.

| REQ    | Before Revision 1                                                      | Since Revision 1                                                                                             | Why                                                                                                                                          |
| ------ | ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| REQ-05 | "more than 10% of the frames of the **first transition**"    | **Every** transition is measured; the first one that is slow switches the page to `lite` for the rest of the session. | 01→02 runs at 60 fps even without a GPU. Measuring only that one would never detect a weak device, and stage 04 would stay slow.             |
| REQ-04 | at least 55 fps at stage 04 without a GPU, no level named    | Measured once the page has switched to `lite` by itself. The slow transition that triggers the switch is not counted. | #14 accepts one stutter on a weak device and keeps the clouds on every other device. With every cloud shown, only 47–54 fps was measured. |

## Before vs After

| REQ    | Aspect                          | Before (today)                                                                                                                                        | After (phongpx-v0.0.0.1)                                                                                                                              | Impact to end-user                                                                                             |
| ------ | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| REQ-01 | Stage height on laptops         | Only 2560×1305 fits all 8 stages. At 1366×633 every stage overflows, by 16% to 64%.                                                                   | All 8 stages fit at the 8 standard sizes, with body text of 14 px or more.                                                                            | Parents on a laptop see a whole stage at a glance, without hunting for the part that is cut off.               |
| REQ-02 | Long stages on small screens    | The page scrolls freely through a long stage, and a strong swipe can run past its edge into the next one.                                             | A long stage scrolls inside and stops at its edge. Only a gesture that starts at the edge changes the scene.                                          | Phone readers finish a stage at their own pace and are not thrown into the next one.                           |
| REQ-03 | Landing spot                    | Pad and plane have fixed sizes. After a resize the page can end up on another stage.                                                                  | The plane lands on the centre of the pad at the standard sizes; a resize keeps the stage and puts the plane back on its pad.                          | The scene looks finished on their screen, and resizing the window does not lose their place.                   |
| REQ-04 | Flight into and out of stage 04 | 47 fps with 26–27% slow frames at 1440×789, 2x, without a GPU.                                                                                        | At least 55 fps with fewer than 5% slow frames. Unchanged look with a GPU.                                                                            | Visitors on a computer without graphics acceleration meet the team without a stuttering picture.               |
| REQ-05 | Effects on weak devices         | Every device gets the same effects.                                                                                                                   | A slow device switches to `lite` by itself (no clouds, a fade for stage 04) and stays there for the session.                                          | An older device gets a smooth page with nothing to set up.                                                     |
| REQ-06 | Speed of the plane turn         | Tied to the refresh rate: about 0.34 s at 60 Hz and 0.14 s at 144 Hz. A stalled frame makes the plane jump.                                           | Same duration at 60 and 144 Hz, within 10%. After a stall the plane continues from where it was.                                                      | The flight looks as natural on a gaming screen as on an office one, with no sudden jumps.                         |
| REQ-07 | Keys, wheel, touchpad, touch    | One input may change the stage, nudge the page by 40 px, or be ignored during a flight. At 1536×826, leaving stage 02 or 03 takes 3 wheel notches.    | One input moves exactly one stage. One command given during a flight is remembered. `Home`, `End`, dots, CTAs and `#` links go to their target.       | Visitors get where they want with one move, and the page reacts the same way on any computer.                  |
| REQ-08 | Time of a transition            | About 3.4 s for a normal one. The page waits about 1.1 s for the take-off before it moves.                                                            | The plane moves within 100 ms. A normal transition ends within 1.5 s, stage 04 within 2 s.                                                            | Going through the 8 stages no longer feels like waiting.                                                       |
| REQ-09 | Check on real devices           | Figures come from Chrome emulation only.                                                                                                              | Smoothness and behaviour are checked on real laptops and phones, and on 5 browsers, before the merge.                                                 | The people who reported the problem find it solved on their own device.                                        |
| REQ-10 | `Tab`, `Ctrl+F`, `#hash`, Back  | The engine follows the scroll position, so the page can rest between two stages, with the plane flying in late.                                       | Each of them, and a reload, shows the right stage with the plane on its pad.                                                                          | Keyboard users, and people coming back to the page, land on what they were looking for.                        |
| REQ-11 | Engine failure, reduced motion  | Without the engine the page scrolls, but the browser forces it to the top of a stage (`scroll-snap: mandatory`), which makes long stages hard to read. | The page scrolls normally if the engine fails or is not ready after 3 s. With reduced motion or Data Saver, native scrolling with no snapping back.   | The content is always readable, including for people sensitive to motion or short on data.                     |
| REQ-12 | Dot rail                        | Hidden below 1280 px. The current dot is only shown visually: its `aria-current` is empty, which means "not current" to assistive technology.         | Visible at every size, showing the current stage out of 8, to screen readers too.                                                                     | Everyone knows how far along they are and can jump to any stage, on a phone too.                               |

## Backward Compatibility

| Impact                                                                  | Who/what is affected                          | Resolution                                                                                                                             |
| ----------------------------------------------------------------------- | --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| The vertical scrollbar disappears and the page cannot rest between two stages while the engine runs | Homepage visitors with a mouse | Trade-off accepted in the requirement. The dot rail shows the position. Native scrolling stays when the engine is off.                  |
| Shared styles                                                           | Every subpage (same stylesheets and header)   | Size changes are limited to the homepage. Subpages keep their look and scrolling (checked in G-01). If #14 changes the shared header, it must look the same. |
| Existing links `/#tran-tro`, `/#khoa-hoc`, …                            | Bookmarks, shared links, links from subpages  | The 8 stage ids are kept, and each link opens its stage (REQ-10).                                                                      |
| The phone header hides and returns with the page scroll                 | Phone visitors                                | Kept when the scroll happens inside a stage (G-06).                                                                                    |
| New URL parameter `?fx=lite` / `?fx=full`, and a value kept for the browser session | Testers; weak devices              | Optional. Without it the page chooses by itself. Nothing is sent to a server.                                                          |
| Data, migrations, APIs, configuration                                   | None                                          | The homepage is prerendered and this version touches none of them.                                                                     |
| Rollback                                                                | Production                                    | Reverting the pull request restores today's page. A leftover session value is ignored by the old code.                                 |

## WBS

Goals are **outcomes**, not technical tasks — the builder decides how. `State`
is maintained by `/vinci:build`: `To Do` → `WIP` → `Done` (or `Dropped`
after a scope change).

| ID   | Goal                                                        | Covers                 | Depends on                         | State |
| ---- | ----------------------------------------------------------- | ---------------------- | ---------------------------------- | ----- |
| G-01 | Every stage fits one screen, and nothing is lost on small ones | REQ-01, REQ-02      | —                                  | To Do |
| G-02 | The plane lands on its pad at every size                    | REQ-03                 | G-01                               | To Do |
| G-03 | The flight is smooth on weak devices and at any refresh rate | REQ-04, REQ-05, REQ-06 | G-02                               | To Do |
| G-04 | One input is one command, and the page never gets stuck     | REQ-07, REQ-11         | G-01, G-03                         | To Do |
| G-05 | The page and the plane move together, in half the time      | REQ-08                 | G-04                               | To Do |
| G-06 | Long stages are read by scrolling inside them               | REQ-02                 | G-04, G-05                         | To Do |
| G-07 | Visitors always know where they are and reach any stage     | REQ-10, REQ-12         | G-05, G-06                         | To Do |
| G-08 | The version is accepted on real devices and browsers        | REQ-09                 | G-01, G-02, G-03, G-04, G-05, G-06, G-07 | To Do |

### G-01 — Every stage fits one screen, and nothing is lost on small ones
- **Outcome:** on laptops and desktops each of the 8 stages is seen whole. On phones, short windows
  and zoomed pages everything can still be read.
- **Definition of Done:**
  - [ ] FT-phongpx-v0.0.0.1-01 and FT-phongpx-v0.0.0.1-02 pass
  - [ ] before/after screenshots of the 8 stages at 1920×945 show no noticeable difference
  - [ ] `/khoa-hoc`, `/hoc-phi` and `/phuong-phap` look the same before and after at 1440×789 and 390×760
  - [ ] no text, link or image of a stage is removed or moved to another page
  - [ ] `[approval: PO]` the look at 1920×945 and 1366×633, and any stage among 02, 03 and 05 that
        still has to scroll inside at a standard size (listed with its size and ratio)
  - [ ] Unit tests: `N/A — the goal changes layout only`; if it adds logic, that logic has unit
        tests mapped in `docs/test-cases/unit-tests/phongpx-v0.0.0.1.md`
- **Feature tests:** FT-phongpx-v0.0.0.1-01, FT-phongpx-v0.0.0.1-02
- **Human time:** PO: about 30 min to look at the screenshots and approve.
- **Notes:**

### G-02 — The plane lands on its pad at every size
- **Outcome:** the parked plane sits on the centre of the pad of its stage, and a resize changes
  neither the stage nor that.
- **Definition of Done:**
  - [ ] FT-phongpx-v0.0.0.1-03 passes
  - [ ] plane, pad and pad label do not cover any text or button at the standard sizes
  - [ ] unit tests cover the new or changed logic; mapped in `docs/test-cases/unit-tests/phongpx-v0.0.0.1.md`
- **Feature tests:** FT-phongpx-v0.0.0.1-03
- **Notes:**

### G-03 — The flight is smooth on weak devices and at any refresh rate
- **Outcome:** a device without a GPU gets a smooth flight after at most one slow transition, a
  device with a GPU sees what it sees today, and the plane turns at the same speed on every screen.
- **Definition of Done:**
  - [ ] FT-phongpx-v0.0.0.1-04, FT-phongpx-v0.0.0.1-05, FT-phongpx-v0.0.0.1-06 and
        FT-phongpx-v0.0.0.1-07 pass
  - [ ] old and new production builds measured alternately, at least 3 rounds each: the new one is
        not slower in any measured transition; the figures are recorded in Notes
  - [ ] stopping the engine leaves no trace of the effect level on the page
  - [ ] unit tests cover the new or changed logic; mapped in `docs/test-cases/unit-tests/phongpx-v0.0.0.1.md`
- **Feature tests:** FT-phongpx-v0.0.0.1-04, FT-phongpx-v0.0.0.1-05, FT-phongpx-v0.0.0.1-06, FT-phongpx-v0.0.0.1-07
- **Notes:**

### G-04 — One input is one command, and the page never gets stuck
- **Outcome:** keyboard, wheel, touchpad, touch, dots, buttons and links all give the same kind of
  command, and nothing else moves the page. Without a working engine the page scrolls normally.
- **Definition of Done:**
  - [ ] FT-phongpx-v0.0.0.1-08, FT-phongpx-v0.0.0.1-09, FT-phongpx-v0.0.0.1-10 and
        FT-phongpx-v0.0.0.1-11 pass
  - [ ] the content does not shift sideways while the page loads, on a system with a permanent scrollbar
  - [ ] unit tests cover the new or changed logic; mapped in `docs/test-cases/unit-tests/phongpx-v0.0.0.1.md`
- **Feature tests:** FT-phongpx-v0.0.0.1-08, FT-phongpx-v0.0.0.1-09, FT-phongpx-v0.0.0.1-10, FT-phongpx-v0.0.0.1-11
- **Notes:** until G-06 is done, long stages on small screens may not be readable on the branch.

### G-05 — The page and the plane move together, in half the time
- **Outcome:** a transition starts at once and is over within 1.5 s, or 2 s for stage 04, with the
  page and the plane arriving together.
- **Definition of Done:**
  - [ ] FT-phongpx-v0.0.0.1-12 passes
  - [ ] FT-phongpx-v0.0.0.1-04 still passes with the shorter transitions
  - [ ] a jump over several stages is one flight, within the same time limits
  - [ ] the durations can be changed in one place
  - [ ] unit tests cover the new or changed logic; mapped in `docs/test-cases/unit-tests/phongpx-v0.0.0.1.md`
- **Feature tests:** FT-phongpx-v0.0.0.1-12
- **Notes:**

### G-06 — Long stages are read by scrolling inside them
- **Outcome:** wherever a stage is taller than the screen, the visitor reads it to the end by
  scrolling inside it, and changes the scene only from its edge.
- **Definition of Done:**
  - [ ] FT-phongpx-v0.0.0.1-13 passes
  - [ ] FT-phongpx-v0.0.0.1-02 and FT-phongpx-v0.0.0.1-03 still pass now that the page itself is locked
  - [ ] at 820×1180 and 1024×600 (sizes outside both lists), every stage can be read to its end
  - [ ] on a phone the header hides and returns while reading a long stage, as it does today
  - [ ] unit tests cover the new or changed logic; mapped in `docs/test-cases/unit-tests/phongpx-v0.0.0.1.md`
- **Feature tests:** FT-phongpx-v0.0.0.1-13
- **Notes:**

### G-07 — Visitors always know where they are and reach any stage
- **Outcome:** however the visitor arrives at a stage, the page, the plane and the dot rail agree on
  which one it is, and the rail is there on every screen.
- **Definition of Done:**
  - [ ] FT-phongpx-v0.0.0.1-14 and FT-phongpx-v0.0.0.1-15 pass
  - [ ] unit tests cover the new or changed logic; mapped in `docs/test-cases/unit-tests/phongpx-v0.0.0.1.md`
- **Feature tests:** FT-phongpx-v0.0.0.1-14, FT-phongpx-v0.0.0.1-15
- **Notes:**

### G-08 — The version is accepted on real devices and browsers
- **Outcome:** the preview runs smoothly and correctly on the devices and browsers the visitors use,
  including one that was reported as faulty.
- **Definition of Done:**
  - [ ] FT-phongpx-v0.0.0.1-16 and FT-phongpx-v0.0.0.1-17 pass on a deployed preview of this branch
  - [ ] the results (device, system and scale, browser, GPU on or off, effect level, fps, slow
        frames) are recorded in Notes
  - [ ] `[approval: PO]` the durations feel right on the preview
  - [ ] Unit tests: `N/A — the goal changes no code`; a defect found here is fixed in the goal it
        belongs to
- **Feature tests:** FT-phongpx-v0.0.0.1-16, FT-phongpx-v0.0.0.1-17
- **Human time:** PO or testers: about 2.5 h in total — 3 devices × 20 min of measuring, 5 browsers
  × 15 min, 15 min to prepare and approve. Needs at hand: a laptop that was reported as faulty, an
  Android phone, an iPhone, a Mac.
- **Notes:** best done after the code review has passed, so that a review fix does not make the
  results stale. The existing preview workflow can be started by hand on this branch, before a pull
  request exists.

## Feature tests

| FT ID                  | Title                                                      | Domain | Covers       | Automation | Change |
| ---------------------- | ---------------------------------------------------------- | ------ | ------------ | ---------- | ------ |
| FT-phongpx-v0.0.0.1-01 | Each stage fits one screen at the standard sizes           | home   | REQ-01, G-01 | manual     | new    |
| FT-phongpx-v0.0.0.1-02 | Small, short and zoomed screens show all the content       | home   | REQ-02, G-01 | manual     | new    |
| FT-phongpx-v0.0.0.1-03 | The plane lands on the centre of its pad                   | home   | REQ-03, G-02 | manual     | new    |
| FT-phongpx-v0.0.0.1-04 | Stage 04 is smooth without a GPU and unchanged with one    | home   | REQ-04, G-03 | manual     | new    |
| FT-phongpx-v0.0.0.1-05 | A slow transition selects the `lite` level for the session | home   | REQ-05, G-03 | automated  | new    |
| FT-phongpx-v0.0.0.1-06 | The `lite` level shows a lighter page                      | home   | REQ-05, G-03 | manual     | new    |
| FT-phongpx-v0.0.0.1-07 | Plane motion does not depend on the refresh rate           | home   | REQ-06, G-03 | automated  | new    |
| FT-phongpx-v0.0.0.1-08 | One input moves exactly one stage                          | home   | REQ-07, G-04 | manual     | new    |
| FT-phongpx-v0.0.0.1-09 | One gesture is one command, and at most one is remembered  | home   | REQ-07, G-04 | automated  | new    |
| FT-phongpx-v0.0.0.1-10 | Typing, menu, zoom and sideways scrolling stay native      | home   | REQ-07, G-04 | manual     | new    |
| FT-phongpx-v0.0.0.1-11 | The page works without the engine                          | home   | REQ-11, G-04 | manual     | new    |
| FT-phongpx-v0.0.0.1-12 | A transition starts at once and ends on time               | home   | REQ-08, G-05 | manual     | new    |
| FT-phongpx-v0.0.0.1-13 | A long stage scrolls inside and changes only at its edge   | home   | REQ-02, G-06 | manual     | new    |
| FT-phongpx-v0.0.0.1-14 | Tab, find, hash, Back and reload show the right stage      | home   | REQ-10, G-07 | manual     | new    |
| FT-phongpx-v0.0.0.1-15 | The dot rail shows the current stage at every size         | home   | REQ-12, G-07 | manual     | new    |
| FT-phongpx-v0.0.0.1-16 | Transitions are smooth on real devices                     | home   | REQ-09, G-08 | manual     | new    |
| FT-phongpx-v0.0.0.1-17 | The homepage works on 5 browsers with every input          | home   | REQ-09, G-08 | manual     | new    |

No feature test exists from an earlier version, so none is updated or deprecated.

## Test scope

The only tests any step of this version runs.

| Suite / group    | Level | Paths it covers | Why | Goals |
| ---------------- | ----- | --------------- | --- | ----- |
| `lint`           | full  | everything | cheap; also checks INV-001 | all |
| `format`         | full  | everything | CI does not run it | all |
| `typecheck`      | full  | everything | cheap | all |
| `unit`           | full  | `src/**/*.ts` | cheap; CI does not run it; holds the automated FTs | G-02, G-03, G-04, G-05, G-06, G-07 |
| `build`          | full  | everything | the local checks run on the production build | all |
| `manual_local`   | full  | `src/features/home/**`, `src/features/site/**`, `src/components/home/**`, `src/components/layout/**`, `src/layouts/**`, `src/styles/**`, `src/pages/index.astro` | browser behaviour, run on this machine on the production build (`env_run: local`); no committed script | G-01 to G-07 |
| `manual_preview` | full  | `src/features/home/**`, `src/features/site/**`, `src/components/home/**`, `src/components/layout/**`, `src/layouts/**`, `src/styles/**`, `src/pages/index.astro` | real devices and browsers on the deployed preview; done by a person | G-08 |

`feature` has no command in `docs/04-conventions/testing.md` (the repo has no end-to-end framework,
by decision of the PO for this version), so there is nothing to run for it.

Per goal, the feature tests it runs are its `Feature tests:` line, plus those its Definition of Done
names again.

## Preview

_(filled by /vinci:build when the repo declares a `preview` setting)_

## Risks

| Risk | Likelihood | Impact | Mitigation |
| ---- | ---------- | ------ | ---------- |
| Stage 02, 03 or 05 cannot fit at 1366×633 or 1280×593 with all its content and 14 px text (03 needs about 40% less height) | High | One more scroll on small laptops | The requirement allows that stage to scroll inside; the PO approves each exception in G-01. |
| Safari on iOS handles the scroll lock differently from Chrome | Medium | Page stuck or moving on iPhones | The failsafe of REQ-11; checked on a real iPhone in G-08, before the merge. |
| Touchpad inertia differs between devices, so one swipe counts twice or not at all | Medium | Skipped stages | Recorded and simulated sequences in unit tests (FT-…-09); real touchpads in G-08. |
| CI does not catch a later regression of the homepage | High | Defects come back unnoticed | Accepted by the PO. Logic is kept in unit-tested functions; the FTs describe how to repeat each check. |
| Frame rates vary with the machine and its temperature | Medium | Wrong conclusion on smoothness | Old and new builds measured alternately, at least 3 rounds; inconsistent rounds are repeated. |
| A device or browser needed for G-08 is not available | Medium | The merge waits | The PO names the devices before G-08 starts; any laptop reported as faulty will do. |
| Shorter flights feel rushed | Low | The PO asks for changes late | Durations are set in one place and approved on the preview in G-08. |

## Out of scope

- Changing the subpages, or rewriting or moving the content of the stages.
- Adding Playwright or end-to-end tests, or changing CI.
- Adding an animation library, or returning to the native scrolling approach of `b712e74`.
- Measuring all 10 device groups of #14 before the merge; the rest is measured afterwards, with the
  results in #14.

## Traceability

| REQ    | Goals      | Feature tests                                                          |
| ------ | ---------- | ---------------------------------------------------------------------- |
| REQ-01 | G-01       | FT-phongpx-v0.0.0.1-01                                                 |
| REQ-02 | G-01, G-06 | FT-phongpx-v0.0.0.1-02, FT-phongpx-v0.0.0.1-13                         |
| REQ-03 | G-02       | FT-phongpx-v0.0.0.1-03                                                 |
| REQ-04 | G-03       | FT-phongpx-v0.0.0.1-04                                                 |
| REQ-05 | G-03       | FT-phongpx-v0.0.0.1-05, FT-phongpx-v0.0.0.1-06                         |
| REQ-06 | G-03       | FT-phongpx-v0.0.0.1-07                                                 |
| REQ-07 | G-04       | FT-phongpx-v0.0.0.1-08, FT-phongpx-v0.0.0.1-09, FT-phongpx-v0.0.0.1-10 |
| REQ-08 | G-05       | FT-phongpx-v0.0.0.1-12                                                 |
| REQ-09 | G-08       | FT-phongpx-v0.0.0.1-16, FT-phongpx-v0.0.0.1-17                         |
| REQ-10 | G-07       | FT-phongpx-v0.0.0.1-14                                                 |
| REQ-11 | G-04       | FT-phongpx-v0.0.0.1-11                                                 |
| REQ-12 | G-07       | FT-phongpx-v0.0.0.1-15                                                 |
