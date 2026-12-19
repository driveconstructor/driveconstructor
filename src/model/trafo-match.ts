import type { FConverterTypeAlias } from "./fconverter";
import type { System } from "./system";
import type { Trafo, TypeIIIAlias } from "./trafo";

// the transformer windings each converter needs: one secondary winding per
// supply input (the lines of the two pictures then meet in the schema)
const windings: Record<FConverterTypeAlias, TypeIIIAlias> = {
  "2Q-2L-VSC-6p": "2-winding",
  "2Q-2L-VSC-12p": "3-winding",
  "2Q-3L-NPC-VSC": "3-winding",
  "2Q-ML-SCHB-VSC": "multi-winding",
  "4Q-2L-VSC": "2-winding",
  "4Q-3L-NPC-VSC": "2-winding",
  "4Q-ML-SCHB-VSC": "multi-winding",
};

const reasons: Record<TypeIIIAlias, string> = {
  "2-winding": "has one supply input, so it needs one secondary winding",
  "3-winding":
    "has a 12-pulse rectifier with two supply inputs, so it needs two secondary windings",
  "multi-winding":
    "has a separate supply input for each cell, so it needs many secondary windings",
};

// Explains why the converter and the transformer do not fit each other; null
// when they do, or when there is no transformer. Only a warning: the student
// may still choose the pair.
export function trafoMismatch(system: System): string | null {
  const trafo = system.input.trafo as Trafo | undefined;
  const type = system.input.fconverter.type;
  const needed = windings[type];
  if (trafo == null || needed == null || trafo.typeIII == needed) {
    return null;
  }

  return (
    `The converter and the transformer do not match. A ${type} converter ${reasons[needed]} (${needed} transformer); this transformer is ${trafo.typeIII}.` +
    (trafo.typeIV == "integrated"
      ? " An integrated transformer is always multi-winding."
      : "")
  );
}
