# OpenPC Lab

**Learn PC assembly by taking a virtual computer apart, rebuilding it, and investigating its faults.**

An offline, browser-based 3D workshop with **English and Chinese interfaces**, guided lessons, free exploration, and evidence-based troubleshooting.

**Version 0.15** · [Documentation](<docs/README.md>) · [User guide](<docs/guides/user-guide.md>) · [Screenshot gallery](<docs/guides/gallery.md>) · [MIT license](<LICENSE>)

## Download, extract, and open

> ### Start here
>
> **Download the ZIP → Extract the entire archive → Open `index.html` in Edge or Chrome.**
>
> On GitHub, select **Code → Download ZIP**, or use the [direct ZIP download](<https://github.com/PPH110/OpenPC-Lab/archive/refs/heads/main.zip>). Use **Extract All** or your archive manager, then open `index.html` inside the extracted folder.
>
> **Keep `src`, `vendor`, and `docs` beside `index.html`. Launch it from the extracted folder. The ZIP viewer and GitHub's source preview only display files.**

No installation, account, build step, internet connection, or local server is required after downloading. The 3D view needs WebGL 2 and browser hardware acceleration. The local Three.js library is included.

**Choose English or Chinese in the top-right language selector.** Your language preference is remembered in the current browser. Start **Tour** for a 14-step introduction, or open **Help** for the illustrated manual.

![PC Overview with the complete OPL-01 teaching computer and module navigation](<docs/images/overview/pc-overview.png>)

## What you can do

| Module               | Experience                                                                                                                      |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Guided Tutorial      | Follow 14 lessons, from individual components to a complete teardown and rebuild.                                               |
| Free Exploration     | Choose your own actions, discover assembly constraints, undo changes, and test the result. No repair difficulty or score.       |
| Troubleshooting      | Investigate six fixed tickets or reproducible, seeded faults across three difficulty levels. Collect evidence before repairing. |
| Run Experiment       | Adjust 15 load, power, cooling, and airflow parameters and observe the simulated response.                                      |
| Structural Cutaways  | Inspect ten assemblies with 82 selectable groups, exploded layers, orbit, tilt, zoom, and an independent tray.                  |
| Customize Appearance | Combine six case styles, twelve color presets, custom colors, glass tint, and five lighting modes.                              |

### Learn through manual interaction

Remove cables, release latches, turn screws, and move assemblies along their marked paths. Reassembly has two stages. **Drag a tray part to its installation seat, then finish the close-up gesture to install it.** A click only locates the seat. A missed drop or canceled gesture leaves the part uninstalled.

The full-PC route contains **77 removal actions and 74 reassembly actions**, followed by a final power-on test. The tray holds **59 removable parts and fasteners**. Three spring latches close automatically during reassembly.

![Manual thumbscrew removal in close-up](<docs/images/assembly/thumbscrew-removal-closeup.png>)

![Graphics-card support adjustment on the assembly workbench](<docs/images/assembly/graphics-card-support-adjustment.png>)

### Explore and troubleshoot

Free Exploration keeps the workshop open-ended. Repair tickets add an evidence trail, hypotheses, verification, and a review of completed attempts.

| Level        | Repair assistance                                                                  | Random fault groups |
| ------------ | ---------------------------------------------------------------------------------- | ------------------- |
| Beginner     | Component selection and inspection lists remain available. Markers are optional.   | 2                   |
| Intermediate | Inspect the machine directly. Markers are optional.                                | 3–4                 |
| Challenge    | Inspect the machine directly with markers, seat rings, and alignment hints hidden. | 5–6                 |

The same difficulty and problem number reproduce the same generated ticket. Multiple faults can coexist, so test again after each repair.

![Challenge repair ticket for a computer with no display](<docs/images/diagnostics/repair-challenge-no-display.png>)

### Observe operating behavior

Experiments wait for **Start Experiment**. Vary CPU/GPU load, ambient temperature, power, fan and pump speeds, thermal contact, dust, and recirculation. Curves and readouts show educational estimates of temperature, input power, and airflow.

**View Startup Sequence** also waits for a manual start. Inspect 25 ms samples with pause, seeking, reverse playback, and 0.5×, 1×, 1.25×, 1.5×, or 2× speed. Playback does not change the exercise save.

![Startup sequence timeline, playback controls, and voltage measurements](<docs/images/experiments/startup-playback-wide.png>)

![Airflow experiment with thermal curves and parameter controls](<docs/images/experiments/airflow-experiment.png>)

### Look inside the components

Explore the power supply, liquid cooler, graphics card, CPU, RAM, NVMe SSD, fan, motherboard, hard drive, and tower air cooler. Each cutaway supports independent selection, removal, undo, reset, layer spacing, two-axis rotation, and 60–300% zoom.

![Motherboard structural cutaway with selectable layers and orbit controls](<docs/images/cutaways/motherboard-connections-cutaway.png>)

Cutaway state is temporary and separate from assembly exercises. [See all ten cutaways and the full gallery](<docs/guides/gallery.md#structural-cutaways>).

### Make the workshop your own

Choose steady, breathing, two-color gradient, wave, or off lighting. Adjust brightness, animation speed, glass tint, and individual colors. Appearance settings are saved separately from exercise progress. System reduced-motion settings keep animated lighting static.

![Appearance customization using the Moonlight preset](<docs/images/appearance/appearance-moonlight-preset.png>)

## Progress, tour, and help

- **Automatic local saves** keep separate lesson, exploration, and ticket progress. Export/import JSON through **Save** to move between browsers or devices. There is no cloud synchronization.
- **Clear Local Save** asks for confirmation and keeps appearance settings and previously exported files. Export a backup first if you need to retain progress.
- **Tour** uses temporary practice. Drag its handle to move the card, collapse it while working, or continue the same step later. Explicitly exiting or finishing restores the original exercise.
- **Help** provides fourteen bilingual topics. Screenshots throughout this README show the English interface.

![Local save dialog with export and import controls](<docs/images/storage/local-save-dialog.png>)

![English illustrated help table of contents and introductory guidance](<docs/images/tutorial/illustrated-help.png>)

## Simulation and safety

OPL-01 is a fictional teaching computer. Torque, electrical behavior, airflow, temperatures, damage, and fault order use simplified rules. Case styles share the same teaching dimensions and thermal parameters. Collision checks use selected paths and proxy geometry.

**For real hardware, disconnect power and follow its device manual. Keep real power supplies, hard drives, chip packages, and sealed liquid coolers closed.** The simulated measurements do not predict real hardware behavior or establish repair competence.

## Documentation and development

- [User guide](<docs/guides/user-guide.md>) covers controls, diagnostics, experiments, saves, and troubleshooting.
- [Architecture](<docs/development/architecture.md>) describes the current vanilla JavaScript and Three.js implementation.
- [Testing](<docs/development/testing.md>) separates dependency-free checks from Edge and optional Playwright checks.
- [Product design](<docs/design/product-design.md>), [change history](<docs/history/changelog.md>), and [historical performance](<docs/history/performance.md>) retain the design and validation context.
- [Privacy review](<docs/development/privacy-review.md>) records the scope of the documentation cleanup.

Running the workshop needs no developer tools. Development tests use **Node.js 22+**, and browser regression uses a local Microsoft Edge installation.

```sh
node tests/language.mjs
node tests/tray.mjs
node tests/documentation.mjs
node check.mjs --tour
```

## License

Project code is covered by the [MIT license](<LICENSE>). The bundled Three.js runtime has its own [MIT notice](<vendor/THREE-LICENSE.txt>). **Keep `vendor/three.js` and its license when copying or redistributing the application.** Hardware geometry is generated by the project, with no third-party hardware-model downloads required.
