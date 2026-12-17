import { CableComponent, CableComponentModel } from "./cable-component";
import {
  EMachineComponent,
  EMachineComponentModel,
} from "./emachine-component";
import {
  FConverterComponent,
  FConverterComponentModel,
} from "./fconverter-component";
import { GearboxComponent, GearboxComponentModel } from "./gearbox-component";
import { TrafoComponent, TrafoComponentModel } from "./trafo-component";
import { formatNumber } from "./utils";

export type ComponentParam<T = any> = {
  label: React.ReactNode;
  advanced?: boolean;
  precision?: number;
  hidden?: boolean;
  render?: (value: T) => React.ReactNode;
};

export function renderComponentParam(model: ComponentParam, value: any) {
  return model.render
    ? model.render(value)
    : typeof value == "number"
      ? formatNumber(value, model.precision)
      : value;
}

export type ComponentModel<T = any> = {
  kind: string;
  title: React.ReactNode;
  params: { [P in keyof T]: ComponentParam<T[P]> };
  // the values a candidate card shows first, in bold: what a student compares
  keyParams?: (keyof T)[];
  customize?: (model: ComponentModel<T>, component: T) => ComponentModel<T>;
};

export function getComponentModel(kind: string): ComponentModel {
  const result = [
    GearboxComponentModel,
    EMachineComponentModel,
    CableComponentModel,
    FConverterComponentModel,
    TrafoComponentModel,
  ].find((m) => m.kind == kind);
  if (!result) {
    throw new Error("Component is not found: " + kind);
  }

  return result;
}

export type ComponentsType = {
  emachine?: EMachineComponent;
  cable?: CableComponent;
  fconverter?: FConverterComponent;
  gearbox?: GearboxComponent;
  trafo?: TrafoComponent;
};

export type CandidatesType = {
  [P in keyof ComponentsType]: NonNullable<ComponentsType[P]>[];
};

export function customizeModel(
  model: ComponentModel,
  value: any,
): ComponentModel {
  return model.customize ? model.customize(model, value) : model;
}
