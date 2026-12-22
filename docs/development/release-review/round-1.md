# Release review, round 1: SYS-1 and SYS-3

This round compares the answers to exercises SYS-1 and SYS-3 on the website
today (driveconstructor.com) with the version to be released (staging). The
changes come from fixes you already approved one by one; this shows what they do
together.

## SYS-1. Rated speed vs weight, size & cost

The motors are the same. The converters are larger, because the motor current
now follows the torque below base speed (#128), and a converter may carry 102 %
at 30 °C instead of 105 % (#129). The 1500 rpm motor runs at 1050 rpm, far below
its base speed, so its converter grows the most.

|                   | 1000 rpm today | 1000 rpm new | 1500 rpm today | 1500 rpm new |
| ----------------- | -------------: | -----------: | -------------: | -----------: |
| Motor             |         132 kW |       132 kW |         200 kW |       200 kW |
| Motor weight      |       1,185 kg |     1,185 kg |       1,340 kg |     1,340 kg |
| Motor price       |        €35,439 |      €35,439 |        €36,446 |      €36,446 |
| Converter         |         160 kW |       200 kW |         160 kW |       250 kW |
| Converter weight  |          83 kg |       104 kg |          83 kg |       257 kg |
| Converter price   |         €8,990 |      €10,989 |         €8,990 |      €13,433 |
| Cable             |      3×150 mm² |    3×150 mm² |      3×150 mm² |    3×240 mm² |
| **System price**  |    **€45,449** |  **€47,449** |    **€46,457** |  **€51,366** |
| System efficiency |        94.07 % |      94.00 % |        94.74 % |      94.62 % |

**What changes for the student:** today the two systems differ by €1,007, only
in the motor price. Now the 1500 rpm system costs €3,918 more, because the
larger motor also needs a larger converter and cable. The 1000 rpm motor is
still the lighter and cheaper choice.

Check it yourself:
[1000 rpm and 1500 rpm on staging](https://driveconstructor-staging.github.io/systems/pump-fc/?values=%5B%5B%22pump%22%2C%22flow%22%2C100%5D%2C%5B%22pump%22%2C%22head%22%2C110%5D%2C%5B%22pump%22%2C%22ratedEfficiency%22%2C86%5D%2C%5B%22pump%22%2C%22ratedSpeed%22%2C1050%5D%2C%5B%22emachine%22%2C%22type%22%2C%22SCIM%22%5D%2C%5B%22emachine%22%2C%22cooling%22%2C%22IC411%22%5D%2C%5B%22grid%22%2C%22voltage%22%2C400%5D%5D)
(choose each motor in turn),
[today's website](https://driveconstructor.com/systems/pump-fc/?values=%5B%5B%22pump%22%2C%22flow%22%2C100%5D%2C%5B%22pump%22%2C%22head%22%2C110%5D%2C%5B%22pump%22%2C%22ratedEfficiency%22%2C86%5D%2C%5B%22pump%22%2C%22ratedSpeed%22%2C1050%5D%2C%5B%22emachine%22%2C%22type%22%2C%22SCIM%22%5D%2C%5B%22emachine%22%2C%22cooling%22%2C%22IC411%22%5D%2C%5B%22grid%22%2C%22voltage%22%2C400%5D%5D).

**Question 1.** Is the new SYS-1 answer what you expect students to find?

**Answer: yes** (2026-12-22), taken from A. Matveev's approval of the two rules behind it, #128 and #129.

## SYS-3. THD

THD(u) changes because of the THD(u) fix (#106: the ×100 error, and THD(u) at
the converter terminals) and the smaller transformer (#133: 175 kVA instead of
190 kVA). The limits are those in the exercise: airport 3 %, office 5 %, factory
10 %.

| Converter | Price today | Price new | THD(u) today | THD(u) new | Staging                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| --------- | ----------: | --------: | -----------: | ---------: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 6-pulse   |     €43,451 |   €43,160 |       3.20 % |     7.35 % | [open](https://driveconstructor-staging.github.io/systems/pump-fc-tr/?values=%5B%5B%22pump%22%2C%22flow%22%2C50%5D%2C%5B%22pump%22%2C%22head%22%2C200%5D%2C%5B%22pump%22%2C%22ratedEfficiency%22%2C81%5D%2C%5B%22pump%22%2C%22ratedSpeed%22%2C1450%5D%2C%5B%22grid%22%2C%22voltage%22%2C6000%5D%2C%5B%22grid%22%2C%22shortCircuitPower%22%2C1000%5D%2C%5B%22fconverter%22%2C%22type%22%2C%222Q-2L-VSC-6p%22%5D%5D)                                                        |
| 12-pulse  |     €44,614 |   €44,310 |       1.92 % |     4.41 % | [open](https://driveconstructor-staging.github.io/systems/pump-fc-tr/?values=%5B%5B%22pump%22%2C%22flow%22%2C50%5D%2C%5B%22pump%22%2C%22head%22%2C200%5D%2C%5B%22pump%22%2C%22ratedEfficiency%22%2C81%5D%2C%5B%22pump%22%2C%22ratedSpeed%22%2C1450%5D%2C%5B%22grid%22%2C%22voltage%22%2C6000%5D%2C%5B%22grid%22%2C%22shortCircuitPower%22%2C1000%5D%2C%5B%22fconverter%22%2C%22type%22%2C%222Q-2L-VSC-12p%22%5D%2C%5B%22trafo%22%2C%22typeIII%22%2C%223-winding%22%5D%5D) |
| 4Q        |     €47,416 |   €47,125 |       2.40 % |     1.47 % | [open](https://driveconstructor-staging.github.io/systems/pump-fc-tr/?values=%5B%5B%22pump%22%2C%22flow%22%2C50%5D%2C%5B%22pump%22%2C%22head%22%2C200%5D%2C%5B%22pump%22%2C%22ratedEfficiency%22%2C81%5D%2C%5B%22pump%22%2C%22ratedSpeed%22%2C1450%5D%2C%5B%22grid%22%2C%22voltage%22%2C6000%5D%2C%5B%22grid%22%2C%22shortCircuitPower%22%2C1000%5D%2C%5B%22fconverter%22%2C%22type%22%2C%224Q-2L-VSC%22%5D%5D)                                                           |

The cheapest converter that meets the limit (6-pulse is cheapest, 4Q the most
expensive):

| Area (limit)   | Answer today | Answer new   |
| -------------- | ------------ | ------------ |
| Airport (3 %)  | 12-pulse     | **4Q**       |
| Office (5 %)   | 6-pulse      | **12-pulse** |
| Factory (10 %) | 6-pulse      | 6-pulse      |

Other numbers that change: the transformer is 175 kVA instead of 190 kVA, so
each system is about €300 cheaper, and the footprint is the floor area (#118),
for example 4.97 → 2.54 m² with the 4Q converter.

These are the answers you saw in #106, with slightly higher THD(u) values
because of the smaller transformer.

**Question 2.** Is the new SYS-3 answer what you expect students to find?

**Answer (A. Matveev, 2026-12-22): yes.**

## How to answer

Reply "1 yes, 2 yes" if both are right. If something is wrong, tell us which
line; we will fix it before the release. The next round covers C-1, C-2 and
EM-10.
