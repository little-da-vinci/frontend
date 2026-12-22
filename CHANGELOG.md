# Changelog

All notable changes to this project are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [phongpx-v0.0.1.0]

### Security

- The site's dependencies no longer carry the 17 known vulnerabilities reported on 2026-12-20
  (1 critical, 5 high, 10 moderate, 1 low), including the Vite flaw that exposed a developer
  machine running the dev server with `--host`. `pnpm audit` reports none. (REQ-01)

### Changed

- The site is built and deployed on Node 22.24.0, the minimum the patched Astro needs. Pages and
  behaviour are unchanged. (REQ-02)
