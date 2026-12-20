---
id: FT-phongpx-v0.0.0.1-15
title: "The dot rail shows the current stage at every size"
domain: home
covers: [REQ-12, G-07]
since: phongpx-v0.0.0.1
updated_in: []
automation: manual
suite: manual_local
automated_by: ""
status: active
env_run: local
---

# FT-phongpx-v0.0.0.1-15 — The dot rail shows the current stage at every size

## Context

The rail takes over the role of the scrollbar.

## Scenarios

```gherkin
Feature: Dot rail

  Scenario Outline: The rail is there at every size
    Given the homepage is open at <size>
    When I go to each of the 8 stages
    Then the rail is visible and marks that stage
    And it does not cover any text or button

    Examples:
      | size     |
      | 1920x945 |
      | 1280x593 |
      | 1024x768 |
      | 820x1180 |
      | 390x760  |
      | 360x680  |

  Scenario: Telling the position
    Given the homepage is open at 390x760 on stage 03
    When I look at the rail
    Then it tells that this is stage 3 out of 8

  Scenario: With a screen reader
    Given the homepage is open at 1440x789 on stage 03
    When a screen reader reads the rail
    Then it announces 8 stages by number and name
    And it announces stage 03, and only that one, as the current one

  Scenario: Using the rail with the keyboard
    Given the homepage is open at 1440x789 and the fifth dot has the focus
    When I press Enter
    Then stage 05 is shown and the rail marks it
```

## Test data

The 8 stages in order: 01 Khởi hành, 02 Trăn trở, 03 Phương pháp, 04 Đội ngũ, 05 Lộ trình, 06 Cảm nhận,
07 Cộng đồng, 08 Bãi đáp.

## Manual execution notes

Local, on the production build: `pnpm build`, then serve `dist/client` over HTTP and open it in Chrome.
Temporary scripts may drive the browser; they are not committed.

Read the accessibility tree of the browser for the screen reader scenario.
Evidence: one screenshot per size and the accessibility tree of the rail.
