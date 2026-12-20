---
id: FT-phongpx-v0.0.0.1-17
title: "The homepage works on 5 browsers with every input"
domain: home
covers: [REQ-09, G-08]
since: phongpx-v0.0.0.1
updated_in: []
automation: manual
suite: manual_preview
automated_by: ""
status: active
---

# FT-phongpx-v0.0.0.1-17 — The homepage works on 5 browsers with every input

## Context

Browsers differ in how they lock scrolling and report touchpad inertia. Safari on iOS is the main unknown.

## Scenarios

```gherkin
Feature: Browsers and inputs

  Scenario Outline: Walking through the page
    Given the preview is open in <browser>
    When I go from stage 01 to the footer and back with <input>
    Then each input changes the stage by exactly one, or scrolls inside a stage taller than the screen
    And the plane lands on the pad of each stage that has one
    And all the content can be read

    Examples:
      | browser         | input                        |
      | Chrome          | mouse, touchpad and keyboard |
      | Edge            | mouse, touchpad and keyboard |
      | Firefox         | mouse, touchpad and keyboard |
      | Safari on macOS | mouse, touchpad and keyboard |
      | Safari on iOS   | touch                        |
      | Chrome, Android | touch                        |

  Scenario: One swipe on a 14-inch laptop
    Given the preview is open full screen on a 14-inch laptop at 100% browser zoom
    When I swipe once on the touchpad on stage 02, and once on stage 03
    Then each swipe moves to the next stage

  Scenario: Finding text with Ctrl+F
    Given the preview is open in Chrome on stage 01
    When I press Ctrl+F and search for a text that only stage 07 contains
    Then stage 07 is shown with the plane on its pad

  Scenario: The address bar of a phone
    Given the preview is open in Safari on iOS on stage 03
    When the address bar of the browser shrinks or grows
    Then stage 03 is still shown and the plane is on its pad
```

## Test data

The latest stable version of each browser.

## Manual execution notes

On a deployed preview of this branch, by a person, in goal G-08. Open the preview address on the device.
Evidence: browser and version, system, result per input, and a short screen recording of any problem.
