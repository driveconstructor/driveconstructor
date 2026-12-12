# Model review: status and open questions (December 2026)

For A. Matveev. This note lists what has been fixed, what is waiting for your
review, and what needs your decision next. Pure code errors that change no
exercise and no textbook text have been merged; everything else waits for you.

## 1. Your review

Updated on 10 December 2026 after your review.

Approved and merged:

| PR                                                                    | Change                                                                                        | Exercises                                                                             |
| --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| [#114](https://github.com/driveconstructor/driveconstructor/pull/114) | Gearbox: worm (10 kNm) and bevel (100 kNm) torque limits enforced                             | none                                                                                  |
| [#118](https://github.com/driveconstructor/driveconstructor/pull/118) | Footprint = floor area (width × depth) for converters, transformers and gearboxes             | footprint numbers of all exercises; cheapest designs unchanged                        |
| [#122](https://github.com/driveconstructor/driveconstructor/pull/122) | Cable efficiency relative to the power the cable carries, not the motor's rated power         | system efficiency of all exercises (−0.02 to −1.2 points); cheapest designs unchanged |
| [#126](https://github.com/driveconstructor/driveconstructor/pull/126) | Duty and torque derating size the motor of winches, conveyors and wind turbines, as for pumps | C-1, C-2, EM-10                                                                       |

Still open:

| PR                                                                    | Change                                                                                                                                 | Exercises                                  | Status                          |
| --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | ------------------------------- |
| [#106](https://github.com/driveconstructor/driveconstructor/pull/106) | THD(u): ×100 error fixed; estimated at the converter terminals, including the transformer u_k (IEC 60076-5)                            | SYS-3 answers change                       | waiting for your review         |
| [#125](https://github.com/driveconstructor/driveconstructor/pull/125) | Low-speed derating only for self-ventilated (IC411) motors in conveyors and winches, as for pumps                                      | SYS-2 (IC416), C-1 and EM-6 (water-cooled) | you disagreed; see the question |
| [#128](https://github.com/driveconstructor/driveconstructor/pull/128) | Motor current follows torque below base speed, power above it (EM-2)                                                                   | SYS-1: converters 200 / 250 kW             | waiting for your review         |
| [#129](https://github.com/driveconstructor/driveconstructor/pull/129) | Converter current at 30 °C: 102 % as in the textbook (was 105 %)                                                                       | SYS-1: converters 200 / 160 kW             | waiting for your review         |
| [#130](https://github.com/driveconstructor/driveconstructor/pull/130) | Converter current not divided by the cable efficiency                                                                                  | none with default inputs; long cables      | waiting for your review         |
| [#131](https://github.com/driveconstructor/driveconstructor/pull/131) | Pump flow and head start at 1; clearer message for loads outside the motor range (range fix, FYI)                                      | none                                       | merged                          |
| [#132](https://github.com/driveconstructor/driveconstructor/pull/132) | Without a transformer, MV grids are told to use a system with a transformer                                                            | FC-1: message only                         | waiting for your review         |
| [#133](https://github.com/driveconstructor/driveconstructor/pull/133) | Transformer HV current at the grid voltage, not the class voltage                                                                      | 6 kV grid: 190 → 175 kVA                   | waiting for your review         |
| [#134](https://github.com/driveconstructor/driveconstructor/pull/134) | 480 V class for motors and converters (440–500 V grids)                                                                                | FC-4: message only                         | waiting for your review         |
| [#135](https://github.com/driveconstructor/driveconstructor/pull/135) | A check on every sized system: results that are not physical (e.g. negative efficiency with a 5 km cable) are not shown; the reason is | none with valid inputs                     | waiting for your review         |

Question on #125: which rule do you want for the low-speed derating?

- (a) Keep the model as it is: conveyors and winches derate IC411 and IC416 (and
  water-cooled) motors, pumps derate only IC411. #125 is then closed.
- (b) Derate IC416 in all applications, pumps included.
- (c) Another rule (please describe).

Each PR lists its changes, the effect on the exercises and its questions. From
#128 on, each PR is one decision with a recommended solution: accept (merge) or
decline (close). They are independent of each other.

## 2. Exercise cases without a complete design today

These exercise inputs give no complete design with the current model (checked
before the merges above):

| Exercise      | Inputs                                                                        | What happens                             |
| ------------- | ----------------------------------------------------------------------------- | ---------------------------------------- |
| EM-7, El Alto | pump 60 m, 50 l/s, 83 %, 950 rpm; grid 400 V; motor at 4150 m                 | no motor: voltage derating at 4150 m     |
| FC-4, El Alto | the same; converter at 4150 m                                                 | no converter: voltage derating at 4150 m |
| FC-1, pump    | pump 200 m, 60 l/s, 81 %, 600 rpm; grid 6 kV; converter only (no transformer) | no converter                             |

Question: is this intended (the answer is "it does not work"), or should the
model or the exercise data change?

## 3. Next changes that need your decision

In proposed order. Each would become a PR for your review, like the ones above.

1. **Motor working current (EM-2).** Now
   [#128](https://github.com/driveconstructor/driveconstructor/pull/128).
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

## 4. Solving the exercises with the current model

All exercises were solved with the current model (the version on the staging
site) and the results compared with the textbook. Shaft power and torque, the
torque curves, system price, weight and efficiency (sums and products of the
components), the life-cycle cost comparisons (P-4, EM-3, EM-4), THD(i) and the
DFIM slip and converter sizing agree with the textbook.

### 4.1 Exercises that cannot be done as written

| Exercise              | What happens                                                                                          |
| --------------------- | ----------------------------------------------------------------------------------------------------- |
| C-3 (c–e), FC-5 (1,3) | Overload cycles of 5–10 min cannot be entered: the conveyor cycle period is limited to 30–120 s       |
| P-1                   | Starting torque 220 % cannot be entered: the range is 0–200 %                                         |
| C-2, EM-10            | Fixed by #126: duty, temperature and altitude now change the motor of a conveyor or winch             |
| EM-6                  | Temperature fixed by #126; the water-cooled motor at low speed depends on the #125 question           |
| P-6                   | Pump at 2000 m on 10 kV: a "complete" design that cannot work (see 4.2, item 2)                       |
| WT-1 (2 MW)           | No LV generator: the generator is sized for 1.2 × overspeed, i.e. 2.33 MW, above the 2 MW LV limit    |
| SYS-3, SYS-5 (worm)   | SYS-5 changed with #114 (merged); SYS-3 answers change with #106                                      |
| W-2, W-3, WT-3        | Drum length and gearbox inertia are not model outputs; C-1 passage width and P-5 layout cannot be set |

Questions: should P-1 and C-3 / FC-5 use values the model accepts, or should the
ranges change? Which overload cycle range is right for conveyors (winches allow
30–1200 s)?

### 4.2 Code errors to be fixed

Items 1 and 3 are merged (#126, #122). Item 4 (#125) waits for your answer in
section 1. Item 2 is open.

1. **Fixed (#126).** **Derating and duty are ignored for winches, conveyors and
   wind turbines**
   ([#126](https://github.com/driveconstructor/driveconstructor/pull/126)). Only
   pumps divide the torque by the motor's overall torque derating; the duty
   correction is used only in the torque chart, and the conveyor starting torque
   is not used at all. Example: conveyor 50 kNm, 75–150 rpm (C-2) gives the same
   800 kW motor for 100, 70 and 50 % duty.
   - Required motor torque = torque × duty correction / torque derating, and the
     starting torque checked against the motor's maximum torque?
2. **Altitude: motor and converter voltages do not match.** The motor voltage is
   divided by the voltage derating, which can move the motor to the next voltage
   class, while the converter stays at the grid voltage and is sized from the
   motor current at the higher voltage. Example (P-6): a 3.3 kV motor drawing
   128 kW on a 660 V, 37 kW converter, shown as complete.
   - Should the motor keep the grid voltage class (and be derated in power), or
     should such designs be rejected?
3. **Fixed (#122).** **Cable efficiency**
   ([#122](https://github.com/driveconstructor/driveconstructor/pull/122)) is
   the losses at the working current divided by the motor's rated power, so an
   oversized motor makes the cable look more efficient (SYS-1: 99.47 % with 132
   kW, 99.66 % with 200 kW, same load). It should be divided by the power the
   cable carries.
4. **IC416 at low speed**
   ([#125](https://github.com/driveconstructor/driveconstructor/pull/125)): for
   pumps the low-speed derating applies only to IC411; for conveyors and winches
   it also applies to IC416 (SYS-2, C-4: the same motor for IC411 and IC416).
5. **DFIM:** the machine-side filter was sized for the full stator current, and
   IP21/23 DFIM were offered when the motor type is "any". Both are fixed (#123,
   #124, see section 5) and change no exercise. LV DFIM go up to 7.1 MW, while
   the textbook says LV machines up to 2 MW. Typical wind DFIM are 690 V, 2–3
   MW, and the PR #78 reference case is 2.5 MW on LV.
   - Should the 2 MW LV limit apply to DFIM, or should the textbook name the
     DFIM range?
   - DFIM are not offered with IP21/23 (from #78; GB/T 23479-2023 asks for at
     least IP54 for LV DFIG enclosures, ABB offers "up to IP54"). Should IP54/55
     be the minimum for DFIM, and should the textbook say so?

### 4.3 Model and textbook disagree

Which one should change?

| Topic                    | Textbook                                                           | Model                                                                   |
| ------------------------ | ------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| Altitude, voltage        | machine and transformer 90 % at 2000 m, 72 % at 4000 m (Table 2)   | machine 1 − 0.00015·(h − 1000): 85 %, 55 %; transformer 100 % at 2000 m |
| Altitude, cables         | 99 / 96 / 90 % at 2000 / 3000 / 4000 m                             | no derating                                                             |
| Ambient temperature      | machine and transformer 108 % at 30 °C; converter 102 %            | machine 100 % below 40 °C; converter 105 %                              |
| Coolant temperature      | machine 108 % at 30 °C, 100 % at 40 °C                             | 1 − 0.008·(T − 35): 104 % at 30 °C, 100 % at 35 °C                      |
| Helical stage efficiency | 98 %                                                               | 99 % (helical, planetary and bevel)                                     |
| Wind converter           | "a wind turbine requires 4Q FC"                                    | 2Q accepted (the default)                                               |
| 12-pulse converter       | differs in size, weight, efficiency; needs a 3-winding transformer | only the price differs (+10 %); a 2-winding transformer is accepted     |
| LV converter voltage     | 380–440 V                                                          | 360–420 V: no converter for a 440 V grid                                |
| MV machines              | up to 7.1 MW                                                       | SCIM and PMSM up to 5 MW                                                |
| Machine efficiency class | as chosen                                                          | above 375 kW (LV) the class is dropped without notice ("any")           |
| PMSM part load           | —                                                                  | efficiency at 25 % load higher than at 50 % (0.987 vs 0.9825 × rated)   |
| IC416 vs IC411 price     | IC416 has an extra fan                                             | IC416 is cheaper (price divided by 0.925 instead of 0.9)                |
| Dry vs oil transformer   | oil-immersed is more efficient                                     | identical efficiency, weight and price                                  |
| Water-cooled converter   | about half the weight                                              | 0.7 × the weight                                                        |
| Sine filter              | 30–40 % of converter cost, 3–10 % voltage drop                     | about 22 %, drop not applied; no filters for MV converters              |
| DFIM limits              | 70–130 % of synchronous speed                                      | also 1000–3000 rpm synchronous, 1–7.1 MW, IE4 and B3 only               |

The SYS-1 converter depends on three decisions, now separate PRs: the motor
current (#128), the ambient factor (#129) and the cable efficiency (#130).

Self-ventilated (IC411) motors below their rated speed (SYS-1, 1500 rpm motor at
1050 rpm with 89 % of its rated torque): checked with the model's own
loadability curve, the motor may carry 1546 Nm there, more than the 1141 Nm
needed, so the result does not change. No decision needed.

### 4.4 Wind turbine design: weight and cost

Found while designing a 1.3 MW turbine for the lowest top head mass, the highest
efficiency and the lowest cost (90 m rotor, 9 m/s, 3-stage gearbox P-H-H-192,
PMSM 3000 rpm, 11 kV grid).

1. **Cable weight is not calculated.** The cable has no weight, so the system
   weight leaves it out. For the top head mass the cable from the generator to a
   converter at the tower base counts: calculated by hand, four 690 V CU-3x150
   cables over 90 m weigh about 1.5 t, one 3.3 kV AL-3x95 cable about 70 kg.
   - Should the model give the cable weight (and include it in the system
     weight)?
2. **Water cooling makes the system cheaper.** Same design, air against water
   cooling: €498,007 (IC411 IP21/23, air-cooled converter and transformer)
   against €488,537 (IC71W, water-cooled converter and transformer), without the
   cooling circuit.
   - Generator: IC71W divides the price by 0.85 (IC411 IP21/23: 0.9), but the
     price grows with weight^0.9 and the water-cooled machine is 13 % lighter,
     so it is 6 % cheaper (€86,790 against €92,436).
   - Converter: the price does not depend on the cooling (€111,245 for both);
     the water-cooled one is 16 % lighter.
   - Transformer: the price is 15 · weight^0.88 only, so the lighter
     water-cooled one is 18 % cheaper (€17,628 against €21,453).
   - Is this intended? Should the water-cooled converter and transformer have a
     price factor, or should the textbook say that the cooling circuit is not
     included?
3. **Synchronous speeds 100 and 200 rpm.** With a 1-stage gearbox of ratio 8 the
   generator turns at 107 rpm (128 rpm at overspeed). No 690 V generator fits: a
   100 rpm machine is allowed up to 120 rpm, and a 200 rpm machine needs 2.5 MW
   for the torque, above the 2 MW LV limit. At 3.3 kV the model offers PM-2500
   and IM-2500 at 200 rpm. With ratio 6 the only generator weighs about 52 t.
   - Are the steps between 100, 200 and 300 rpm intended for low-speed
     generators, which are usually wound for the required speed?
4. **DFIM speed.** With a 2-stage gearbox (at most ratio 64, 1027 rpm at
   overspeed) only a 1000 rpm DFIM fits; a 1500 rpm DFIM needs a 3-stage ratio
   of about 65–120 (e.g. P-H-H-100), and 3000 rpm DFIM are not offered. Worth a
   sentence in the exercise text?

The default 2Q converter for wind turbines is in 4.3.

## 5. Already fixed

Reviewed by you and merged (changes to exercise results): #114, #118, #122, #126
(see section 1).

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
| #121       | An empty candidate list says why                                           |
| #123       | No IP21/23 DFIM when the motor type is "any"                               |
| #124       | DFIM machine-side filter sized for the converter current                   |
