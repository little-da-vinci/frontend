---
id: FT-phongpx-v0.0.0.1-14
title: "Tab, find, hash, Back and reload show the right stage"
domain: home
covers: [REQ-10, G-07]
since: phongpx-v0.0.0.1
updated_in: []
automation: manual
suite: manual_local
automated_by: ""
status: active
env_run: local
---

# FT-phongpx-v0.0.0.1-14 — Tab, find, hash, Back and reload show the right stage

## Context

The browser itself can move the page. The engine then follows, so that the stage, the plane and the
rail agree.

## Scenarios

```gherkin
Feature: Arriving at a stage in other ways

  Background:
    Given the homepage is open at 1440x789

  Scenario: Moving the focus with Tab
    Given stage 02 is shown and its link "Câu chuyện hình thành dự án" has the focus
    When I press Tab until a link of stage 03 has the focus
    Then stage 03 is shown, the focused link is visible and the plane is on the pad of stage 03

  Scenario: Finding text in the page
    Given stage 01 is shown
    When I search the page for a text that only stage 07 contains
    Then stage 07 is shown and the plane is on the pad of stage 07

  Scenario: Opening a link to a stage
    When I open the address of the homepage with #khoa-hoc
    Then stage 05 is shown and the plane is on the pad of stage 05

  Scenario: Changing the hash by hand
    Given stage 01 is shown
    When I change the address to #cong-dong
    Then stage 07 is shown and the plane is on the pad of stage 07

  Scenario: Coming back from a subpage
    Given stage 05 is shown
    When I follow its link to a subpage and press the Back button
    Then stage 05 is shown and the plane is on the pad of stage 05

  Scenario: Reloading
    Given stage 06 is shown
    When I reload the page
    Then stage 06 is shown and the plane is on the pad of stage 06

  Scenario: An unknown hash
    When I open the address of the homepage with #khong-co
    Then stage 01 is shown and the page reacts to the Down arrow
```

## Test data

The 8 stages in order: 01 Khởi hành, 02 Trăn trở, 03 Phương pháp, 04 Đội ngũ, 05 Lộ trình, 06 Cảm nhận,
07 Cộng đồng, 08 Bãi đáp.

## Manual execution notes

Local, on the production build: `pnpm build`, then serve `dist/client` over HTTP and open it in Chrome.
Temporary scripts may drive the browser; they are not committed.

The browser's own find box cannot be scripted: `window.find()` moves the page in the same way; a person
confirms `Ctrl+F` in FT-phongpx-v0.0.0.1-17. Evidence: stage, offset and plane position after each step.
