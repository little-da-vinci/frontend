---
id: FT-phongpx-v0.0.0.1-03
title: "The plane lands on the centre of its pad"
domain: home
covers: [REQ-03, G-02]
since: phongpx-v0.0.0.1
updated_in: []
automation: manual
suite: manual_local
automated_by: ""
status: active
env_run: local
---

# FT-phongpx-v0.0.0.1-03 — The plane lands on the centre of its pad

## Context

Stages 01 and 04 have no pad: the plane hides at the logo, or in the cabin.

## Scenarios

```gherkin
Feature: Landing on the pad

  Scenario Outline: Landing at a standard size
    Given the homepage is open at <size>
    When I go to each of the stages 02, 03, 05, 06, 07 and 08 and the plane has landed
    Then the plane stands on the centre of the pad of that stage

    Examples:
      | size      |
      | 2560x1305 |
      | 1920x945  |
      | 1536x826  |
      | 1536x730  |
      | 1440x789  |
      | 1366x633  |
      | 1280x665  |
      | 1280x593  |

  Scenario: The window is resized while the plane is parked
    Given the homepage is open at 1920x945 on stage 05 with the plane on its pad
    When I resize the window to 1366x633
    Then stage 05 is still shown
    And the plane stands on the centre of the pad of stage 05

  Scenario: The window is made larger again
    Given the homepage is open at 1366x633 on stage 07 with the plane on its pad
    When I resize the window to 1920x945
    Then stage 07 is still shown
    And the plane stands on the centre of the pad of stage 07
```

## Test data

The 8 stages in order: 01 Khởi hành, 02 Trăn trở, 03 Phương pháp, 04 Đội ngũ, 05 Lộ trình, 06 Cảm nhận,
07 Cộng đồng, 08 Bãi đáp.

## Manual execution notes

Local, on the production build: `pnpm build`, then serve `dist/client` over HTTP and open it in Chrome.
Temporary scripts may drive the browser; they are not committed.

Compare the plane's anchor point with the centre of the pad ring; both must match within 2 px.
Evidence: the offsets per stage and size, and one screenshot per stage.
