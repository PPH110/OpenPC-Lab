# Documentation

[Project overview](<../README.md>) · [Local application entry](<../index.html>)

## Find a topic

| Section | Document | Contents |
| --- | --- | --- |
| Guides | [User guide](<guides/user-guide.md>) | Setup, controls, repair workflow, experiments, cutaways, saves, and troubleshooting |
| Development | [Architecture](<development/architecture.md>) | Current code boundaries, state ownership, storage, rendering, and assets |
| Development | [Testing](<development/testing.md>) | Offline suites, browser regression, isolated capture output, and validation limits |
| Development | [Privacy review](<development/privacy-review.md>) | Documentation privacy findings, retained attribution, and audit scope |
| Design | [Product design](<design/product-design.md>) | Learning goals, interaction principles, hardware assumptions, and user-study plans |
| History | [Changelog](<history/changelog.md>) | Consolidated development milestones and compatibility changes |
| History | [Performance](<history/performance.md>) | Historical 0.8/0.9 measurements and their interpretation |

## Folder layout

```text
docs/
  guides/          Current user instructions
  development/     Implementation, testing, and privacy review
  design/          Product and interaction rationale
  history/         Consolidated milestones and historical measurements
  images/          Curated screenshots organized by module
```

Repeated version-by-version operating instructions have been consolidated into the current user guide. Historical behavior is identified in the changelog, while old benchmark data remains labeled with its measured version. The removed 0.11 source document has not been recreated.

The retained screenshots live under `docs/images/` and are grouped by topic. The README and built-in Help reference selected images from that collection.

Browser test captures go to a separate, ignored output directory so they do not overwrite these curated images. The application's built-in Help reuses selected screenshots from this collection in both interface languages.
