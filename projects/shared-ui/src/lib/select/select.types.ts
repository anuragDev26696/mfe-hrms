import { Option } from './option/option';

export type SelectPanelWidth = 'trigger' | 'form-field';
export type SelectValue = unknown;

export type SelectCompareWith = (
  first: SelectValue,
  second: SelectValue,
) => boolean;

export type SelectDisplayWith = (value: SelectValue) => string;

export interface SelectOptionData {
  value: SelectValue;
  label: string;
  disabled: boolean;
}

export interface OptionParent {
  readonly multiple: boolean;

  registerOption(option: Option): void;
  unregisterOption(option: Option): void;

  selectOption(option: Option): void;

  isOptionSelected(value: SelectValue): boolean;
  isOptionActive(option: Option): boolean;
  isOptionVisible(option: Option): boolean;

  optionChanged(option: Option, previousValue: SelectValue): void;
  optionLabelChanged(option: Option): void;
}

export interface OptionGroupConfig {
  readonly disabled: boolean;
}

export interface SelectValueContext<
  TOption = Option | Option[],
  TValue = SelectValue,
> {
  $implicit: TOption;
  value: TValue;
}