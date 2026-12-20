---
id: FT-phongpx-v0.0.0.1-08
title: "One input moves exactly one stage"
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

# FT-phongpx-v0.0.0.1-08 — One input moves exactly one stage

## Context

Applies to stages that fit the screen. A stage listed as an exception in FT-phongpx-v0.0.0.1-01 is
covered by FT-phongpx-v0.0.0.1-13 instead.

## Scenarios

```gherkin
Feature: One input, one stage

  Scenario Outline: Moving forward and back
    Given the homepage is open at <size> on stage 02 with the plane parked
    When I use <forward> once and wait for the landing
    Then stage 03 is shown, with its top at most 1 px from the bottom edge of the header
    When I use <back> once and wait for the landing
    Then stage 02 is shown, with its top at most 1 px from the bottom edge of the header

    Examples:
      | size     | forward              | back                 |
      | 1920x945 | the Down arrow       | the Up arrow         |
      | 1920x945 | one wheel notch down | one wheel notch up   |
      | 1536x826 | one wheel notch down | one wheel notch up   |
      | 1536x730 | Space                | Shift+Space          |
      | 1440x789 | PageDown             | PageUp               |
      | 1440x789 | a touchpad swipe     | the opposite swipe   |
      | 1366x633 | the Down arrow       | the Up arrow         |
      | 1366x633 | one wheel notch down | one wheel notch up   |

  Scenario: Walking through the whole page
    Given the homepage is open at 1366x633 on stage 01
    When I press the Down arrow 7 times, waiting for the landing each time
    Then the stages 02 to 08 are shown one after the other

  Scenario: First stage and end of the page
    Given the homepage is open at 1440x789 on stage 04
    When I press End
    Then the end of the page, with the footer, is shown
    When I press Home
    Then stage 01 is shown

  Scenario Outline: Going straight to a stage
    Given the homepage is open at 1440x789 on stage 01
    When I use <control>
    Then <stage> is shown, with its top at most 1 px from the bottom edge of the header

    Examples:
      | control                          | stage    |
      | the sixth dot of the rail        | stage 06 |
      | the button "Bắt đầu khám phá"    | stage 02 |
      | a link to #khoa-hoc              | stage 05 |

  Scenario: Pressing a key many times during a flight
    Given the homepage is open at 1440x789 on stage 01
    When I press the Down arrow 8 times within 1 second
    Then the plane finishes its flight to stage 02 and then flies to stage 03
    And the page stops at stage 03
    When I press the Down arrow once more
    Then stage 04 is shown

  Scenario: Nothing else moves the page
    Given the homepage is open at 1440x789 on stage 03 with the plane parked
    When I do nothing for 10 seconds
    Then stage 03 is still shown at the same position
```

## Test data

The 8 stages in order: 01 Khởi hành, 02 Trăn trở, 03 Phương pháp, 04 Đội ngũ, 05 Lộ trình, 06 Cảm nhận,
07 Cộng đồng, 08 Bãi đáp.

Touchpad swipe: a series of wheel events whose size rises, then falls over about 800 ms (inertia).
For the link, use an existing link to the stage or add one in the browser's developer tools.

## Manual execution notes

Local, on the production build: `pnpm build`, then serve `dist/client` over HTTP and open it in Chrome.
Temporary scripts may drive the browser; they are not committed.

Dispatch real browser input (not synthetic DOM events), so that native scrolling would show up.
Evidence: stage and offset after each input.
