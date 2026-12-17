# Development history

[Project](../../README.md) · [Documentation](../README.md) · [User guide](../guides/user-guide.md) · [Testing](../development/testing.md) · [Performance](performance.md)

This is a condensed record of documented behaviour and save migrations through 0.15. It preserves historical context without certifying a published release for every version number.

## 0.15

- Made the 14-step onboarding guide movable with mouse, touch and keyboard, with position retained across steps and languages and constrained to the viewport.
- Collapsing the guide preserves the current module, demo exercise and step. Close-ups collapse it automatically so gestures remain available. Explicit exit or completion restores the original exercise, and temporary demo changes stay outside normal saves.
- Connected actual counter-clockwise screw removal and clockwise reinstallation to the tray lesson and automatic guide continuation.
- Updated the documentation in this revision around new English-interface demonstration screenshots. These replace the earlier SVG help illustrations. Documentation is grouped by topic in English.

## 0.14

- Added the first-visit language choice, a 14-step onboarding tour and illustrated Help with 14 topics.
- Kept language and tour preferences separate from exercise and appearance saves. Notes retain the language entered by the user.
- Isolated tour practice so exiting restores the prior exercise and appearance. Help preserves the current topic when switching languages.

## 0.13

- Added a confirmation flow for clearing local progress. Clearing removes exercises, undo, thermal state, virtual damage and repair history while keeping appearance settings and exported backups.
- Clarified the separate effects of simulated cooling and virtual replacement. Cooling advances 90 virtual seconds and clears thermal protection under the required conditions. Replacement restores health while retaining temperature, protection, connections and fasteners.
- Added forward and reverse startup playback at 0.5×, 1×, 1.25×, 1.5× and 2×. Playback uses the same samples and leaves repair operations unchanged.
- Extended independent cutaway orbit, pitch, zoom, layering and component state, with 60–300% zoom.

## 0.12

- Added 3D tray previews for 59 parts, including keyboard preview rotation and reduced-motion handling.
- Made reinstallation a drag to the mount followed by a manual close-up gesture. Dropping away from the mount or cancelling leaves the part in the tray.
- Added interaction-point preferences. Intermediate repair hides the parts panel while allowing point toggles. Challenge repair hides both the panel and interaction points, including alignment hints.

## 0.11 record gap

The original 0.11 note is unavailable, so no feature is assigned to that version here. Later records confirm a workbench with ten cutaway types and 82 component groups, fifteen runtime-experiment controls, and a standard full-PC route of 77 removal actions, 74 reassembly actions and one final test, for 152 steps. These totals describe the later documented state.

## 0.10

- Strengthened Guided Tutorial step restrictions, action hints and manual close-ups.
- Added a startup sampling timeline with 25 ms intervals and line-resistance comparisons.
- Introduced three repair difficulties and reproducible graded tickets. The contemporary Free Exploration repair variants were later moved into legacy tickets under the matching Troubleshooting difficulty. Current Free Exploration has no difficulty, repair ticket or score.
- Wrote save version 3 while retaining readers for versions 1 and 2. Existing random tickets kept their original generation algorithm, and older tutorial progress retained removed parts.
- Expanded cutaways to seven component families and appearance options to six cases, twelve palettes and five lighting modes. Appearance remains separate from exercise saves and retains the teaching geometry and thermal parameters.

## 0.9

- Recomputed tutorial guidance from the actual assembly, allowing recovery after off-route exploration or a missing thermal-paste step.
- Required repair hypotheses to cite relevant abnormal evidence before the target was first repaired. Stored scoring milestones separately so the 180-event history window could advance without changing earned scores.
- Hid repair answers until verification passed and distinguished repeated attempts in review history. Continued compatibility with save versions 1 and 2.
- Added instanced drawing for repeated opaque parts while retaining independent hit testing and close-up rendering. Historical measurements include both the integrated-GPU improvement and the software-rendering slowdown.

## 0.8

- Brought panel and appearance presentation into line across new exercises while keeping existing progress intact.
- Added seeded multi-fault tickets, diagnostic instruments, evidence and hypotheses, scoring, and comparisons with the last ten completed repairs.
- Persisted per-exercise temperature, thermal protection and virtual damage, with simulated cooling and replacement tools. Runtime experiments started from retained temperatures.
- Added WebGL context recovery and eco rendering. New saves used version 2 while version 1 remained readable.

## 0.7

- Recorded an explicit gap review of the combined tutorial, exploration and troubleshooting direction.
- Documented fourteen lessons, full-PC disassembly and reassembly, a tray, undo, local saves, six fixed tickets, manual close-ups and interactive cutaways.
- Established native JavaScript with local Three.js as the implementation. The earlier React, R3F and TypeScript stack remained unadopted.
- Identified missing evidence for novice learning, hardware safety transfer, accessibility, realistic simulation and long-running performance. Later features address some implementation gaps while those validation questions retain their own evidence requirements.

## 0.1–0.6 design and prototype phase

- The 0.1 design centred on graphics-card removal, reinstallation and two visually similar black-screen cases, with shared rules for guidance, exploration and repair.
- The 0.2 visual specification established a dark workbench, mint action cues, amber blockage feedback, responsive task layout and reduced-motion principles.
- The retained material supplies no separate release record for each of 0.3–0.6. The prototype evolved toward the 0.7 workbench, but individual features are left unassigned within this interval.
- The planned five-person novice study and the broader distinction between teaching rules and real hardware remain part of the design record.
