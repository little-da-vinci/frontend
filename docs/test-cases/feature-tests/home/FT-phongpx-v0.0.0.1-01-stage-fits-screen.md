---
id: FT-phongpx-v0.0.0.1-01
title: "Each stage fits one screen at the standard sizes"
domain: home
covers: [REQ-01, G-01]
since: phongpx-v0.0.0.1
updated_in: []
automation: manual
suite: manual_local
automated_by: ""
status: active
env_run: local
---

# FT-phongpx-v0.0.0.1-01 — Each stage fits one screen at the standard sizes

## Context

A stage that is even 1% too tall makes the visitor scroll once more before the next one. The screen
area is the window height minus the height of the header.

## Scenarios

```gherkin
Feature: Stages that fit the screen

  Scenario Outline: All stages fit
    Given the homepage is open at <size>
    When the fonts have loaded
    Then each of the 8 stages is at most 1.00 times as tall as the screen area below the header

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

  Scenario Outline: Everything in a stage is readable
    Given the homepage is open at <size>
    When I look at each of the 8 stages
    Then body text is 14 px or larger
    And no text or button is cut off or overlaps another one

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

  Scenario: The look on a Full HD screen is kept
    Given a screenshot of each stage at 1920x945 from before this version
    When I compare it with the same stage now
    Then I see no noticeable difference

  Scenario: A stage that cannot fit keeps all its content
    Given stage 02, 03 or 05 is taller than the screen area at one of the sizes above
    When I scroll inside that stage to its end
    Then I can read all of its content
    And the stage, the size and the ratio are listed in the test report for the PO to approve
```

## Test data

The 8 stages in order: 01 Khởi hành, 02 Trăn trở, 03 Phương pháp, 04 Đội ngũ, 05 Lộ trình, 06 Cảm nhận,
07 Cộng đồng, 08 Bãi đáp.

Body text means paragraphs, list items and quotes; labels, tags and captions are not body text.
Measured heights may differ by 1 px because of rounding.

## Manual execution notes

Local, on the production build: `pnpm build`, then serve `dist/client` over HTTP and open it in Chrome.
Temporary scripts may drive the browser; they are not committed.

Evidence: a table of the ratio of each stage at each size, the smallest body text size, and the
before/after screenshots. The last scenario does not apply when every stage fits.
