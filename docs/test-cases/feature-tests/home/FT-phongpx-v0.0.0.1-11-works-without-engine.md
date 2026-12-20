---
id: FT-phongpx-v0.0.0.1-11
title: "The page works without the engine"
domain: home
covers: [REQ-11, G-04]
since: phongpx-v0.0.0.1
updated_in: []
automation: manual
suite: manual_local
automated_by: ""
status: active
env_run: local
---

# FT-phongpx-v0.0.0.1-11 — The page works without the engine

## Context

While the engine runs it locks native scrolling. That lock must never outlive it.

## Scenarios

```gherkin
Feature: Reading without the engine

  Scenario: The engine file cannot be loaded
    Given the engine file is blocked
    When I open the homepage at 1366x633
    Then I can scroll normally from stage 01 to the footer within 3 seconds of opening it

  Scenario: The engine is slow to arrive
    Given the engine file takes 10 seconds to arrive
    When I open the homepage at 1366x633 and wait 3 seconds
    Then I can scroll normally from stage 01 to the footer

  Scenario: JavaScript is off
    Given JavaScript is disabled in the browser
    When I open the homepage at 1366x633
    Then I can scroll normally from stage 01 to the footer

  Scenario Outline: The visitor prefers less motion or less data
    Given <setting> is on
    When I open the homepage at 390x760 and stop scrolling in the middle of stage 02
    Then the page stays where I stopped
    And no plane is shown
    And I can read every stage and follow every link to a stage

    Examples:
      | setting        |
      | reduced motion |
      | Data Saver     |

  Scenario: Reduced motion is turned on while the page is open
    Given the homepage is open at 1440x789 on stage 03 with the plane parked
    When reduced motion is turned on
    Then the plane disappears and the page scrolls normally
```

## Test data

The 8 stages in order: 01 Khởi hành, 02 Trăn trở, 03 Phương pháp, 04 Đội ngũ, 05 Lộ trình, 06 Cảm nhận,
07 Cộng đồng, 08 Bãi đáp.

## Manual execution notes

Local, on the production build: `pnpm build`, then serve `dist/client` over HTTP and open it in Chrome.
Temporary scripts may drive the browser; they are not committed.

Block or delay the engine file in the network tools. Emulate reduced motion in the rendering tools.
Data Saver: make `navigator.connection.saveData` true before the page loads.
Evidence: scroll position before and after the input, and a screenshot.
