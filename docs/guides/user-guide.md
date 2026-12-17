# User guide

[Documentation](<../README.md>) · [Project overview](<../../README.md>)

## Open the workshop

1. On the project repository, select **Code → Download ZIP**.
2. Extract the entire archive into a folder.
3. Open `index.html` from that extracted folder in Edge or Chrome. Keep `src`, `vendor`, and `docs` beside it.
4. Choose English or Chinese from the top-right language selector.
5. Use Tour for the interactive introduction, or Help for the fourteen-topic manual.

The application runs offline with its bundled Three.js runtime. No installation, account, or server is needed. WebGL 2 and hardware acceleration are required for 3D. Available text controls provide a limited fallback when 3D cannot start.

## Navigate and inspect

The module rail is on the left on wide screens. On a narrow screen, open **Modules** and scroll down to reach the control panel and tray.

| Action                       | Control                                                 |
| ---------------------------- | ------------------------------------------------------- |
| Orbit the computer           | Drag the model or empty background                      |
| Zoom                         | Mouse wheel, two-finger pinch, or workshop zoom buttons |
| Reset the overview camera    | Double-click the view or use camera reset               |
| Inspect an actionable part   | Select the model or the available focus control         |
| Show helper points           | Toggle Interaction Points beneath the view              |
| Cancel an unfinished gesture | Esc, Exit Close-Up, or pointer cancellation             |
| Undo                         | Use Undo to restore the preceding undoable state        |

Points reflect current assembly constraints. Guided lessons show the current step. Challenge repairs hide helper points, their toggle, seat rings, and alignment feedback. Leaving Challenge restores the previous marker preference.

## Follow a lesson or explore freely

**Guided Tutorial** has fourteen lessons. Select a component or the full-PC route, read the current action, then use **Hint** and **Perform Action**. Quick Complete is available for supported removal steps. Reinstallation still requires placement and the manual gesture.

The standard full-PC route has 77 removal actions, 74 reassembly actions, and one final test. The tray stores 59 parts and fasteners. Three spring latches close automatically when their parts are installed. Extra exploratory actions are outside that route count.

**Free Exploration** keeps component selection, available actions, undo, observations, and simulated testing. It has no repair tiers or score. Mechanical prerequisites remain active. Release cables, fasteners, and obstructing panels before removing an assembly.



### Reinstall parts manually

1. Select a tray card to locate its installation seat.
2. Drag the card to the corresponding position. With helpers enabled, the seat ring indicates alignment.
3. Release to enter the close-up.
4. Turn screws clockwise, or move the part along the dotted path to the hollow target.
5. Reach the target and release to commit one undoable operation.

A miss or canceled close-up leaves the part in the tray. An empty screw hole can also open its tightening close-up. For removal, turn screws counterclockwise. Multiple strokes are supported. Simulated torque and turn count are interaction exercises.

Tray previews can rotate when the pointer moves sideways. Focus a card and use left/right arrow keys for preview rotation. On touchscreens, swipe sideways to browse and drag upward to pick up a part. System reduced-motion preferences suppress hover animation.

## Investigate a repair

Choose a difficulty and one of six fixed tickets, or generate a ticket using a difficulty and an integer problem number. A generated problem changes several actual installation states and includes at least one mechanical fault. The same level and number reproduce the same combination under the same rules.

| Level        | Assistance                                                         | Generated groups |
| ------------ | ------------------------------------------------------------------ | ---------------- |
| Beginner     | Component selection, inspection lists, and optional points         | 2                |
| Intermediate | Select parts on the model, optional points                         | 3–4              |
| Challenge    | Select parts on the model with points and alignment helpers hidden | 5–6              |

A group may contain multiple linked state changes. Fixed tickets and the random slot retain independent progress. Generating a new random problem replaces that slot. Legacy graded exploration saves are available as historical repair tickets when present.

### Evidence and review

Use **test → inspect → record evidence → state a hypothesis → repair → test again**. A test reveals the first applicable problem, so fixing it can expose another fault. In Intermediate and Challenge, select parts on the computer to collect field evidence before opening the record window.

The virtual instruments include a POST reader, power meter, temperature probe, memory test, fan test, and component inspection. Notes preserve your own wording. Cite a relevant reading when recording a hypothesis.

| Score component                                           | Maximum |
| --------------------------------------------------------- | ------- |
| Successful repair verification                            | 50      |
| Evidence collected before the first modification          | 15      |
| Recorded failed power-on check                            | 5       |
| Supported hypotheses recorded before fixing their targets | 30      |

Hints, blocked attempts, distinct incorrect hypotheses, and excess actions can deduct up to 30 points in total. The system evaluates structured signals, targets, citations, and sequence. It does not grade the quality of free-text reasoning.

Review becomes available after verification. It excludes the current attempt from comparison and prefers the previous completed attempt for the same ticket. Up to ten completed repair records are retained.

## Run an experiment

Experiments use the current practice assembly and wait for **Start Experiment**. Pause and continue when needed. Leaving the module stops sampling. Residual heat and accumulated virtual damage remain associated with that practice.

| Group                | Parameter             | Range        | Default  |
| -------------------- | --------------------- | ------------ | -------- |
| Load and environment | CPU load              | 0–100%       | 50%      |
| Load and environment | GPU load              | 0–100%       | 50%      |
| Load and environment | Case-fan duty         | 0–100%       | 64%      |
| Load and environment | Room temperature      | 15–40 °C     | 24 °C    |
| Power and supply     | CPU full-load power   | 40–180 W     | 120 W    |
| Power and supply     | GPU full-load power   | 60–320 W     | 220 W    |
| Power and supply     | Auxiliary power       | 15–85 W      | 31 W     |
| Power and supply     | PSU efficiency        | 75–98%       | 91%      |
| Chip cooling         | Pump speed            | 0–100%       | 80%      |
| Chip cooling         | Radiator fans         | 0–100%       | 70%      |
| Chip cooling         | GPU fans              | 0–100%       | 65%      |
| Chip cooling         | Thermal contact       | 25–100%      | 100%     |
| Case airflow         | Fan-speed ceiling     | 800–3200 RPM | 1820 RPM |
| Case airflow         | Filter blockage       | 0–90%        | 0%       |
| Case airflow         | Hot-air recirculation | 0–75%        | 0%       |

GPU load initially follows CPU load. Adjust it independently to break the link, or enable the checkbox to restore it. Change one variable at a time to compare responses.

Restore Defaults resets parameters and load linking. It preserves existing curves, heat, damage, and running state. Clear Graph removes the chart and readouts while retaining heat and damage.

### Recover after overheating

| Action                      | Effect                                                                       | Conditions and retained state                                                  |
| --------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Simulate 90-Second Cooldown | Immediately advances virtual powered-off cooling and clears the thermal lock | Restore the cooler, pump connection, and paste first. Existing damage remains. |
| Virtual Part Replacement    | Restores the selected installed part to 100% health                          | Temperature, thermal lock, wiring, and mounting state remain unchanged.        |

Restore missing cooling connections, cool the system, test again, then inspect health and replace damaged virtual parts if required. Read the condition beside a disabled button. These actions do not repair disconnected wiring or missing fasteners.

## Inspect startup samples

**View Startup Sequence** starts in standby at 0.000 s. Choose a speed or set equivalent line resistance, then select **Start Boot**. Normal startup has 318 samples at 25 ms intervals, covering 0.025–7.950 s.

- Pause/resume, seek, replay, and reverse are available.
- Both directions support 0.5×, 1×, 1.25×, 1.5×, and 2×.
- Seeking pauses playback. Direction changes begin at the current point.
- Resistance ranges from 5–70 mΩ with a 9 mΩ baseline. Changing it recalculates this comparison and clamps the timeline if needed.
- Mechanical interlocks, thermal locks, or installed failed components can prevent sampling.

Playback does not change the practice or undo a repair. Closing and reopening returns to standby.

## Explore structural cutaways

| Assembly         | Selectable groups |
| ---------------- | ----------------- |
| Power supply     | 16                |
| Liquid cooler    | 9                 |
| Graphics card    | 8                 |
| CPU package      | 6                 |
| Memory module    | 6                 |
| NVMe SSD         | 6                 |
| Fan              | 6                 |
| Motherboard      | 10                |
| Hard drive       | 8                 |
| Tower air cooler | 7                 |
| Total            | 82                |

Select a group to read its purpose, remove or reinstall it, isolate it, or undo. Layer spacing separates the structure. Drag horizontally for continuous orbit and vertically for tilt between −85° and 85°. Zoom ranges from 60–300%. Selecting the percentage resets only zoom. Reset restores the entire current cutaway.

Each assembly keeps its camera and part state during the current page session. Reloading clears these temporary cutaway states. Whole-PC progress is separate.

## Customize appearance

Six case styles and twelve color presets can be mixed with individual component colors. Lighting supports steady, breathing, two-color gradient, wave, and off. Five speeds correspond to 8, 6, 4, 3, or 2 seconds per cycle. Brightness is 0–100% and glass tint is 0–65%.

Appearance is saved independently. Reduced motion keeps animated lighting static. Case styling retains the teaching model's dimensions, mounting points, and thermal rules.

## Save and transfer progress

Local saves keep lessons, exploration, tickets, heat, damage, recent events, undo history, and repair reviews. The portable save contains up to 150 undo states per practice, 180 recent diagnostic events, bounded scoring summaries, and ten completed repair reviews. Version 4 saves can read versions 1–3, including the older support-bracket and repair-slot migrations.

Use Save to export JSON before changing browser, device, or the folder from which the application opens. Import accepts compatible files up to 5 MB and asks before replacing current progress. There is no cloud sync. A warning mark on Save means storage failed, so export manually.

**Reset** restarts the current exercise. **Clear Local Save** requests separate confirmation and defaults to keeping progress. Confirmation clears practices, repair history, heat, damage, and marker preference. Appearance, language preference, tour state, and previously exported files are separate.

## Use the tour and help

The fourteen-step Tour runs with temporary practice and restores the original exercise when completed or explicitly exited. Pause a running experiment or close an active manual close-up before starting it.

Drag the card's handle using a mouse or touch. A focused handle supports arrow keys, Shift for larger moves, and Home to reset its position. The × button or ordinary-page Esc collapses the card while keeping its module and step. Continue expands the same step. Esc inside a close-up cancels that gesture. Manual screw removal and installation advance the matching tour steps.

Help has fourteen topics in both languages and reuses local English-interface screenshots with localized instructions. User-entered notes and hypothesis reasons retain their original wording when the interface language changes.

## Troubleshooting

| Problem                                                           | Check                                                                                                       |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Opening the downloaded ZIP shows files instead of the application | Extract the complete archive, then open the extracted `index.html` in a browser.                            |
| Blank 3D view                                                     | Enable WebGL 2 and hardware acceleration. Confirm `vendor/three.js` and `src` remain beside the entry page. |
| A part will not move                                              | Read the current constraint message and release cables, latches, fasteners, or blocking panels first.       |
| A dropped part stays in the tray                                  | Align it with its seat, release into the close-up, then complete and confirm the installation gesture.      |
| Helpers are missing                                               | Check Interaction Points. Challenge intentionally hides assistance.                                         |
| New faults appear after a repair                                  | The simulated test reveals the first problem. Continue investigating and retest.                            |
| Heat remains after restoring defaults                             | Defaults reset experiment settings. Restore cooling, use cooldown, and inspect damage.                      |
| Previous progress is missing                                      | Use the same browser and access location, or import a JSON backup.                                          |

OPL-01 uses simplified educational geometry and simulation. Real electrical, thermal, mechanical, and repair safety procedures must follow the equipment manual.
