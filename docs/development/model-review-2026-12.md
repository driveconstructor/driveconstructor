# Model review: status and open questions (December 2026)

For A. Matveev. This note lists what has been fixed, what is waiting for your
review, and what needs your decision next. Pure code errors that change no
exercise and no textbook text have been merged; everything else waits for you.

## 1. Waiting for your review

| PR                                                                    | Change                                                                                                      | Exercises                                                      | Your questions |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | -------------- |
| [#106](https://github.com/driveconstructor/driveconstructor/pull/106) | THD(u): ×100 error fixed; estimated at the converter terminals, including the transformer u_k (IEC 60076-5) | SYS-3 answers change                                           | 4              |
| [#114](https://github.com/driveconstructor/driveconstructor/pull/114) | Gearbox: worm (10 kNm) and bevel (100 kNm) torque limits enforced                                           | none                                                           | 2              |
| [#118](https://github.com/driveconstructor/driveconstructor/pull/118) | Footprint = floor area (width × depth) for converters, transformers and gearboxes                           | footprint numbers of all exercises; cheapest designs unchanged | 3              |

Each PR lists its changes, the effect on the exercises and its questions.

## 2. Exercise cases without a complete design today

These exercise inputs give no complete design with the current model (before any
of the changes above):

| Exercise      | Inputs                                                                        | What happens                             |
| ------------- | ----------------------------------------------------------------------------- | ---------------------------------------- |
| EM-7, El Alto | pump 60 m, 50 l/s, 83 %, 950 rpm; grid 400 V; motor at 4150 m                 | no motor: voltage derating at 4150 m     |
| FC-4, El Alto | the same; converter at 4150 m                                                 | no converter: voltage derating at 4150 m |
| FC-1, pump    | pump 200 m, 60 l/s, 81 %, 600 rpm; grid 6 kV; converter only (no transformer) | no converter                             |

Question: is this intended (the answer is "it does not work"), or should the
model or the exercise data change?

## 3. Next changes that need your decision

In proposed order. Each would become a PR for your review, like the ones above.

1. **Motor working current (EM-2).** Below base speed the current is scaled with
   power, above base speed with torque; it should be the other way round, and
   the magnetising current is ignored at part load. Example: 30 kW at 1000 rpm
   on a 45 kW, 1481 rpm motor gives 61.5 A; about 90 A is expected. Converters
   and cables are sized from this current, so they can be too small.
   - Use `I ≈ Ir·T/Tr` below base speed (or include the magnetising current) and
     `I ≈ Ir·P/Pr` above?
2. **Winch drum diameters (AP-4, AP-5).**
   - An empty drum larger than the full drum is accepted and undersizes the
     motor (1.0 / 0.5 m: torque computed for 2.5 kNm, 5 kNm needed). Should this
     be rejected?
   - Power is computed as torque at the full drum × speed at the empty drum,
     i.e. F·v·D_full/D_empty: the default winch (10 kN, 3 m/s) needs 30 kW but
     is sized for 50 kW. Is this corner intended, or should it be F·v?
3. **Transformer selection (TR-1).** The MV/LV rules (at most 2000 kVA, no
   multi-winding, LV ≤ HV) are never applied because of a code error. Applying
   them alone gives worse results, because the LV voltage rating may be any
   standard voltage above the converter side, not the nearest one. Questions:
   - Should the MV/LV rules apply?
   - Should step-up transformers (e.g. 380 V grid, 690 V converter) be allowed?
   - Should the LV rating be the nearest standard voltage above the converter
     side?
4. **Motor power factor (EM-4, second part).** cos φ is now capped at 1 (#119),
   but the fit is unrealistic at low speed: it reaches 1 for large motors and is
   too low for small ones (about 0.34 for 1 kW at 100 rpm).
   - Limit it to a realistic range (e.g. 0.5–0.95) or refit it from catalogue
     data?
   - Allow MV cage motors below about 500 rpm?
5. **System efficiency (SY-4).** A very long cable can give a negative cable
   efficiency and a negative system efficiency, shown as a valid design (pump, 5
   km cable on 400 V: −11 %). Reject designs with efficiency ≤ 0 or with a
   voltage drop above a limit? Which limit?

## 4. Already fixed

Code errors that changed no exercise and no textbook text:

| PR         | Fix                                                                        |
| ---------- | -------------------------------------------------------------------------- |
| #107       | A chosen component is cleared when it no longer fits a new upstream choice |
| #108       | Transformer tappings are numbers                                           |
| #109       | No crash when no transformer fits                                          |
| #110       | Saved systems are recalculated with the current model when opened          |
| #111, #115 | Values in shared links are checked                                         |
| #112       | Pump efficiency range starts at 1 %                                        |
| #113       | Cable voltage drop with parallel runs                                      |
| #116       | Faster test runs                                                           |
| #117       | Saved systems keep their chosen components after a model change            |
| #119       | Motor power factor at most 1                                               |
