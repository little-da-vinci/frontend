---
id: FT-phongpx-v0.0.0.1-12
title: "A transition starts at once and ends on time"
domain: home
covers: [REQ-08, G-05]
since: phongpx-v0.0.0.1
updated_in: []
automation: manual
suite: manual_local
automated_by: ""
status: active
env_run: local
---

# FT-phongpx-v0.0.0.1-12 — A transition starts at once and ends on time

## Context

The time runs from the command until the page rests and the plane is parked (or, for stage 04, the
cabin is fully visible). Targets are 1.4 s and 1.8 s.

## Scenarios

```gherkin
Feature: Short transitions

  Background:
    Given the homepage is open at 1440x789 with GPU acceleration

  Scenario Outline: Duration of a transition
    Given stage <from> is shown with the plane parked
    When I press <key>
    Then the plane or the cabin effect starts moving within 100 ms
    And the transition is over within <limit> seconds

    Examples:
      | from | key            | limit |
      | 01   | the Down arrow | 1.5   |
      | 02   | the Down arrow | 1.5   |
      | 06   | the Up arrow   | 1.5   |
      | 07   | the Down arrow | 1.5   |
      | 03   | the Down arrow | 2     |
      | 04   | the Down arrow | 2     |
      | 04   | the Up arrow   | 2     |

  Scenario: A jump over several stages is one flight
    Given stage 01 is shown
    When I click the seventh dot of the rail
    Then the plane makes one flight and lands on the pad of stage 07 within 1.5 seconds

  Scenario: The page and the plane arrive together
    Given stage 02 is shown with the plane parked
    When I press the Down arrow
    Then the page does not move any more once the plane has landed
    And the page is at rest no later than the plane

  Scenario: Same timing with the lite effects
    Given the homepage is open with ?fx=lite on stage 03
    When I press the Down arrow
    Then stage 04 is fully visible within 2 seconds
```

## Test data

None beyond the homepage itself.

## Manual execution notes

Local, on the production build: `pnpm build`, then serve `dist/client` over HTTP and open it in Chrome.
Temporary scripts may drive the browser; they are not committed.

Record a timestamp, the page position and the plane position at each frame, 3 times per row.
Evidence: start delay and total duration per row (the slowest of the 3 counts).
