---
build_id: phongpx-v0.0.0.1
kind: feature
status: planned
revision: 1
lane: standard
title: "Homepage: consistent plane transitions that fit the screen and run smoothly on every device"
created_at: 2026-12-20
approved_at: 2026-12-20
approved_by: "PhongPx"
---

# Homepage: consistent plane transitions that fit the screen and run smoothly on every device (phongpx-v0.0.0.1)

## Background

Users report that the homepage looks and responds differently on each device. Sources: issues
[#13](https://github.com/little-da-vinci/frontend/issues/13),
[#14](https://github.com/little-da-vinci/frontend/issues/14) (with the
[comment by `littledavinci`](https://github.com/little-da-vinci/frontend/issues/14#issuecomment-7882889670))
and [#15](https://github.com/little-da-vinci/frontend/issues/15).

## Problem

- **Layout:** many stages are taller than a laptop screen. At 1366×633, stage 03 is 64% too tall.
- **Input:** the same key or scroll gives different results. At 1536×826 it takes 3 wheel notches
  to leave stage 02 or 03.
- **Speed:** a normal stage change takes about 3.4 seconds, and input during the flight is ignored.
- **Smoothness:** without a GPU, entering and leaving stage 04 reaches only 47 fps, with 26–27%
  slow frames.

## Goals

- On laptops and desktops, each stage fits one screen and each input moves exactly one stage.
- Transitions are fast, smooth and alike across devices.
- The content is always readable, even when the engine fails or the user prefers reduced motion.

## Non-goals

- Changing the subpages, or rewriting or moving the content of the stages.
- Adding Playwright or end-to-end tests, or changing CI.
- Adding an animation library, or returning to the native scrolling approach of `b712e74`.
- Measuring all 10 device groups of #14 before the merge.

## Users & scenarios

- **13–16" laptop:** one wheel notch, touchpad swipe or key press goes to the next stage.
- **Weak device or no GPU:** the page reduces its effects by itself to stay smooth.
- **Phone:** a long stage is read by scrolling inside it; only at its edge does the scene change.
- **Keyboard, screen reader, reduced motion, Data Saver:** everything can be read and navigated.

## Requirements

| ID     | Requirement                                                                              | Kind        | Class   | Priority |
| ------ | ---------------------------------------------------------------------------------------- | ----------- | ------- | -------- |
| REQ-01 | Each stage fits one screen on desktops and laptops (#13)                                 | fix         | product | Must     |
| REQ-02 | Small screens, short windows and zoomed pages still show all the content (#13, #15)      | fix         | product | Must     |
| REQ-03 | The plane lands on its pad at every size (#13)                                           | fix         | product | Must     |
| REQ-04 | Entering and leaving stage 04 is smooth without a GPU (#14)                              | improvement | product | Must     |
| REQ-05 | Weak devices switch to a lighter effect level, `lite`, by themselves (#14)               | feature     | product | Must     |
| REQ-06 | Motion speed does not depend on the refresh rate (#14)                                   | fix         | product | Must     |
| REQ-07 | Each input is one transition command; the page never scrolls by itself (#15)             | feature     | product | Must     |
| REQ-08 | The page and the plane share one shorter timeline (#15)                                  | improvement | product | Must     |
| REQ-09 | The version is checked on real devices before the merge (#14, #15)                       | improvement | product | Must     |
| REQ-10 | `Tab`, `Ctrl+F`, `#hash`, Back and reload lead to the right stage (#15)                  | improvement | product | Must     |
| REQ-11 | The page works when the engine fails, with reduced motion and with Data Saver (#14, #15) | improvement | product | Must     |
| REQ-12 | The dot rail is visible at every size and shows the current stage out of 8 (#15)         | improvement | product | Should   |

## Acceptance criteria

The "standard sizes" are 2560×1305, 1920×945, 1536×826, 1536×730, 1440×789, 1366×633, 1280×665
and 1280×593.

- **REQ-01**
  - WHEN the homepage opens at a standard size THE SYSTEM SHALL show all 8 stages with a height of
    at most 1.00 times the screen area below the header.
  - THE SYSTEM SHALL keep body text at 14 px or more, with no text or button cut off or
    overlapping, at the standard sizes.
  - WHEN the page opens at 1920×945 THE SYSTEM SHALL look not noticeably different from today.
  - IF stage 02, 03 or 05 cannot fit with all its content THEN THE SYSTEM SHALL keep all the
    content and let that stage scroll inside. The exception is recorded in the test report for the
    PO to approve.
- **REQ-02**
  - WHILE the viewport is shorter than 560 px or narrower than 768 px THE SYSTEM SHALL let a long
    stage scroll inside.
  - WHEN a gesture starts in the middle of a long stage THE SYSTEM SHALL stop at the edge of the
    stage and not change the scene.
  - WHEN a gesture starts at the edge of a long stage THE SYSTEM SHALL change the scene in the
    direction of the gesture.
  - WHEN the user presses `↓` inside a long stage THE SYSTEM SHALL scroll about 80% of the screen.
  - WHEN the browser is zoomed up to 200% THE SYSTEM SHALL still let the user read all the content.
  - THE SYSTEM SHALL have no horizontal scrolling on phones.
- **REQ-03**
  - WHEN the plane lands at a standard size THE SYSTEM SHALL place it on the centre of the pad.
  - WHEN the window is resized THE SYSTEM SHALL stay on the same stage and place the plane on the
    centre of the pad again.
- **REQ-04**
  - WHEN entering or leaving stage 04 at 1440×789 on a 2x screen without a GPU, once the page has
    switched to `lite` by itself, THE SYSTEM SHALL reach at least 55 fps with fewer than 5% of
    frames longer than 25 ms. The slow transition that triggers the switch is not counted.
  - WHILE a GPU is available THE SYSTEM SHALL keep about 60 fps, and its still images SHALL not
    differ from today at a normal look.
- **REQ-05**
  - IF more than 10% of the frames of any transition are longer than 25 ms THEN THE SYSTEM SHALL
    switch to `lite` and keep that level until the end of the session.
  - WHILE in `lite` THE SYSTEM SHALL hide the clouds and use a fade for stage 04.
  - WHEN the URL has `?fx=lite` or `?fx=full` THE SYSTEM SHALL use exactly that level.
- **REQ-06**
  - THE SYSTEM SHALL keep the time of a plane turn at 60 Hz and at 144 Hz within 10% of each other.
  - IF a frame stalls THEN THE SYSTEM SHALL continue the flight from the previous position, without
    a jump.
- **REQ-07**
  - WHEN the user presses `↓`, `PageDown` or `Space`, turns the wheel one notch or swipes once
    (inertia included) on a stage that fits the screen THE SYSTEM SHALL move exactly 1 stage. The
    opposite input moves back 1 stage.
  - WHEN the user presses `Home` or `End` THE SYSTEM SHALL go to the first stage or the end of the
    page.
  - WHEN the user uses the dot rail, a CTA button or a `#` link THE SYSTEM SHALL go to exactly the
    target stage.
  - WHEN a transition ends THE SYSTEM SHALL rest at most 1 px away from the top of the stage.
  - WHILE the plane is flying THE SYSTEM SHALL remember at most one command and run it after the
    landing. Pressing 8 times in a row does not block the page.
  - WHILE the user types in a field, has the menu open, zooms or scrolls horizontally THE SYSTEM
    SHALL keep the default behaviour of the browser.
- **REQ-08**
  - WHEN a command is received THE SYSTEM SHALL start moving the plane within 100 ms.
  - THE SYSTEM SHALL finish a normal transition within 1.5 seconds (target 1.4) and a transition
    into or out of stage 04 within 2 seconds (target 1.8).
- **REQ-09**
  - WHEN the preview is accepted THE SYSTEM SHALL reach at least 55 fps with fewer than 5% of
    frames longer than 25 ms, in `full` or after switching to `lite` by itself, on at least 1
    laptop that was reported as faulty, 1 Android phone and 1 iPhone.
  - WHEN the preview is accepted THE SYSTEM SHALL work correctly on Chrome, Edge, Firefox, Safari
    on macOS and Safari on iOS, with mouse, touchpad and touch.
- **REQ-10**
  - WHEN the position changes through `Tab`, `Ctrl+F`, `#hash`, the Back button or a reload THE
    SYSTEM SHALL show the right stage and put the plane in the right place.
- **REQ-11**
  - IF the engine fails to load or is not ready after 3 seconds THEN THE SYSTEM SHALL release the
    scroll lock so the page scrolls normally.
  - WHILE reduced motion or Data Saver is on THE SYSTEM SHALL use native scrolling, with no plane
    and no snapping back to the top of a stage.
- **REQ-12**
  - THE SYSTEM SHALL show the dot rail below 1280 px too, and tell which of the 8 stages is
    current, to screen readers as well.

## Constraints & assumptions

- **Starts from:** these commits reach `main` in the same pull request.
  - `e9b8034` chore: ignore project-level vinci skills and agents
  - `c15a3ac` chore(lint): ignore local agent folders
  - `b114e4b` docs: adopt Vinci SDD layout
  - `db4b2fe` chore: ignore local agent folders
  - `ee62765` chore(format): ignore plans and test cases
- **Order of work:** #13, then #14, then #15. Both #14 and #15 change the engine, and #15 needs the
  layout of #13 to be accepted.
- **Tests:** the PO decided to keep Playwright and CI out of this version. Pure functions get unit
  tests with `node --test`; the rest is checked by hand or with temporary scripts that are not
  committed. CI will not catch a regression.
- **Accepted trade-off:** while the engine runs, the homepage has no vertical scrollbar and the
  user cannot stop between two stages.
- **Real devices:** prefer the Ideapad Slim 5, the ThinkPad, the Razer Blade 15 (Mid 2019) and
  devices up to about 6 years old. The other groups are measured after the merge, with the results
  in #14.
- **Current figures** come from Chrome emulation, not from real devices.
- Durations are constants, so they can be tuned on the preview.

## Kind of change

`feature`, because REQ-05 and REQ-07 add new behaviour. The other items are fixes and improvements.

## Open questions

None — every question was resolved before approval.

## Sign-off

Approved by PhongPx on 2026-12-20.

## Revisions

### Revision 1 — 2026-12-20

- **Requested by:** PhongPx, at the plan gate.
- **Summary:** wording of two acceptance criteria aligned with the decision recorded in #14. No REQ
  added or removed, same kind of change.
- **REQ-05:** "the first transition" became "any transition": 01→02 is smooth even without a GPU, so
  measuring only that one would never detect a weak device.
- **REQ-04:** the figures without a GPU apply once the page has switched to `lite` by itself.
