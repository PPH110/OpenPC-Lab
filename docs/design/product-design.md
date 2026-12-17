# Product design

[Project](../../README.md) · [Documentation](../README.md) · [User guide](../guides/user-guide.md) · [Testing](../development/testing.md)

## Learning direction

OpenPC Lab helps first-time PC owners understand what holds a component in place, practise safe removal and reassembly, and investigate similar symptoms with different causes. The original lesson focused on the graphics card. The workbench now combines Guided Tutorial, Free Exploration and Troubleshooting around the same assembly rules.

Guidance explains the next action and its reason. Exploration allows alternative legal sequences and comparison through undo and simulated tests. Troubleshooting starts with observable symptoms, supports evidence and hypotheses, and requires a successful test after repair. Verification checks both the repaired assembly and its output. In the original graphics-card lesson, completion also requires removing and reinstalling the card during that attempt.

The current implementation uses native JavaScript and locally bundled Three.js r180 for offline use. Early proposals for Vite, React, TypeScript, React Three Fiber, Drei, GSAP, Zustand and Zod were left unadopted. Their framework choices remain historical planning. Future changes should follow demonstrated learning or maintenance needs.

## OPL-01 assumptions

OPL-01 is a fictional ATX training PC with no integrated graphics. The early asset brief proposed a 305 × 244 mm motherboard and an approximately 280 × 120 × 40 mm dual-slot card. These were design targets. The current procedural board body is approximately 266 × 311 mm, and visible geometry and collision proxies use teaching approximations. Neither set of dimensions establishes real hardware compatibility. The graphics-card exercise uses two bracket screws, a conventional PCIe latch, one 8-pin auxiliary power connector and one display cable.

Internal maintenance takes place with power off. A simulated test runs a closed virtual startup sequence and returns to the maintenance state. Device manuals govern real preparation, support, release mechanisms, insertion direction, tightening and diagnosis.

| Graphics-card condition | OPL-01 response |
| --- | --- |
| Required installation or fastening is incomplete | Block the test and explain the mechanical condition |
| Assembly is ready and auxiliary power is missing | Stop at the VGA self-test and show no picture |
| Assembly and auxiliary power are ready, display cable is missing | Complete POST and show no signal |
| Assembly, power and display cable are ready | Complete POST and show a picture |

When both cables are missing, the power fault appears first. Fixing it exposes the display-path fault on the next test. Additional lessons extend the fictional machine while retaining explicitly modelled prerequisites.

## State and interaction principles

- Give each relationship one owner. Slots own latches, cases own fastening holes, screws occupy a hole or the tray, and connections determine power availability. Keep rendering objects outside versioned JSON saves.
- Separate assembly state, exercise progress, temporary selection and observations. Associate test results with the state they measured. An assembly change invalidates the previous result, and undo restores the relevant prior state and result. Reset and history stay within the active exercise.
- Validate before committing. A blocked action leaves the assembly unchanged and identifies the remaining fastener, connection or obstruction. Selection, camera focus and trial dragging leave the saved assembly unchanged. Prevent duplicate submissions during animation.
- Use current mechanical conditions to compute available actions and guidance. Removing the original graphics card requires both cables disconnected, both screws removed and the latch released. Reinstallation resets its spring latch while cables and screws remain independent.
- Keep camera control and part manipulation separate. Use dedicated hit regions for small parts, respect occlusion and accessibility, and cancel unfinished gestures on Escape, pointer cancellation or loss of focus. A translucent close-up helps explain hidden structure while reachability rules still apply.
- Make installation a deliberate two-stage action. Drop a tray part at its mount to enter the close-up, then complete the directional or screw gesture and release to commit. Cancellation leaves the part in the tray. Screw direction and simulated torque teach the interaction and must never supply real tightening specifications.
- Provide text controls, keyboard access, redundant text and shape feedback, screen-reader announcements and reduced-motion behaviour. Accessibility remains a validation responsibility as the interface grows.

## Geometry and visual language

Use right-handed coordinates with +Y up and +Z forward. Record local dimensions in millimetres. The current PC root applies a 0.001 scale to convert them to world metres. Keep pivots at their mechanical axes, and mounts, hit regions and collision proxies distinct from visible geometry. Align installation axes in local coordinates and check the movement path as well as its endpoint. Preserve relative motion when batching meshes or processing future imported assets.

The early asset contract proposed mount tolerances of 0.5 mm and 1° for virtual acceptance. Those values remain design targets without measured physical calibration. Cable curves, swept paths and collision proxies approximate constrained motion. Cosmetic case changes retain the teaching layout and thermal parameters.

The original visual specification established the following palette. Later layouts may evolve while preserving readable hierarchy and redundant feedback.

| Role | Colour |
| --- | --- |
| Background | `#0B1017` |
| Panels | `#131B26` |
| Main text | `#EFF4FA` |
| Secondary text | `#9CAABB` |
| Available action, current step and success | `#71EFCB` |
| Blocked action with a written reason | `#FFBE70` |

Wide layouts place the assembly beside its task controls. Narrow layouts put the scene before the tray and task. Closeable panels should preserve workbench context. Cyan and purple teaching accents carry no claim that hardware is powered.

## Asset provenance

The project uses procedural hardware and has no imported third-party hardware models. Three.js retains its existing licence and copyright notices. Historical lists of external projects described candidates for evaluation and established no record of imported assets.

Before adopting any asset, record its original source, author, licence, version or hash, prior modifications and project changes. Track code and asset licences separately, preserve notices, meet attribution and modification requirements, and review trademarks independently. Check the exact asset before relying on a repository-wide licence. Preserve mounts, pivots, metadata, animation targets and independently moving parts during conversion or compression.

## Planned novice study

The original five-person study remains unexecuted. Recruit five people who have never removed a graphics card. Ask them to identify fasteners and connectors in an unlabelled photo, use the workbench, then repeat with a different photo of a similar arrangement. The facilitator reads the tasks without giving action hints. Record the first mistake, help requests, independent completion time and reasons given for the two no-signal diagnoses. Uploading participant data is unnecessary.

The formative targets are at least four participants completing removal and reassembly within eight minutes, at least four identifying the bracket fasteners, slot latch and cable connections, and at least three explaining the two no-signal cases. If anyone interprets a virtual blockage as advice to apply more real force, revise the feedback before extending the lesson. This small sample guides design changes and supports no population-level effectiveness claim.

## Evidence and remaining validation

Automated regression covers selected OPL-01 rules and interactions. Evidence of independent learning, safe transfer to real hardware and expert review remains outstanding. Priorities include hardware review of latches, GPU support, memory, CPU cooling, front-panel wiring and startup symptoms, followed by novice observation and accessibility testing across keyboard, screen readers, contrast, touch and reduced motion.

Power, temperature, airflow, damage and fault ordering use teaching parameters without physical calibration. The model cannot predict real power draw, temperature, component failure or repair outcomes. Cable routing and collision checks cover selected proxy geometry and paths. Real power supplies and sealed cooling loops must remain closed.

Broader browser coverage, physical low-end devices, real touchscreens, long sessions, storage failure and multi-window behaviour still need dedicated evidence. The [testing documentation](../development/testing.md) describes reproducible checks, and historical measurements retain their own limits. Configurable hardware rules and validated community tickets remain useful development directions. Circuit-level simulation, CFD and general rigid-body physics require a demonstrated learning benefit before they justify added complexity.
