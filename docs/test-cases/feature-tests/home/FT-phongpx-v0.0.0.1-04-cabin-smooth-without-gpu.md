---
id: FT-phongpx-v0.0.0.1-04
title: "Stage 04 is smooth without a GPU and unchanged with one"
domain: home
covers: [REQ-04, G-03]
since: phongpx-v0.0.0.1
updated_in: []
automation: manual
suite: manual_local
automated_by: ""
status: active
env_run: local
---

# FT-phongpx-v0.0.0.1-04 — Stage 04 is smooth without a GPU and unchanged with one

## Context

Flying into and out of the cabin (stage 04) is the heaviest moment of the page. A slow frame is one
longer than 25 ms. A device that turns out to be slow first switches to `lite` by itself
(FT-phongpx-v0.0.0.1-05); that first slow transition is not counted.

## Scenarios

```gherkin
Feature: Smooth cabin transition

  Background:
    Given the homepage is open at 1440x789 on a 2x screen

  Scenario Outline: Without a GPU
    Given the browser runs without GPU acceleration
    And the page has switched to the lite level by itself
    When I go from stage <from> to stage <to>
    Then the transition reaches at least 55 fps
    And fewer than 5% of its frames are slow

    Examples:
      | from | to |
      | 03   | 04 |
      | 04   | 05 |

  Scenario Outline: With a GPU
    Given the browser runs with GPU acceleration
    When I go from stage <from> to stage <to>
    Then the transition runs at about 60 fps

    Examples:
      | from | to |
      | 03   | 04 |
      | 04   | 05 |

  Scenario: The look with a GPU is kept
    Given the browser runs with GPU acceleration
    And a screenshot of each stage at rest, with the same layout, from before the effects were changed
    When I compare it with the same stage now
    Then I see no difference at a normal look
```

## Test data

None beyond the homepage itself.

## Manual execution notes

Local, on the production build: `pnpm build`, then serve `dist/client` over HTTP and open it in Chrome.
Temporary scripts may drive the browser; they are not committed.

No GPU: start Chrome with `--disable-gpu --disable-software-rasterizer`. Issue #14 (section Verification)
holds the measuring script. Run the build from before this version and the new one alternately, at least
3 rounds; repeat when two rounds of the same build differ as much as the two builds do.
Evidence: fps and percentage of slow frames per round and transition, and the screenshots. Their reference is the
last commit before the effects were changed (the end of G-02), because G-01 changes the layout itself.
