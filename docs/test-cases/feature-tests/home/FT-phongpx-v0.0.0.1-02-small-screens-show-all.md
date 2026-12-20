---
id: FT-phongpx-v0.0.0.1-02
title: "Small, short and zoomed screens show all the content"
domain: home
covers: [REQ-02, G-01]
since: phongpx-v0.0.0.1
updated_in: []
automation: manual
suite: manual_local
automated_by: ""
status: active
env_run: local
---

# FT-phongpx-v0.0.0.1-02 — Small, short and zoomed screens show all the content

## Context

Below 560 px of height or 768 px of width a stage may be taller than the screen. Nothing may be lost.
How a gesture behaves inside such a stage is FT-phongpx-v0.0.0.1-13.

## Scenarios

```gherkin
Feature: Content on small screens

  Scenario Outline: Every stage can be read to its end
    Given the homepage is open at <size>
    When I scroll through each of the 8 stages
    Then I can read all of its text and reach all of its links and buttons

    Examples:
      | size     | case              |
      | 390x760  | phone             |
      | 360x680  | small phone       |
      | 1280x500 | short window      |

  Scenario: The page is zoomed to 200%
    Given the homepage is open at 1440x789 with the browser zoom at 200%
    When I scroll through each of the 8 stages
    Then I can read all of its text and reach all of its links and buttons

  Scenario Outline: No sideways scrolling on a phone
    Given the homepage is open at <size>
    When I try to scroll sideways
    Then the page does not move sideways

    Examples:
      | size    |
      | 390x760 |
      | 360x680 |
      | 414x780 |
```

## Test data

The 8 stages in order: 01 Khởi hành, 02 Trăn trở, 03 Phương pháp, 04 Đội ngũ, 05 Lộ trình, 06 Cảm nhận,
07 Cộng đồng, 08 Bãi đáp.

## Manual execution notes

Local, on the production build: `pnpm build`, then serve `dist/client` over HTTP and open it in Chrome.
Temporary scripts may drive the browser; they are not committed.

A browser zoom of 200% at 1440x789 equals a window of 720x395 with a device scale factor of 2.
Evidence: screenshots of the start and the end of each stage, and the page width against the window width.
