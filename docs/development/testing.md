# Testing

[Documentation](<../README.md>) · [Architecture](<architecture.md>) · [Historical performance](<../history/performance.md>)

## Requirements

Running the workshop itself needs only a supported browser. The development checks use Node.js 22 or newer. Browser checks additionally use a local Microsoft Edge installation. Set `EDGE_PATH` if Edge is installed outside its usual location.

Run these 13 application suites and the documentation check from the project root. All 14 checks run offline without installing packages.

```sh
node tests/batches.mjs
node tests/browser.mjs
node tests/diagnostics.mjs
node tests/experiment.mjs
node tests/guidance.mjs
node tests/language.mjs
node tests/levels.mjs
node tests/mechanics.mjs
node tests/sections.mjs
node tests/storage.mjs
node tests/style.mjs
node tests/timeline.mjs
node tests/tray.mjs
node tests/documentation.mjs
```

The documentation check validates local Markdown links, heading anchors, language, selected privacy patterns, PNG metadata, help assets, and required distribution files. It also validates the PNG containers and flags byte-identical images, even when their names differ. Review different crops of the same scene visually.

## Coverage

| Area | Selected checks |
| --- | --- |
| State and mechanics | Fourteen lessons, full-PC route, alternate orders, proxy swept paths, selected randomized poses, and cable-routing samples |
| Diagnostics | Reproducible tickets, relevant evidence, score summaries, archive identity, cooldown, wear, and replacement |
| Difficulty and saves | Nine hundred graded random cases, independent slots, schema migration, invalid data, clear confirmation, and delayed-save behavior |
| Manual interaction | Fifty-nine tray previews, placement, cancellation, single commit, manual reassembly, and marker rules |
| Experiments | Fifteen parameter responses, pause/resume, reset semantics, bounded curves, and thermal protection |
| Cutaways and playback | Ten models, 82 groups, two-axis gestures, zoom, startup standby, sampling, five rates, and reverse playback |
| Language and tour | Original note preservation, draggable/collapsed guide, original practice restoration, bilingual help, and local image paths |
| Rendering | Batches, independent picks, style changes, bounded sampling, and simulated context events |

Offline Three.js and DOM simulations establish behavior for the specified inputs. Real browser rendering, touch hardware, educational effectiveness, and real PC safety need their own validation.

## Edge regression

```sh
node check.mjs
node check.mjs --controls
node check.mjs --tour
```

The full regression uses desktop 1440×900 and narrow 390×844 viewports. `--controls` focuses on save handling, diagnostic conditions, playback, and cutaway controls. `--tour` focuses on the fourteen-step tour, guide movement, manual screw gestures, help images, and restoration of the original ticket.

Tests use an independent temporary profile under the project and clean it after validating its path. They do not use everyday browser saves. The narrow profile uses simulated input and does not establish real-device touch quality.

### Capture output

Add `--current`, `--preview`, or `--workshop` to write browser captures under `artifacts/screenshots`, separated by test mode. Captures use the English interface. These directories are ignored by Git and are not automatically copied into the retained screenshots under `docs/images/`.

```sh
node check.mjs --tour --current
```

Review a capture before deliberately replacing a curated screenshot. Keep Markdown and help references consistent when renaming images.

## Optional visual comparison

`tests/visual.mjs` needs the optional `playwright-core` package and local Edge. It compares batched and independent rendering, model picks, layout, and repair review. This dependency is only needed for that test. The normal application, offline suites, and CDP regression do not need it.

```sh
node tests/visual.mjs
node tests/visual.mjs --capture
```

The visual runner currently resolves the optional package from `.verify-render-v09/node_modules/playwright-core`. Use an isolated installation there when reproducing that test, or explicitly update its dependency path. Captures go to `artifacts/screenshots/visual`.

## Benchmark and recovery

```sh
node bench.mjs --smoke
node bench.mjs
node bench.mjs --native
node bench.mjs --report
node bench.mjs --native --report
```

`--smoke` checks the runner with short observations. Full runs use 20-second normal, 120-second CPU-throttled, and 20-second throttled-eco windows. `--native` lets the browser choose a backend. Otherwise SwiftShader is requested. Reports are written in English to `artifacts/benchmarks` and leave the consolidated historical measurements untouched.

FPS counts render submissions in the runtime experiment, which updates at intervals of at least 64 ms. CPU scheduling slowdown, software rendering, and eco quality do not reproduce a complete low-end device. Controlled `WEBGL_lose_context` checks cover recovery of selected views. They do not represent every GPU or driver failure.

## Interpretation

Version 0.15 previously passed its thirteen offline suites and desktop/narrow Edge tour checks. Those are historical acceptance results. The documentation cleanup has its own validation and does not create new hardware or performance measurements.

Still requiring independent evidence are real phone/touch use, multiple browsers and weak devices, multi-hour durability, hardware-expert review, and the planned novice learning study. See [Product design](<../design/product-design.md>) for the study goals.
