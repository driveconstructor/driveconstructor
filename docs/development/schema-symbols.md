# Schema pictures: five questions about the symbols

The schema pictures were redrawn so that their lines join, but what each symbol
means was left as it was. These five points went to A. Matveev, who answered in
#157 on 18 December 2026:

| Question                                | Answer                                        |
| --------------------------------------- | --------------------------------------------- |
| 1. Converter and transformer mismatch   | **A**: allow it, show a warning. Done in #157 |
| 2. DFIM with the SCHB converter         | **A**: not offered. Done in #157              |
| 3. Converter symbols in the DFIM system | **No**: leave them as they are                |
| 4. The switch at the grid               | **D**: keep the general switch                |
| 5. The cable                            | **No change**                                 |

The questions as they were asked:

## 1. Converter and transformer that do not match

The converter type and the transformer windings are chosen separately, so a
student can pick two that do not fit. The lines then do not meet:

![A matching pair and two pairs that do not match](./schema-symbols/q1-converter-transformer.png)

| Converter                              | Lines | Transformer that fits |
| -------------------------------------- | ----- | --------------------- |
| 2Q-2L-VSC-6p, 4Q-2L-VSC, 4Q-3L-NPC-VSC | 1     | 2-winding             |
| 2Q-2L-VSC-12p, 2Q-3L-NPC-VSC           | 2     | 3-winding             |
| 2Q-ML-SCHB-VSC, 4Q-ML-SCHB-VSC         | 3     | multi-winding         |
| DFIM with any of its three converters  | 1     | 2-winding             |

The user's guide uses this on purpose: it asks the student to "make sure lines
on the icons match each other". But the app says nothing when they do not match;
it still offers a design. Also, choosing an "integrated" transformer always sets
"multi-winding", which fits only the SCHB converters.

**Is the table right, and what should the app do with a pair that does not
match?**

- **A.** Allow it, but show a warning (our suggestion: the student still has to
  think, and learns why it is wrong).
- **B.** Offer only the windings that fit the converter.
- **C.** Leave it as it is.

## 2. DFIM with the SCHB converter

For a DFIM the app offers 4Q-ML-SCHB-VSC, also in the system without a
transformer. In the picture the converter cells are not connected to anything on
the grid side:

![DFIM with the SCHB converter, and the same converter in a motor drive](./schema-symbols/q2-dfim-schb.png)

An SCHB converter needs a separate, insulated supply for each cell, which
normally comes from a multi-winding transformer. Here the rotor circuit has
none. The picture is the same in the system with a transformer, because that
transformer comes after the point where stator and rotor circuits join.

**Should a DFIM be offered with the SCHB converter?**

- **A.** No, remove it for the DFIM (our suggestion).
- **B.** Only in the system with a transformer.
- **C.** Yes, in both. Then how should the cells be connected in the picture?

## 3. Converter symbols in the DFIM system

The same converter type is drawn differently for a DFIM and for other machines:

![DFIM converters next to the 4Q converters of other machines](./schema-symbols/q3-dfim-converter.png)

- DC is a solid line over a dashed line for the DFIM, two solid lines elsewhere.
- The arrow through the AC sign is missing for the DFIM. Elsewhere both sides of
  a 4Q converter have it, and only the machine side of a 2Q converter.

**Should the DFIM converters use the same symbols as the other 4Q converters?**
We suggest yes; the textbook's DFIM figure (Frequency converters, Fig. 4) would
then still show the old DC sign.

## 4. The switch at the grid

The element before the grid is drawn as a general switch, which does not say
what device it is:

![The switch now, and three more specific symbols](./schema-symbols/q4-switch.png)

**Which device is meant?**

- **A.** Circuit breaker (our suggestion: it also protects the drive).
- **B.** Disconnector.
- **C.** Switch-disconnector.
- **D.** Keep the general switch.

## 5. The cable

The cable is drawn as a rectangle. In IEC diagrams a rectangle on a line is a
resistor, and a cable is a plain line:

![The cable now, and two ways to draw it as a line](./schema-symbols/q5-cable.png)

**Should it change?** In the app the rectangle is also the button that opens the
cable's parameters, with the label "Cable" under it, so a student can hardly
take it for a resistor. We suggest keeping it.
