# College demo: predict, assemble, explain

Open **Try it** beside Understand in any classroom. The original model returns when you leave the activity tab. Activities use their own scene, so assembly does not change the original model or its disassembly positions.

## A short demonstration

1. Open `/classroom?lesson=optics-basics&activity=whatif`. Predict that focal length will decrease, then change surface radius from 40 cm to 20 cm. The focus moves closer and the result changes from 40 cm to 20 cm at refractive index 1.5. Check the prediction.
2. Open `/classroom?lesson=electric-circuits&activity=whatif`. At 6 V and 12 Ω per resistor, the total parallel current is 1 A. Open one branch: the other still carries 0.5 A. Change to series with the path open: current is zero. Reset restores the starting setup.
3. Open `/classroom?lesson=plant-cell-detail&activity=assembly`. Select a detached organelle, then its lettered ghost slot. Explain its function after placing it. Incorrect placement/answers receive feedback and can be retried.
4. In any lesson select **Try it → Teach → Arrow**. The current view freezes. Draw an arrow, circle a region, type a note and select **Pin note** before clicking its location. Download the annotated image. **Return to 3D · clear marks** unlocks the model.

## Available experiments

| Lesson | Controls | Calculation and scope |
| --- | --- | --- |
| Converging and diverging lens rays | Surface radius 20–60 cm; refractive index 1.2–1.8 | A symmetric **converging** thin lens in air, `f = R / [2(n − 1)]`, using paraxial rays. The activity does not simulate thick-lens aberrations. |
| Series and parallel circuits | 1–12 V; 6–24 Ω per resistor; series/parallel; open path | Two equal ideal resistors. Series `I = V/(2R)`; parallel branch `I = V/R`. Opening one parallel branch leaves the other working; opening a series path stops all current. Dots illustrate direction/motion, not electron speed. |
| Rooftop rainwater harvesting | 0–100 mm rain; 20–120 m² roof area | `litres = rain × area × 0.8`. Fixed illustrative efficiency; 10,000 L display tank. This estimates collected volume, not precipitation or water quality. |

Predictions compare the current result with the initial setup, not the most recent slider position. Reset restores inputs and clears prediction feedback. Lessons without a relevant experiment link to these examples rather than displaying an unrelated simulation.

## Assembly challenges

| Lesson | Pieces |
| --- | --- |
| Inside a plant cell | Nucleus, chloroplasts, mitochondria, central vacuole |
| Detailed animal cell | Nucleus, mitochondria, Golgi apparatus, lysosomes |
| Flower | Petals, sepals, stamens, pistil |
| Electric circuits | Battery, switch, lamp, resistor in a simple series teaching circuit |

Pieces and destination markers can be clicked on the canvas. Equivalent named-piece and lettered-slot buttons allow keyboard operation. A correct placement animates the real geometry back to its original position. A three-choice function question follows each placement.

Each of four parts earns one point for correct first placement and one for a correct first explanation: maximum **8**. Errors do not block completion, but remove that first-try point. Repeated clicks cannot award extra points. The last completed report is stored under `smartclass-assembly-<lesson>` in localStorage, separate from the server-backed quiz/identification challenge totals. Restart begins a new attempt; incomplete attempts are not saved.

## Teacher annotations

Pen, arrow, circle, laser and pinned-note tools work on a frozen image of any lesson or active experiment. Freezing makes annotations stable; they are not spatial anchors that follow a rotating 3D object. Resizing retains the captured view's aspect ratio and annotation coordinates. The laser is temporary and is not included in exports. Undo removes the last mark; clear removes all marks; the PNG export includes the lesson title.

Marks last for this visit and are cleared when returning to 3D or changing panels/activities. They are not synchronized through live rooms. Notes are limited to 100 characters and views to 150 marks. The activity tools are intended for desktop/touch viewing, not headset controller interaction.

## Validation

- `node tests/classroom-activities.mjs`: equations, boundary inputs, prediction comparisons, scoring after retries, duplicate submission handling, component coverage and exact assembled positions for all four models.
- `tmp/ui-review/activities_e2e.py`: run against a separate Flask test database on port 5013. Exercises calculated controls, predictions, all completed assemblies, local score persistence, real 3D piece/slot clicks, all drawing tools, undo/clear, PNG export, mobile resize, panel transitions and return to ordinary lesson selection.
- Existing geometry, curriculum, practical and laboratory tests remain applicable. Existing eight Experiment Studio activities are unchanged.

Implementation is in `static/classroom-activities.js`, `what-if-physics.js`, `what-if-models.js`, `assembly-challenge.js`, `assembly-view.js` and `teacher-annotations.js`.
