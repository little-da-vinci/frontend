---
id: FT-phongpx-v0.0.0.1-16
title: "Transitions are smooth on real devices"
domain: home
covers: [REQ-09, G-08]
since: phongpx-v0.0.0.1
updated_in: []
automation: manual
suite: manual_preview
automated_by: ""
status: active
---

# FT-phongpx-v0.0.0.1-16 — Transitions are smooth on real devices

## Context

Emulation does not reflect a real graphics chip. A slow frame is one longer than 25 ms. A device that
switches to `lite` by itself is measured after the switch.

## Scenarios

```gherkin
Feature: Smoothness on real devices

  Scenario Outline: Measuring the transitions
    Given the preview is open on <device>
    When I go from stage <from> to stage <to>
    Then the transition reaches at least 55 fps
    And fewer than 5% of its frames are slow

    Examples:
      | device                                | from | to |
      | a laptop that was reported as faulty  | 02   | 03 |
      | a laptop that was reported as faulty  | 03   | 04 |
      | a laptop that was reported as faulty  | 04   | 05 |
      | an Android phone                      | 02   | 03 |
      | an Android phone                      | 03   | 04 |
      | an Android phone                      | 04   | 05 |
      | an iPhone                             | 02   | 03 |
      | an iPhone                             | 03   | 04 |
      | an iPhone                             | 04   | 05 |
```

## Test data

Preferred laptops: Lenovo IdeaPad Slim 5, ThinkPad, Razer Blade 15 (Mid 2019), or another one up to
about 6 years old.

## Manual execution notes

On a deployed preview of this branch, by a person, in goal G-08. Open the preview address on the device.
Run the measuring script of issue #14, adapted to the new durations: Android through `chrome://inspect`,
iPhone through the Web Inspector of Safari on a Mac. Measure each transition 3 times.
Evidence, one row per device: model, system and scale, browser and version, GPU acceleration on or off,
effect level, fps and percentage of slow frames per transition.
