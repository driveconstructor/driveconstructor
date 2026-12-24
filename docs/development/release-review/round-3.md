# Release review, round 3: the other exercises

Rounds 1 and 2 (SYS-1, SYS-3, C-1, C-2, EM-10) are done. This round compares the
other 103 exercise cases on the website today with the version to be released.

In most of them the components are a little different: converters are often
larger (#128, #129) and motors often smaller (#150), as in rounds 1 and 2. But
the answer stays the same: the same option is the cheapest, and the comparison
the exercise asks for comes out the same way. **Three exercises change their
answer**, below.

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

## Question 3. WT-2, 1 MW turbine, lowest cost

Planetary-planetary-helical gearbox 1:100, transformer, 10 kV grid.

| Generator       |                      Today |                         New |
| --------------- | -------------------------: | --------------------------: |
| SCIM            | €362,060, converter 800 kW | €397,574, converter 1400 kW |
| PMSM            | €365,405, converter 800 kW | €394,338, converter 1250 kW |
| DFIM            | €384,047, converter 200 kW |  €383,510, converter 200 kW |
| **Lowest cost** |                       SCIM |                    **DFIM** |

The SCIM and PMSM generators run below their base speed, so their current now
follows the torque (#128) and their converters grow from 800 kW to 1250–1400 kW.
The DFIM converter carries only the slip power and stays at 200 kW, so the DFIM
becomes the cheapest. The 500 kW turbine keeps its answer.

[Staging, DFIM](https://driveconstructor-staging.github.io/systems/wind-gb-fc-tr/?values=%5B%5B%22wind%22%2C%22rotorDiameter%22%2C74%5D%2C%5B%22wind%22%2C%22ratedWindSpeed%22%2C8.5%5D%2C%5B%22grid%22%2C%22voltage%22%2C10000%5D%2C%5B%22emachine%22%2C%22type%22%2C%22DFIM%22%5D%2C%5B%22gearbox%22%2C%22numberOfStages%22%2C3%5D%2C%5B%22gearbox%22%2C%22stage1Type%22%2C%22planetary%22%5D%2C%5B%22gearbox%22%2C%22stage1Ratio%22%2C5%5D%2C%5B%22gearbox%22%2C%22stage2Type%22%2C%22planetary%22%5D%2C%5B%22gearbox%22%2C%22stage2Ratio%22%2C5%5D%2C%5B%22gearbox%22%2C%22stage3Type%22%2C%22helical%22%5D%2C%5B%22gearbox%22%2C%22stage3Ratio%22%2C4%5D%5D),
[staging, SCIM](https://driveconstructor-staging.github.io/systems/wind-gb-fc-tr/?values=%5B%5B%22wind%22%2C%22rotorDiameter%22%2C74%5D%2C%5B%22wind%22%2C%22ratedWindSpeed%22%2C8.5%5D%2C%5B%22grid%22%2C%22voltage%22%2C10000%5D%2C%5B%22emachine%22%2C%22type%22%2C%22SCIM%22%5D%2C%5B%22gearbox%22%2C%22numberOfStages%22%2C3%5D%2C%5B%22gearbox%22%2C%22stage1Type%22%2C%22planetary%22%5D%2C%5B%22gearbox%22%2C%22stage1Ratio%22%2C5%5D%2C%5B%22gearbox%22%2C%22stage2Type%22%2C%22planetary%22%5D%2C%5B%22gearbox%22%2C%22stage2Ratio%22%2C5%5D%2C%5B%22gearbox%22%2C%22stage3Type%22%2C%22helical%22%5D%2C%5B%22gearbox%22%2C%22stage3Ratio%22%2C4%5D%5D).

**Question 3.** Is it right that the DFIM is now the cheapest for the 1 MW
turbine?

**Answer (A. Matveev, 2026-12-24): does not know. Decision (owner, 2026-12-24):
yes.** At full torque the generator draws its rated current, so its converter
must be sized for it; with another gear ratio, which the exercise asks students
to try, the SCIM runs closer to its rated speed.

## For information, no question

- **WT-1, 2 MW turbine with SCIM:** no converter is large enough any more, as in
  FC-2 (pump 4), which you accepted. The lightest design, with PMSM, is
  unchanged.
- **P-6, container height:** today the converter is 37 kW for the 200 kW motor
  at every height, so the price does not depend on where it stands. The motor
  current is now calculated at the real supply voltage (#161): the converter is
  160 kW at 400 and 800 m and, with the altitude derating, 200 kW at 1200 and
  2000 m (€54,347 and about €56,500).
- **W-3:** the motors with the 1:5 and 1:25 gearboxes are one size smaller (500
  instead of 560 kW, 315 instead of 355 kW). Whether the wire breaks depends on
  the inertia, which we did not recalculate.
- **Every other exercise** (P-1 to P-5, W-1, W-2, C-3, C-5, SYS-2, SYS-4 to
  SYS-6, EM-1 to EM-8, FC-1, FC-3 to FC-6): the same option is the cheapest.
  Some motors and converters change size, and the numbers students record change
  with them.

## How to answer

All three answered on 2026-12-24; the release can go out.
