# Model improvement plan

Status: proposal, for A. Matveev's approval · Date: 2026-12-12

This plan sets the direction for the model after the open fixes are decided.
Nothing in it starts before you approve it. Each item below has a number; please
answer **yes**, **no** or **later** for each, or change it.

## Principle: correct for any input, or say why not

The most important property of DriveConstructor is that its results can be
trusted. For any input, the tool either gives a correct result or says, with the
reason, that it cannot size the system. It never shows a number it cannot stand
behind, such as a negative efficiency for a long cable.

This follows NASA-STD-7009B, the public standard on the credibility of models:
outside the range where a model is valid, a result is either refused or carries
a warning that names the limit and by how much it is exceeded
([NASA-STD-7009B](https://standards.nasa.gov/sites/default/files/standards/NASA/B/1/NASA-STD-7009B-Final-3-5-2024.pdf)).

## Order of work

1. **Your decisions on the open pull requests come first** (#128–#130,
   #132–#135, #125; #106 later). Several items below depend on them.
2. Then the phases below, in order. Each change is a separate pull request with
   one test, as before; changes to the engineering model or the textbook wait
   for your review.

## Phase 1 — checks on every result (no change to the engineering model)

| #   | Item                                                                                                                                                                                                                                                                         | Status                |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| P1  | Every sized system is checked before its results are shown: efficiencies between 0 and 100 %, prices, weights, volume and footprint above 0. A system that fails shows the reason instead of results.                                                                        | #135, for your review |
| P2  | For each component, show **required / selected / margin** (e.g. torque required 1141 Nm, motor 1271 Nm, margin 11 %), as commercial sizing tools do (ABB DriveSize). A negative margin is never shown as a result. The "required" values follow your decisions on #128–#130. | proposed              |
| P3  | Clear refusals, with the reason, at other hard limits: zero or negative loads, no voltage path from the grid to the motor, inputs that contradict each other.                                                                                                                | proposed              |
| P4  | Automatic tests of rules that must always hold, over many generated inputs: more load never gives a smaller motor, converter or price; a longer cable never gives a higher efficiency; the tool never fails without a reason.                                                | proposed              |

## Phase 2 — reference cases

| #   | Item                                                                                                                                                                                                                                                                                                                                                                                         | Status   |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| P5  | A set of reference cases the model must reproduce, each with its source: your textbook exercises; the worked examples in ABB Technical Guide No. 7 "Dimensioning of a drive system"; the pump life-cycle-cost example of Hydraulic Institute, Europump and the US DOE; the loss limits of EU Regulation 548/2014 for transformers. **You choose which cases count and the expected values.** | proposed |
| P6  | For each fitted formula (power factor, prices, weights, volumes, converter efficiency): the range of data it was fitted to. Outside it, the result carries a warning.                                                                                                                                                                                                                        | proposed |

## Phase 3 — model data from standards (each one your decision)

| #   | Item                                                                                                                                                                  | Source                                                   |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| P7  | Cable: efficiency based on the delivered power (always between 0 and 100 %), resistance at operating temperature (1.25 × ρ20), and a voltage-drop limit.              | IEC 60364-5-52 Annex G                                   |
| P8  | Motor working current at part load with a constant magnetising current, and power factor at part load from tables instead of the current fit.                         | IEC 61800-9-2:2017 Tables 1–2; ABB Technical Guide No. 7 |
| P9  | Transformer losses from the EU limits (no-load and load losses per kVA) instead of "0.98 + small term"; voltage classes read as insulation classes.                   | EU 548/2014 (amended 2019/1783); IEC 60076               |
| P10 | Converter derating for ambient temperature and altitude as documented by manufacturers (about 1 %/°C above 40 °C, 1 % per 100 m above 1000 m); no result above 50 °C. | ABB ACS880 hardware manuals                              |
| P11 | Medium-voltage converters without a separate transformer (direct-to-line, or with an integrated transformer), if you choose this on #132.                             | ABB ACS2000, ACS580MV; Siemens Perfect Harmony GH180     |
| P12 | Winch: the drum layer at which the rated pull applies as an explicit input (industry rates pull on the first layer).                                                  | FEM 1.001 / ISO 4301 practice                            |
| P13 | Motor losses at part load and speed, low-speed loadability of self-ventilated motors, altitude derating as allowed temperature rise.                                  | IEC 61800-9-2:2017 Annex D; IEC 60034-1                  |

## Phase 4 — for industrial use

| #   | Item                                                                                                                      |
| --- | ------------------------------------------------------------------------------------------------------------------------- |
| P14 | Light and heavy overload duty for converters (110 % / 150 % for 60 s in 300 s) and load cycles with an RMS thermal check. |
| P15 | Pump load on a system curve (static head plus friction) with a yearly profile; energy per year and life-cycle cost.       |
| P16 | Harmonics checked at the converter busbar and at the grid connection against IEEE 519 and IEC 61000-2-4.                  |
| P17 | A downloadable report of a design.                                                                                        |

## What cannot be done yet

- No open price data exists for motors, converters, cables or transformers.
  Prices stay fitted estimates and will be labelled as such.
- Several standards are paywalled. Values taken from older public editions (IEC
  61800-9-2:2017, IEC 60034-1:2010) will be labelled with the edition.

## Your answer

Please reply in this pull request, for example: "P1–P6 yes; P7 yes with 5 %
voltage drop; P8 later; …". Merging this pull request means the plan is approved
as edited.
