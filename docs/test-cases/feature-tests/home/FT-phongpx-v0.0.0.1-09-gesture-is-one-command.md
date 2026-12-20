---
id: FT-phongpx-v0.0.0.1-09
title: "One gesture is one command, and at most one is remembered"
domain: home
covers: [REQ-07, G-04]
since: phongpx-v0.0.0.1
updated_in: []
automation: automated
suite: unit
automated_by: ""
status: active
---

# FT-phongpx-v0.0.0.1-09 — One gesture is one command, and at most one is remembered

## Context

A touchpad keeps sending events after the fingers have left it (inertia). They belong to the same
gesture.

## Scenarios

```gherkin
Feature: From input to command

  Scenario: One wheel notch
    Given no input for 1 second
    When one wheel event of 100 px down arrives
    Then exactly one "next" command is given

  Scenario: A touchpad swipe with inertia
    Given no input for 1 second
    When 60 wheel events arrive over 900 ms, rising to 80 px and then falling to 1 px
    Then exactly one "next" command is given

  Scenario: Two separate swipes
    Given a swipe down has ended
    When a second swipe down starts 400 ms after its last event
    Then a second "next" command is given

  Scenario: A swipe in the other direction
    Given a swipe down has ended
    When a swipe up starts 400 ms after its last event
    Then one "previous" command is given

  Scenario: Commands during a flight
    Given the plane is flying to stage 02
    When 7 "next" commands arrive before it lands
    Then one command is remembered
    And after the landing it is run once, and no other follows

  Scenario: Nothing to remember
    Given the plane is flying to stage 02
    When it lands and no command has arrived
    Then no other flight starts

  Scenario Outline: At the ends of the page
    Given the current stop is <stop>
    When a "<command>" command arrives
    Then the stop does not change

    Examples:
      | stop                | command  |
      | stage 01            | previous |
      | the end of the page | next     |
```

## Test data

Event series as described in the scenarios. Recordings from real touchpads may be added.
