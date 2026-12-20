---
id: FT-phongpx-v0.0.0.1-05
title: "A slow transition selects the `lite` level for the session"
domain: home
covers: [REQ-05, G-03]
since: phongpx-v0.0.0.1
updated_in: []
automation: automated
suite: unit
automated_by: ""
status: active
---

# FT-phongpx-v0.0.0.1-05 — A slow transition selects the `lite` level for the session

## Context

The page measures every transition, because the first one (01 to 02) is smooth even on a weak device.
A slow frame is one longer than 25 ms.

## Scenarios

```gherkin
Feature: Choosing the effect level

  Scenario: A slow transition switches to lite
    Given the level is full
    When a transition ends with 12 slow frames out of 100
    Then the level is lite

  Scenario: A transition at the limit does not switch
    Given the level is full
    When a transition ends with 10 slow frames out of 100
    Then the level is still full

  Scenario: A weak device whose first transition is smooth
    Given the level is full
    And the first transition ended with 0 slow frames out of 80
    When the third transition ends with 27 slow frames out of 100
    Then the level is lite

  Scenario: The level never goes back up during the session
    Given the level became lite earlier in this session
    When the next 5 transitions end with no slow frame
    And the page is loaded again in the same session
    Then the level is lite

  Scenario Outline: The URL forces a level
    Given the level kept for this session is <kept>
    When the page is opened with ?fx=<forced>
    And a transition ends with <slow> slow frames out of 100
    Then the level is <forced>

    Examples:
      | kept | forced | slow |
      | lite | full   | 27   |
      | full | lite   | 0    |

  Scenario: An unknown value in the URL is ignored
    Given no level is kept for this session
    When the page is opened with ?fx=ultra
    Then the level is full
```

## Test data

Frame durations of 16.7 ms (normal) and 40 ms (slow).
