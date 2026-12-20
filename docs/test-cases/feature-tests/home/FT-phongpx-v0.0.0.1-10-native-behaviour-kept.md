---
id: FT-phongpx-v0.0.0.1-10
title: "Typing, menu, zoom and sideways scrolling stay native"
domain: home
covers: [REQ-07, G-04]
since: phongpx-v0.0.0.1
updated_in: []
automation: manual
suite: manual_local
automated_by: ""
status: active
env_run: local
---

# FT-phongpx-v0.0.0.1-10 — Typing, menu, zoom and sideways scrolling stay native

## Context

The page takes over vertical moves only. Everything else belongs to the browser.

## Scenarios

```gherkin
Feature: Native behaviour is kept

  Scenario: Typing in a field
    Given the homepage is open at 1440x789 on stage 03 and a text field in it has the focus
    When I type "a b" and press the Down arrow, Home and End
    Then the field contains "a b" and only its cursor moves
    And stage 03 is still shown

  Scenario: The menu is open
    Given the homepage is open at 390x760 on stage 01 with the menu open
    When I press the Down arrow and swipe up on the menu
    Then stage 01 is still behind the menu and no flight starts

  Scenario: Zooming with the wheel
    Given the homepage is open at 1440x789 on stage 03
    When I hold Ctrl and turn the wheel
    Then the browser receives the zoom
    And stage 03 is still shown

  Scenario: Pinching on a phone
    Given the homepage is open at 390x760 on stage 03
    When I pinch with two fingers
    Then the browser zooms and no flight starts

  Scenario: Scrolling sideways
    Given the homepage is open at 1440x789 on stage 03
    When I swipe sideways on the touchpad
    Then no flight starts

  Scenario: Space on a focused button
    Given the homepage is open at 1440x789 and the menu button or a dot of the rail has the focus
    When I press Space
    Then the button is activated and the page does not also move to the next stage
```

## Test data

The homepage has no text field today: add one to stage 03 with the browser's developer tools.

## Manual execution notes

Local, on the production build: `pnpm build`, then serve `dist/client` over HTTP and open it in Chrome.
Temporary scripts may drive the browser; they are not committed.

Evidence: stage before and after each input; for the zoom, that the event was not prevented.
