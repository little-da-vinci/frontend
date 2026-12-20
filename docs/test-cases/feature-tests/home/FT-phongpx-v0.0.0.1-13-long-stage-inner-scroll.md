---
id: FT-phongpx-v0.0.0.1-13
title: "A long stage scrolls inside and changes only at its edge"
domain: home
covers: [REQ-02, G-06]
since: phongpx-v0.0.0.1
updated_in: []
automation: manual
suite: manual_local
automated_by: ""
status: active
env_run: local
---

# FT-phongpx-v0.0.0.1-13 — A long stage scrolls inside and changes only at its edge

## Context

On a phone, in a short window or on a zoomed page a stage can be taller than the screen. The visitor
reads it by scrolling inside it.

## Scenarios

```gherkin
Feature: Reading a long stage

  Scenario: A strong swipe in the middle of a stage
    Given the homepage is open at 390x760 in the middle of stage 02
    When I swipe up strongly, with inertia
    Then stage 02 scrolls and stops at its end
    And no flight starts

  Scenario: A swipe that starts at the end of a stage
    Given the homepage is open at 390x760 at the end of stage 02
    When I swipe up
    Then stage 03 is shown from its start

  Scenario: A swipe back that starts at the top of a stage
    Given the homepage is open at 390x760 at the start of stage 03
    When I swipe down
    Then stage 02 is shown

  Scenario: The Down arrow inside a long stage
    Given the homepage is open at 1280x500 at the start of stage 03
    When I press the Down arrow
    Then stage 03 scrolls by about 80% of the screen
    When I press the Down arrow until the end of stage 03 is reached
    And I press it once more
    Then stage 04 is shown

  Scenario: The wheel inside a long stage
    Given the homepage is open at 1280x500 in the middle of stage 03
    When I turn the wheel down until the end of stage 03 is reached, in one movement
    Then stage 03 is still shown
    When I pause and turn the wheel one more notch down
    Then stage 04 is shown

  Scenario: The plane stays with its pad
    Given the homepage is open at 390x760 at the start of stage 02 with the plane on its pad
    When I scroll inside stage 02
    Then the plane moves with its pad and never stands beside it

  Scenario: Zoomed page
    Given the homepage is open at 1440x789 with the browser zoom at 200%
    When I press the Down arrow again and again from stage 01
    Then all the content of the 8 stages passes by in order, and the footer comes last
```

## Test data

The 8 stages in order: 01 Khởi hành, 02 Trăn trở, 03 Phương pháp, 04 Đội ngũ, 05 Lộ trình, 06 Cảm nhận,
07 Cộng đồng, 08 Bãi đáp.

## Manual execution notes

Local, on the production build: `pnpm build`, then serve `dist/client` over HTTP and open it in Chrome.
Temporary scripts may drive the browser; they are not committed.

Use touch input with inertia from the browser's developer tools; iOS is checked in
FT-phongpx-v0.0.0.1-17. "About 80%" means between 70% and 90% of the visible height of the stage.
Evidence: stage and inner position after each input.
