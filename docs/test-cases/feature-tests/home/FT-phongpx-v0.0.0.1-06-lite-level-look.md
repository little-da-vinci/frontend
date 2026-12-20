---
id: FT-phongpx-v0.0.0.1-06
title: "The `lite` level shows a lighter page"
domain: home
covers: [REQ-05, G-03]
since: phongpx-v0.0.0.1
updated_in: []
automation: manual
suite: manual_local
automated_by: ""
status: active
env_run: local
---

# FT-phongpx-v0.0.0.1-06 — The `lite` level shows a lighter page

## Context

What a visitor sees once the page has switched to `lite`.

## Scenarios

```gherkin
Feature: Lite effects

  Scenario: Entering stage 04 in lite
    Given the homepage is open with ?fx=lite on stage 03
    When I go to stage 04
    Then stage 04 appears through a fade, without the plane growing to fill the screen
    And no cloud is shown

  Scenario: Leaving stage 04 in lite
    Given the homepage is open with ?fx=lite on stage 04
    When I go to stage 05
    Then stage 05 appears through a fade
    And the plane ends on the pad of stage 05

  Scenario: Flights between the other stages are kept
    Given the homepage is open with ?fx=lite on stage 01
    When I go to stage 02
    Then the plane flies across the screen and lands on the pad of stage 02

  Scenario: Full effects
    Given the homepage is open with ?fx=full on stage 03
    When I go to stage 04
    Then the plane grows until it fills the screen, and the cabin appears with its clouds

  Scenario: The page switches by itself
    Given the homepage is open without GPU acceleration at 1440x789 on a 2x screen
    When a transition has been slow
    Then the following visit to stage 04 in the same session uses the lite effects
```

## Test data

None beyond the homepage itself.

## Manual execution notes

Local, on the production build: `pnpm build`, then serve `dist/client` over HTTP and open it in Chrome.
Temporary scripts may drive the browser; they are not committed.

Evidence: a screenshot in the middle and at the end of each transition.
