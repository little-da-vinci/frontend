# Changelog

All notable changes to this project are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [phongpx-v0.0.1.0]

### Security

- The site's dependencies no longer carry the 17 known vulnerabilities reported on 2026-12-20
  (1 critical, 5 high, 10 moderate, 1 low), including the Vite flaw that exposed a developer
  machine running the dev server with `--host`. `pnpm audit` reports none. (REQ-01)

### Changed

- The site is built and deployed on Node 22.24.0, the minimum the patched Astro needs. Pages and
  behaviour are unchanged. (REQ-02)

## [phongpx-v0.0.0.1]

### Added

- On weak devices the homepage switches to a lighter effect level by itself and keeps it for the
  session. `?fx=lite` and `?fx=full` choose the level by hand. (REQ-05)
- One key press, wheel notch, swipe, dot, button or link moves the homepage to exactly one stage, and
  one more command given during a flight runs after the landing. (REQ-07)

### Changed

- A stage change takes about 1.4 seconds, or 1.8 seconds for stage 04, instead of about 3.4 seconds.
  The page and the plane now move together. (REQ-08)
- Entering and leaving stage 04 is lighter on devices without a GPU. (REQ-04)
- `Tab`, find in page, `#` links, Back and reload lead to the right stage. (REQ-10)
- The dot rail is visible at every screen size and shows the current stage out of 8. (REQ-12)
- While the animation runs, the homepage has no scrollbar and does not rest between two stages. (REQ-07)
- The homepage scrolls normally when the animation cannot start, with reduced motion and with Data
  Saver. (REQ-11)

### Fixed

- Every stage of the homepage fits one screen on laptops and desktops. (REQ-01)
- Small screens, short windows and zoomed pages show all the content: a long stage scrolls inside.
  (REQ-02)
- The plane lands on its pad at every screen size and stays there when the window is resized. (REQ-03)
- The plane moves at the same speed on 60 Hz and 144 Hz screens. (REQ-06)
