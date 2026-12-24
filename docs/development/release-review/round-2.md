# Release review, round 2: C-1, C-2 and EM-10

Round 1 (SYS-1 and SYS-3) is done. This round compares the answers to C-1, C-2
and EM-10 on the website today (driveconstructor.com) with the version to be
released (staging). The changes come from rules you already approved one by one:
duty and derating for conveyors (#126), the textbook's derating values (#150),
the motor current below base speed (#128) and the converter current at 30 °C
(#129). This shows what they do together.

In every case below, each component is the cheapest that fits, unless the
exercise asks for something else.

## C-1. Design for constrained space

Water-cooled motor and converter, IP54/55, direct drive, 10 kNm, 200–250 rpm.

|                               | Today              | New                    |
| ----------------------------- | ------------------ | ---------------------- |
| (A) Lowest cost: motor        | PM 450 kW, 400 rpm | **PM 400 kW, 400 rpm** |
| (A) Converter                 | 355 kW             | **500 kW**             |
| (A) System price              | €154,838           | €155,781               |
| (B) Highest efficiency: motor | PM 315 kW, 300 rpm | PM 315 kW, 300 rpm     |
| (B) Converter                 | 355 kW             | **400 kW**             |
| (B) System efficiency         | 95.32 %            | 95.20 %                |

The converters are larger, because the motor current now follows the torque
below base speed (#128): all three motors run well below their rated speed. The
lowest-cost motor is smaller (400 kW instead of 450 kW) because of the
textbook's derating for a water-cooled motor at 30 °C coolant (#150). The
highest-efficiency design keeps its motor.

The three designs are now close in price: €155,781 (400 rpm), €159,038 (300 rpm)
and €173,020 (500 rpm).

For the narrow passage: the motors' axial lengths are 2.17 m (400 rpm), 2.30 m
(300 rpm) and 2.37 m (500 rpm). Today they are 1.88 m, 2.30 m and 2.06 m.

[Staging](https://driveconstructor-staging.github.io/systems/conveyor-fc/?values=%5B%5B%22conveyor%22%2C%22ratedTorque%22%2C10%5D%2C%5B%22conveyor%22%2C%22maximumSpeed%22%2C250%5D%2C%5B%22conveyor%22%2C%22minimalSpeed%22%2C200%5D%2C%5B%22conveyor%22%2C%22overloadAmplitude%22%2C0%5D%2C%5B%22conveyor%22%2C%22duty%22%2C100%5D%2C%5B%22grid%22%2C%22voltage%22%2C400%5D%2C%5B%22cable%22%2C%22length%22%2C30%5D%2C%5B%22emachine%22%2C%22cooling%22%2C%22IC71W%22%5D%2C%5B%22emachine%22%2C%22protection%22%2C%22IP54/55%22%5D%2C%5B%22fconverter%22%2C%22cooling%22%2C%22water%22%5D%2C%5B%22fconverter%22%2C%22protection%22%2C%22IP54/55%22%5D%5D),
[today's website](https://driveconstructor.com/systems/conveyor-fc/?values=%5B%5B%22conveyor%22%2C%22ratedTorque%22%2C10%5D%2C%5B%22conveyor%22%2C%22maximumSpeed%22%2C250%5D%2C%5B%22conveyor%22%2C%22minimalSpeed%22%2C200%5D%2C%5B%22conveyor%22%2C%22overloadAmplitude%22%2C0%5D%2C%5B%22conveyor%22%2C%22duty%22%2C100%5D%2C%5B%22grid%22%2C%22voltage%22%2C400%5D%2C%5B%22cable%22%2C%22length%22%2C30%5D%2C%5B%22emachine%22%2C%22cooling%22%2C%22IC71W%22%5D%2C%5B%22emachine%22%2C%22protection%22%2C%22IP54/55%22%5D%2C%5B%22fconverter%22%2C%22cooling%22%2C%22water%22%5D%2C%5B%22fconverter%22%2C%22protection%22%2C%22IP54/55%22%5D%5D).

**Question 1.** Is the new C-1 answer what you expect students to find?

**Answer (A. Matveev, 2026-12-24): yes.**

## C-2. Design for applications with different duties

50 kNm, 75–150 rpm, helical gearbox 1:5. The table of the exercise:

| Duty  | Motor today | Motor new     | Converter today | Converter new | Total today | Total new |
| ----- | ----------- | ------------- | --------------: | ------------: | ----------: | --------: |
| 100 % | IM 800 kW   | IM 800 kW     |         1120 kW |   **1250 kW** |    €210,092 |  €216,549 |
| 70 %  | IM 800 kW   | **IM 560 kW** |         1120 kW |   **1250 kW** |    €210,092 |  €189,654 |
| 50 %  | IM 800 kW   | **IM 400 kW** |         1120 kW |   **1250 kW** |    €210,092 |  €168,205 |

Motor price new: 100 % €99,755, 70 % €77,190, 50 % €60,606. Converter price new:
€68,618 in all three cases.

Today the duty changes nothing, so students find three identical designs. Now a
lower duty gives a smaller motor, as you approved in #126. The converter stays
the same for all three, sized for the load while the conveyor runs, as you
decided in #126. At 100 % it is one size larger than in #126 (1250 kW instead of
1120 kW), because a converter at 30 °C may now carry 102 % instead of 105 %
(#129).

Staging:
[100 %](https://driveconstructor-staging.github.io/systems/conveyor-gb-fc/?values=%5B%5B%22conveyor%22%2C%22ratedTorque%22%2C50%5D%2C%5B%22conveyor%22%2C%22maximumSpeed%22%2C150%5D%2C%5B%22conveyor%22%2C%22minimalSpeed%22%2C75%5D%2C%5B%22conveyor%22%2C%22overloadAmplitude%22%2C0%5D%2C%5B%22conveyor%22%2C%22duty%22%2C100%5D%2C%5B%22gearbox%22%2C%22stage1Ratio%22%2C5%5D%2C%5B%22grid%22%2C%22voltage%22%2C400%5D%2C%5B%22cable%22%2C%22length%22%2C40%5D%5D),
[70 %](https://driveconstructor-staging.github.io/systems/conveyor-gb-fc/?values=%5B%5B%22conveyor%22%2C%22ratedTorque%22%2C50%5D%2C%5B%22conveyor%22%2C%22maximumSpeed%22%2C150%5D%2C%5B%22conveyor%22%2C%22minimalSpeed%22%2C75%5D%2C%5B%22conveyor%22%2C%22overloadAmplitude%22%2C0%5D%2C%5B%22conveyor%22%2C%22duty%22%2C70%5D%2C%5B%22gearbox%22%2C%22stage1Ratio%22%2C5%5D%2C%5B%22grid%22%2C%22voltage%22%2C400%5D%2C%5B%22cable%22%2C%22length%22%2C40%5D%5D),
[50 %](https://driveconstructor-staging.github.io/systems/conveyor-gb-fc/?values=%5B%5B%22conveyor%22%2C%22ratedTorque%22%2C50%5D%2C%5B%22conveyor%22%2C%22maximumSpeed%22%2C150%5D%2C%5B%22conveyor%22%2C%22minimalSpeed%22%2C75%5D%2C%5B%22conveyor%22%2C%22overloadAmplitude%22%2C0%5D%2C%5B%22conveyor%22%2C%22duty%22%2C50%5D%2C%5B%22gearbox%22%2C%22stage1Ratio%22%2C5%5D%2C%5B%22grid%22%2C%22voltage%22%2C400%5D%2C%5B%22cable%22%2C%22length%22%2C40%5D%5D).

**Question 2.** Is the new C-2 answer what you expect students to find?

**Answer (A. Matveev, 2026-12-24): yes.**

## EM-10. Thermal capacity & insulation class

9 kNm, 200–230 rpm, 690 V grid, direct drive.

| Duty  | Motor today        | Motor new              | Converter today | Converter new |
| ----- | ------------------ | ---------------------- | --------------: | ------------: |
| 100 % | PM 400 kW, 400 rpm | **PM 355 kW, 400 rpm** |          315 kW |    **500 kW** |
| 80 %  | PM 400 kW, 400 rpm | **PM 315 kW, 400 rpm** |          315 kW |    **500 kW** |

Today both conveyors get the same motor, so the question "explain the difference
in chosen electric machines" has no answer. Now the 80 % conveyor gets a smaller
motor (315 kW instead of 355 kW); it is the motor you approved in #126. The
motor for full duty is one size smaller than today (355 kW instead of 400 kW)
because of the textbook's derating at 30 °C (#150). The converters are larger
because the current follows the torque below base speed (#128).

Staging:
[100 %](https://driveconstructor-staging.github.io/systems/conveyor-fc/?values=%5B%5B%22conveyor%22%2C%22ratedTorque%22%2C9%5D%2C%5B%22conveyor%22%2C%22maximumSpeed%22%2C230%5D%2C%5B%22conveyor%22%2C%22minimalSpeed%22%2C200%5D%2C%5B%22conveyor%22%2C%22duty%22%2C100%5D%2C%5B%22grid%22%2C%22voltage%22%2C690%5D%5D),
[80 %](https://driveconstructor-staging.github.io/systems/conveyor-fc/?values=%5B%5B%22conveyor%22%2C%22ratedTorque%22%2C9%5D%2C%5B%22conveyor%22%2C%22maximumSpeed%22%2C230%5D%2C%5B%22conveyor%22%2C%22minimalSpeed%22%2C200%5D%2C%5B%22conveyor%22%2C%22duty%22%2C80%5D%2C%5B%22grid%22%2C%22voltage%22%2C690%5D%5D).

**Question 3.** Is the new EM-10 answer what you expect students to find?

**Answer (A. Matveev, 2026-12-24): yes.** Students keep the default overload of
20 %; the numbers above use it.

## Also answered on 2026-12-24

- **FC-2, pump 4 (5 MW):** with the converter rule of #129 (102 % at 30 °C), no
  converter in the list is large enough for an induction motor; only a PM motor
  works. A. Matveev: "It is OK for the exercise."
- **A low duty still gives a motor (#173):** A. Matveev: "At any duty there
  should be selected some motor. The closest suitable motor shouldn't be
  rejected because it is 'too large'."

## How to answer

Reply "1 yes, 2 yes, 3 yes" if all are right. If something is wrong, tell us
which line; we will fix it before the release. The next round covers the other
exercises, where only efficiency and footprint numbers shift.
