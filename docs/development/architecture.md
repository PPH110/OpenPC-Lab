# Architecture

[Documentation](<../README.md>) · [Testing](<testing.md>) · [Product design](<../design/product-design.md>)

## Runtime and dependencies

OpenPC Lab is a static application using classic JavaScript scripts, CSS, WebGL 2, and bundled Three.js r180. Opening the extracted entry page is sufficient. There is no package installation, compilation step, backend, account service, analytics endpoint, or cloud-save service required by the application.

Keep the complete distribution together. The entry page loads `vendor/three.js` locally, so deleting `vendor` breaks 3D initialization. The adjacent third-party MIT notice must remain with redistributed copies. The project [MIT license](<../../LICENSE>) is separate from the [Three.js license](<../../vendor/THREE-LICENSE.txt>).

## Code map

| File | Responsibility |
| --- | --- |
| [index.html](<../../index.html>) | Entry structure and script load order |
| [machine.js](<../../src/machine.js>) | Part IDs, prerequisites, allowed transitions, lessons, fixed tickets, and diagnosis entry |
| [dynamics.js](<../../src/dynamics.js>) | Proxy collision geometry, swept paths, cable routing, travel curves, torque, and startup samples |
| [ui.js](<../../src/ui.js>) | Current practice, lesson planning, actions, checkpoints, selection, and repair assistance |
| [scene.js](<../../src/scene.js>) | Main renderer, camera, scene composition, input, and module integration |
| [tower.js](<../../src/tower.js>) | Programmatic hardware geometry and motion bindings |
| [hands.js](<../../src/hands.js>) | Manual close-ups and gesture confirmation |
| [placement.js](<../../src/placement.js>) | Projected installation seats, marker filtering, tray drops, and empty-hole picking |
| [tray-models.js](<../../src/tray-models.js>) | Shared renderer and cached 3D previews for removed parts |
| [lab.js](<../../src/lab.js>) | Save validation/migration, page state, thermal experiment, and cutaway controls |
| [diagnostics.js](<../../src/diagnostics.js>) | Seeded tickets, evidence signals, hypotheses, scoring, wear, and archive identity |
| [instruments.js](<../../src/instruments.js>) | Diagnostic instruments, notes, records, random-ticket dialog, and review UI |
| [sections.js](<../../src/sections.js>) | Additional educational cutaway geometry |
| [finish.js](<../../src/finish.js>) | Material refinement, animation, airflow, and cutaway views |
| [detail.js](<../../src/detail.js>) | Fine details, cutaway picking and gestures, startup playback |
| [studio.js](<../../src/studio.js>) | Overview, navigation, appearance presets, and lighting |
| [draw-batches.js](<../../src/draw-batches.js>) | Instanced drawing of compatible repeated opaque geometry |
| [performance.js](<../../src/performance.js>) | Bounded frame sampling, eco quality, and context-loss recovery |
| [english.js](<../../src/english.js>) and [i18n.js](<../../src/i18n.js>) | English vocabulary and view-layer localization |
| [onboarding.js](<../../src/onboarding.js>) | Temporary interactive tour and draggable guide state |
| [help.js](<../../src/help.js>) | Bilingual fourteen-topic illustrated help |

## State and action lifecycle

Parts have stable identifiers and boolean installed/connected states. `guard` checks prerequisites and geometric clearance. `apply` produces the next state only for an allowed transition. Selection, camera movement, and a gesture preview remain separate from a committed action.

A tray drop selects an installation seat and opens a close-up. The hand gesture owns the final commit. Missed drops, interruption, and cancellation preserve the original assembly. Changes invalidate earlier power-on results. Undo uses saved practice frames. Lessons, free exploration, and repair tickets have independent sessions.

Guided mode permits the next lesson action. Free Exploration exposes currently legal actions. Repair assistance depends on the selected level, while the user's point preference remains separate from Challenge's forced-hidden state.

## Persistence and compatibility

| Browser key | Data |
| --- | --- |
| `openpc-lab:v1` | Version 4 practice save and repair archive |
| `openpc-style:1` | Appearance settings |
| `openpc-language:v1` | Language preference |
| `openpc-lab:onboarding:v1` | Tour completion/defer state |
| `openpc-lab:tour-progress:v1` | Remembered tour step |

Save decoding reads schema versions 1–4, validates state and result consistency, restores missing support-bracket fields in older saves, and migrates the old graded exploration slots into historical repair tickets. Stable IDs and seed mappings are compatibility-sensitive.

The persisted practice trims undo history to 150 states and diagnostic events to 180. A bounded scoring summary preserves relevant evidence that has left the visible event window. Up to ten completed repair attempts are archived. Older missing evidence cannot be reconstructed.

Clearing a practice save uses an empty-save baseline to prevent pending timers and page-hide handlers from restoring the deleted data. Tour practice suppresses formal save writes and restores the original exercise on exit.

Localization changes displayed text and accessible labels. User notes, structured evidence, canonical records, and save text retain their original data so that changing language does not alter diagnosis or scoring.

## Rendering and recovery

Compatible repeated opaque meshes use `InstancedMesh`, while original objects remain available for picking. Close-ups restore independent drawing. Transparent materials and teaching markings retain their own behavior. Lighting has an independent material path and pauses when hidden, in selected close-ups/cutaways, during context loss, or under reduced motion.

The main view and tray previews use separate shared renderers. The `quality=eco` option caps the main pixel ratio at 0.75 and disables dynamic shadows. `openPCStats()` exposes bounded renderer statistics. `inspectRouting()` reports residual proxy contacts in current cable routes.

WebGL recovery redraws the current view and discards uncommitted gestures. Historical recovery checks and performance limits are documented in [Performance](<../history/performance.md>).

## Documentation assets

Curated screenshots live under `docs/images` in module-specific folders and are shared by Markdown and built-in Help. Generated browser captures and benchmark reports use ignored `artifacts` directories, keeping test output separate from edited documentation. The eight older SVG diagrams were removed after help references were updated to the current screenshot collection.
