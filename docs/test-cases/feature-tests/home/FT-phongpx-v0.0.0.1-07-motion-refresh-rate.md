---
id: FT-phongpx-v0.0.0.1-07
title: "Plane motion does not depend on the refresh rate"
domain: home
covers: [REQ-06, G-03]
since: phongpx-v0.0.0.1
updated_in: []
automation: automated
suite: unit
automated_by: ""
status: active
---

# FT-phongpx-v0.0.0.1-07 — Plane motion does not depend on the refresh rate

## Context

Frames come every 16.7 ms on a 60 Hz screen and every 6.9 ms on a 144 Hz screen.

## Scenarios

```gherkin
Feature: Motion based on time

  Scenario: The plane turns as fast on both screens
    Given the plane faces left
    When it turns to the right at 60 Hz and at 144 Hz
    Then the two turns take the same time, within 10%

  Scenario: The turn feels as it does today on a 60 Hz screen
    Given the plane faces left
    When it turns to the right at 60 Hz
    Then the turn takes between 0.30 s and 0.38 s

  Scenario: A frame stalls during a flight
    Given the plane is in the middle of a flight at 60 Hz
    When one frame takes 800 ms
    Then the flight continues from its previous position
    And that frame moves it by no more than 50 ms of flight

  Scenario: Frames are normal again after a stall
    Given a frame took 800 ms during a flight
    When the following frames take 16.7 ms each
    Then the flight goes on at its normal speed until it ends
```

## Test data

A turn is complete when the plane has reached its new direction (today about 0.34 s at 60 Hz).
