# Release review, round 3: the other exercises

Rounds 1 and 2 (SYS-1, SYS-3, C-1, C-2, EM-10) are done. This round compares the
other 103 exercise cases on the website today with the version to be released.

In most of them the components are a little different: converters are often
larger (#128, #129) and motors often smaller (#150), as in rounds 1 and 2. But
the answer stays the same: the same option is the cheapest, and the comparison
the exercise asks for comes out the same way. **Two exercises change their
answer**, below. A third question was withdrawn after the code review, because
it used the wrong turbine.

## Question 1. EM-9, shaft height and mounting

The exercise asks whether the old SCIM (shaft height 180 mm) can be replaced by
an IE4 motor, first with a SCIM only, then with other motor types.

| SCIM, IE4    | Today                | New              |
| ------------ | -------------------- | ---------------- |
| Motor        | IM 37 kW             | **IM 30 kW**     |
| Shaft height | 200 mm, does not fit | **180 mm, fits** |
| Price        | €15,880              | €14,855          |

The pump needs about 30 kW (oil, 55 l/s, 50 m). The textbook gives the motor 108
% at 30 °C ambient (#150), so a 30 kW motor is enough instead of a 37 kW one,
and the 30 kW SCIM has a 180 mm shaft. Today students find that the SCIM does
not fit and go on to the other motor types; now the SCIM fits.

[Staging](https://driveconstructor-staging.github.io/systems/pump-fc/?values=%5B%5B%22pump%22%2C%22head%22%2C50%5D%2C%5B%22pump%22%2C%22flow%22%2C55%5D%2C%5B%22pump%22%2C%22ratedEfficiency%22%2C82%5D%2C%5B%22pump%22%2C%22ratedSpeed%22%2C1400%5D%2C%5B%22grid%22%2C%22voltage%22%2C400%5D%2C%5B%22emachine%22%2C%22type%22%2C%22SCIM%22%5D%2C%5B%22cable%22%2C%22length%22%2C200%5D%2C%5B%22pump%22%2C%22fluidDensity%22%2C900%5D%5D),
[today's website](https://driveconstructor.com/systems/pump-fc/?values=%5B%5B%22pump%22%2C%22head%22%2C50%5D%2C%5B%22pump%22%2C%22flow%22%2C55%5D%2C%5B%22pump%22%2C%22ratedEfficiency%22%2C82%5D%2C%5B%22pump%22%2C%22ratedSpeed%22%2C1400%5D%2C%5B%22grid%22%2C%22voltage%22%2C400%5D%2C%5B%22emachine%22%2C%22type%22%2C%22SCIM%22%5D%2C%5B%22cable%22%2C%22length%22%2C200%5D%2C%5B%22pump%22%2C%22fluidDensity%22%2C900%5D%5D).

**Question 1.** Is it right that the SCIM now fits in EM-9? If not, how should
the exercise change, for example a different shaft height?

**Answer (A. Matveev, 2026-12-24): yes.**

## Question 2. C-4, case 3 (20–100 rpm, 50 kNm)

The exercise asks for the lowest investment cost, with or without a gearbox.

| Case 3              | Today               | New                                  |
| ------------------- | ------------------- | ------------------------------------ |
| Direct drive        | PM 800 kW, €669,303 | PM 710 kW, €631,071                  |
| Helical gearbox 1:5 | no motor            | **IM 2000 kW at 1000 rpm, €293,157** |
| Lowest cost         | direct drive        | **gearbox**                          |

With the gearbox, the motor runs at 100–500 rpm. Over this wide speed range
every motor that fits needs more than 1.67 times the load torque, the limit on
oversizing, so today there is no motor. With your rule of 2026-12-24 ("the
closest suitable motor shouldn't be rejected because it is too large", #174) the
closest motor is offered: 2000 kW at 1000 rpm. The gearbox design then costs
less than half of the direct drive.

[Staging, gearbox](https://driveconstructor-staging.github.io/systems/conveyor-gb-fc/?values=%5B%5B%22conveyor%22%2C%22ratedTorque%22%2C50%5D%2C%5B%22conveyor%22%2C%22minimalSpeed%22%2C20%5D%2C%5B%22conveyor%22%2C%22maximumSpeed%22%2C100%5D%2C%5B%22conveyor%22%2C%22overloadAmplitude%22%2C0%5D%2C%5B%22grid%22%2C%22voltage%22%2C690%5D%2C%5B%22gearbox%22%2C%22numberOfStages%22%2C1%5D%2C%5B%22gearbox%22%2C%22stage1Type%22%2C%22helical%22%5D%2C%5B%22gearbox%22%2C%22stage1Ratio%22%2C5%5D%5D),
[staging, direct drive](https://driveconstructor-staging.github.io/systems/conveyor-fc/?values=%5B%5B%22conveyor%22%2C%22ratedTorque%22%2C50%5D%2C%5B%22conveyor%22%2C%22minimalSpeed%22%2C20%5D%2C%5B%22conveyor%22%2C%22maximumSpeed%22%2C100%5D%2C%5B%22conveyor%22%2C%22overloadAmplitude%22%2C0%5D%2C%5B%22grid%22%2C%22voltage%22%2C690%5D%5D).

**Question 2.** Is the gearbox with a 2000 kW motor the right lowest-cost answer
for case 3?

**Answer (A. Matveev, 2026-12-24): does not know. Decision (owner, 2026-12-24):
yes.** The 2000 kW motor is the closest one in the catalog: low-voltage SCIMs at
500–600 rpm go up to about 500 kW, and at 100 rpm a 1000 rpm motor may carry
only 60 % of its torque. Open question for after the release: the model applies
this low-speed limit to forced-ventilated motors (IC416) too; it did so before
this release as well.

## Question 3 (withdrawn). WT-2, 1 MW turbine

**Withdrawn on 2026-12-24 after the code review.** The question compared a
turbine from our test cases (74 m rotor at 8.5 m/s: about 730 kW at 15 rpm), not
the exercise's turbine. With the turbines as WT-2 gives them (500 kW at 20 rpm,
1 MW at 17 rpm, 3 MW at 15 rpm, gearbox 1:100), the cheapest generator does not
change: SCIM, PMSM and DFIM, today and in the release. The converters still grow
(for example 1000 → 1600 kW for the 1 MW PMSM), because the current follows the
torque (#128).

## For information, no question

- **WT-1:** with the turbines as the exercise gives them (1 MW at 17 rpm, 2 MW
  at 15 rpm, gearbox 1:100), the lightest gearbox and generator stay the same:
  PMSM for 1 MW, DFIM for 2 MW (the only one that fits, today as well). An
  earlier version of this note said the SCIM no longer fits at 2 MW; that was
  for a 1.5 MW test turbine.
- **P-6, container height:** today the converter is 37 kW for the 200 kW motor
  at every height, so the price does not depend on where it stands. The motor
  current is now calculated at the real supply voltage (#161): the converter is
  160 kW at 400 and 800 m and, with the altitude derating, 200 kW at 1200 and
  2000 m (€54,347 and about €56,500).
- **W-3:** the motors change size, and with them the inertia (1:25 gearbox: 7944
  → 7094 kgm² referred to the drum). With a simple model of the wire (it
  stretches at 5 m/s, the torque is removed after 1 s, then the force speeds up
  the drum and the motor) the wire holds in every design, today and in the
  release; the largest stretch changes by at most 0.2 m, against 10 m at which
  it breaks.
- **Every other exercise** (P-1 to P-5, W-1, W-2, C-3, C-5, SYS-2, SYS-4 to
  SYS-6, EM-1 to EM-8, FC-1, FC-3 to FC-6): the same option is the cheapest.
  Some motors and converters change size, and the numbers students record change
  with them.

## Checked after the code review

- **WT-2, 3 MW** (15 rpm): only the DFIM fits, today and in the release.
- **WT-3:** the inertia of the drive train referred to the rotor, with the
  cheapest PM generator: 1 stage 50 t·m² (unchanged), 2 stages 91 → 88 t·m², 3
  stages 329 → 295 t·m². The order, and so the conclusion, stays; the overspeed
  numbers change a little.
- **WT-4:** the lowest cost of energy stays with the 2-stage gearbox and the
  converter in the nacelle, for the ocean turbine (1 and 3 km) and the river
  turbine.
- **WT-5:** the most efficient design under €20,000 is still a 1-stage gearbox
  with a PMSM, and the cheapest is still a 1-stage gearbox with a SyRM. The
  lightest design may change: of the gear ratios we tried, a 1-stage PMSM is now
  the lightest (261 kg) instead of a 2-stage PMSM (275 kg), and the 2-stage PMSM
  now costs a little over €20,000 (€20,184).
- **C-4, cases 1, 2 and 4:** the gearbox stays cheaper than the direct drive.
  The efficiencies at 100 % load change by 0.1 to 1.2 points.
- **EM-9, other motor types:** the PMSM and SyRM have a 180 mm shaft, today and
  in the release.
- **P-6:** the converter now costs about €2,000 more at 1200 and 2000 m than at
  400 and 800 m. Which container site is cheapest also depends on the cable
  lengths the student assumes, which the app does not decide.

## Status

All three answered on 2026-12-24; the release can go out.
