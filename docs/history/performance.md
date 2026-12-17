# Historical performance measurements

[Project](../../README.md) · [Documentation](../README.md) · [Testing](../development/testing.md) · [Changelog](changelog.md)

These measurements were recorded on 2026-12-13 for versions 0.8 and 0.9. They preserve all twelve runtime profiles and four backend/version recovery groups from the historical reports. Version 0.15 has no new benchmark result in this document.

## Environment and method

All runs used Windows `win32 10.0.26100`, a 13th Gen Intel Core i7-1360P, Node 24.22.3 and headless Edge 158.0.4370.61, with a 1280 × 800 viewport and device pixel ratio 1.

| Backend | Recorded renderer |
| --- | --- |
| Intel Iris Xe | ANGLE, Intel Iris Xe Graphics `0x0000A7A0`, Direct3D 11, `vs_5_0 ps_5_0` |
| SwiftShader | ANGLE, Google Vulkan 1.3.0, SwiftShader Device Subzero `0x0000C0DE`, SwiftShader driver |

The native run allowed the browser to select its backend. The software run used SwiftShader. Each run opened the runtime experiment with default settings and warmed up to four chart samples before timing.

| Profile | Setup | Intended window |
| --- | --- | --- |
| Normal | Default rendering | 20 s |
| Throttled | CDP CPU scheduling slowdown of 4× | 120 s |
| Throttled + eco | Same slowdown, pixel ratio capped at 0.75 and dynamic shadows disabled | 20 s |

FPS counts Three.js render submissions during the window. Frame interval p95 is the 95th percentile of adjacent submission intervals. The experiment updates at intervals of at least 64 ms, so these values measure its sustained update loop. They provide no measurement of maximum camera-orbit FPS or monitor presentation rate. The harness checked that the experiment remained active and sampled the JavaScript heap approximately once per second. Heap values exclude GPU memory and total browser memory.

## Runtime measurements

Heap columns give start, peak and end values in MiB. Geometry and texture columns are object counts.

### 0.8 · Intel Iris Xe

| Profile | Canvas pixels | Seconds | Frames | FPS | Interval p95 ms | Draw calls/frame | Heap start/peak/end MiB | Geometries/textures |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| Normal | 721 × 719 | 20.0 | 300 | 15.00 | 72.1 | 1032.0 | 17.0 / 22.2 / 16.4 | 305 / 23 |
| Throttled | 721 × 719 | 120.0 | 1763 | 14.69 | 96.5 | 1032.0 | 17.6 / 24.5 / 17.0 | 305 / 23 |
| Throttled + eco | 540 × 539 | 20.0 | 299 | 14.93 | 89.4 | 1032.0 | 17.1 / 22.6 / 18.2 | 305 / 23 |

### 0.8 · SwiftShader

| Profile | Canvas pixels | Seconds | Frames | FPS | Interval p95 ms | Draw calls/frame | Heap start/peak/end MiB | Geometries/textures |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| Normal | 721 × 719 | 20.0 | 42 | 2.10 | 513.4 | 1032.0 | 22.8 / 25.6 / 17.4 | 305 / 23 |
| Throttled | 721 × 719 | 120.0 | 237 | 1.97 | 556.2 | 1032.0 | 22.1 / 24.8 / 16.4 | 305 / 23 |
| Throttled + eco | 540 × 539 | 20.0 | 50 | 2.50 | 501.9 | 1032.0 | 21.9 / 25.9 / 21.1 | 305 / 23 |

### 0.9 · Intel Iris Xe

| Profile | Canvas pixels | Seconds | Frames | FPS | Interval p95 ms | Draw calls/frame | Heap start/peak/end MiB | Geometries/textures |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| Normal | 721 × 719 | 20.0 | 300 | 15.00 | 67.5 | 167.0 | 14.8 / 20.1 / 19.6 | 146 / 23 |
| Throttled | 721 × 719 | 120.0 | 1800 | 15.00 | 74.1 | 167.0 | 17.4 / 21.2 / 18.9 | 146 / 23 |
| Throttled + eco | 540 × 539 | 20.0 | 301 | 15.03 | 74.3 | 167.0 | 17.6 / 20.5 / 14.9 | 146 / 23 |

### 0.9 · SwiftShader

| Profile | Canvas pixels | Seconds | Frames | FPS | Interval p95 ms | Draw calls/frame | Heap start/peak/end MiB | Geometries/textures |
| --- | --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| Normal | 721 × 719 | 20.1 | 38 | 1.89 | 547.8 | 167.0 | 16.1 / 19.9 / 13.6 | 146 / 23 |
| Throttled | 721 × 719 | 120.0 | 220 | 1.83 | 682.1 | 167.0 | 16.3 / 20.1 / 14.4 | 146 / 23 |
| Throttled + eco | 540 × 539 | 20.0 | 43 | 2.15 | 569.1 | 167.0 | 15.4 / 20.3 / 14.4 | 146 / 23 |

## WebGL recovery

Each normal run used `WEBGL_lose_context` to lose and restore the same canvas twice, once during the video-cable close-up and once in the power-supply cutaway. The harness checked the loss notice, restoration event, saved scene state and a 64 × 64 pixel sample after redraw. Recovery time runs from the loss event to redraw submission and includes a scripted 250 ms wait.

Each cell below gives recovery time in ms, nontransparent sample pixels and redraw draw calls, in that order.

| Version | Backend | Video-cable close-up | Power-supply cutaway |
| --- | --- | --- | --- |
| 0.8 | Intel Iris Xe | 379.7 / 2748 / 172 | 306.3 / 310 / 35 |
| 0.8 | SwiftShader | 1255.1 / 2748 / 172 | 497.5 / 310 / 35 |
| 0.9 | Intel Iris Xe | 362.1 / 2748 / 172 | 294.5 / 310 / 35 |
| 0.9 | SwiftShader | 858.7 / 2748 / 172 | 581.0 / 310 / 35 |

All four groups retained the service-panel, close-up and undo state, then allowed the video cable to be dragged out. The cutaway retained a removed component, a 37° angle, layer value 42, its tray and the independent whole-PC state, then allowed tray reinstallation. All four 120-second throttled runs finished without an unplanned context loss.

## Interpretation and limits

Between 0.8 and 0.9, runtime draw submissions fell from 1032 to 167 per frame, approximately 83.8%, and geometry count fell from 305 to 146. The integrated-GPU throttled p95 interval improved from 96.5 to 74.1 ms, approximately 23.2%. SwiftShader FPS fell in all three profiles, including 1.97 to 1.83 in the throttled run. Fewer draw calls alone therefore provide insufficient evidence of a general speed improvement.

The 0.9 batching checks separately compared seven scenes at eight pick locations each. Draw calls for a stationary or rotating whole PC fell from 1027 to 162, wood appearance from 1043 to 162, grille appearance from 1053 to 164, a removed side panel from 1010 to 158, and removed A2 memory from 996 to 155. The narrow whole-PC view also changed from 1027 to 162. Pick results agreed at the sampled positions. Images downsampled proportionally to 360 pixels wide had mean absolute RGBA-channel differences below 0.03 on a 0–255 scale. Pixels with any channel difference over 20 accounted for less than 0.002%. These checks cover their recorded views and backends.

The reports contain single observed windows without repeated-run uncertainty estimates. CPU throttling leaves GPU capability, memory limits and cooling unlike those of a physical low-end device. Narrow viewports and touch emulation leave real touchscreen behaviour unmeasured. The recovery cases exercise deliberate context loss, and the 120-second windows supply no evidence for hours-long durability. Broader device, browser, angle and long-session coverage remains open.

## Reproduction

Use the environment and prerequisites in [Testing](../development/testing.md). The retained benchmark script supports the following commands from the project root.

```text
node bench.mjs --native --report
node bench.mjs --report
```

`--native` lets the browser choose its renderer, `--smoke` selects a short check, and `--report` writes a report after a complete successful run. Record the actual code version and backend for any new measurement. Benchmark browser profiles and caches are isolated inside the workspace and cleaned after use. Preserve this historical table when recording results for a newer version.
