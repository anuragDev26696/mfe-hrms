import { AfterContentInit, booleanAttribute, ChangeDetectionStrategy, ChangeDetectorRef, Component, ContentChild, ContentChildren, DestroyRef, ElementRef, EventEmitter, forwardRef, HostListener, inject, Input, OnChanges, OnDestroy, OnInit, Output, QueryList, SimpleChanges, ViewChild } from '@angular/core';
import { CdkConnectedOverlay, CdkOverlayOrigin, ConnectedPosition } from '@angular/cdk/overlay';
import { ControlValueAccessor, FormsModule, NgControl, Validators } from '@angular/forms';
import { NgTemplateOutlet } from '@angular/common';
import { map, merge, Subject, switchMap, timer } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FORM_FIELD_CONTROL, FormFieldControl } from '../form-field';
import { OptionParent, SelectCompareWith, SelectDisplayWith, SelectValue } from './select.types';

import { Option } from './option/option';
import { OptionGroup } from './option-group/option-group';
import { SelectPanel } from './select-panel/select-panel';
import { SelectValueDirective } from './select-value.directive';
import type { SelectPanelWidth } from './select.types';

@Component({
  imports: [FormsModule, CdkOverlayOrigin, CdkConnectedOverlay, SelectPanel, NgTemplateOutlet ],
  selector: 'lib-select',
  styleUrl: './select.css',
  templateUrl: './select.html',
  host: {class: 'w-full min-w-0'},
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: FORM_FIELD_CONTROL,
      useExisting: forwardRef(() => Select),
    },
  ],
})
export class Select implements ControlValueAccessor, FormFieldControl<SelectValue>, OptionParent, AfterContentInit, OnInit, OnChanges, OnDestroy {
  private static nextId = 0;

  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = inject(ElementRef<HTMLElement>);

  private readonly ngControl = inject(NgControl, {optional: true, self: true});

  @ViewChild('trigger') trigger?: ElementRef<HTMLButtonElement>;
  @ViewChild(SelectPanel) private panel?: SelectPanel;

  @ContentChildren(Option, { descendants: true }) options!: QueryList<Option>;
  @ContentChildren(OptionGroup, { descendants: true }) optionGroups!: QueryList<OptionGroup>;
  @ContentChild(SelectValueDirective) selectValueTemplate?: SelectValueDirective;

  private readonly searchSubject = new Subject<string>();
  private readonly _stateChanges = new Subject<void>();

  readonly stateChanges = this._stateChanges.asObservable();

  private _required = false;
  private _inputDisabled = false;
  private _formDisabled = false;

  private typeaheadBuffer = '';
  private typeaheadTimeout?: ReturnType<typeof setTimeout>;
  private nextOptionId = 0;
  private filteredOptions: Option[] = [];
  private readonly optionLabelCache: Array<{
    value: SelectValue;
    label: string;
  }> = [];

  @Input() id = `app-select-${++Select.nextId}`;
  @Input() placeholder = 'Select';
  @Input() searchPlaceholder = 'Search...';
  @Input() emptyText = 'No options found.';
  @Input() multiple = false;
  @Input() searchable = false;
  @Input() isLocalSearch = true;
  @Input() debounceTime = 300;
  @Input() maxHeight = 300;
  @Input() multipleLimit: number | null = null;
  @Input() compareWith: SelectCompareWith = (a, b) => a === b;
  @Input() displayWith: SelectDisplayWith = value => value == null ? '' : String(value);
  @Input({ transform: booleanAttribute })clearable = false;
  @Input() panelWidth: SelectPanelWidth = 'form-field';

  @Input({ transform: booleanAttribute })
  set required(value: boolean) {
    this._required = value;
    this.emitStateChanges();
  }

  get required(): boolean {
    return (this._required || !!this.ngControl?.control?.hasValidator(Validators.required));
  }

  @Input({ transform: booleanAttribute })
  set disabled(value: boolean) {
    this._inputDisabled = value;
    if (this.disabled) {
      this.close();
    }
    this.emitStateChanges();
  }

  get disabled(): boolean {
    return this._inputDisabled || this._formDisabled;
  }

  @Input({ transform: booleanAttribute }) readonly = false;
  @Input({ transform: booleanAttribute }) loading = false;

  @Output() selectionChange = new EventEmitter<SelectValue>();
  @Output() searchChange = new EventEmitter<string>();
  @Output() openedChange = new EventEmitter<boolean>();


  focused = false;
  opened = false;
  touched = false;
  searchTerm = '';
  activeIndex = -1;

  private onChange: (value: SelectValue) => void = () => {};
  private onTouched: () => void = () => {};

  private _value: SelectValue = null;
  private focusTimer?: ReturnType<typeof setTimeout>;
  readonly positions: ConnectedPosition[] = [
    {
      originX: 'start',
      originY: 'bottom',
      overlayX: 'start',
      overlayY: 'top',
      offsetY: 4,
    },
    {
      originX: 'start',
      originY: 'top',
      overlayX: 'start',
      overlayY: 'bottom',
      offsetY: -4,
    },
  ];


  @Input()
  set value(value: SelectValue) {
    this._value = this.multiple ? (Array.isArray(value) ? value : []) : value;
    this.syncOptionLabelCache();
    this.refreshOptions();
    this.emitStateChanges();
  }

  get value(): SelectValue {
    return this._value;
  }

  constructor() {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
    }
  }

  ngOnInit(): void {
    this.searchSubject.pipe(
      switchMap(value => timer(Math.max(0, this.debounceTime)).pipe(map(() => value))),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(value => {
      this.searchChange.emit(value);
    });
    this.ngControl?.control?.events?.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.emitStateChanges());
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['compareWith']) {
      this.validateDuplicateOptions();
      this.syncOptionLabelCache();
    }
    this.refreshOptions();
    this.emitStateChanges();
  }

  ngAfterContentInit(): void {
    this.syncOptions();
    this.options.changes.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.syncOptions());
  }

  // ---------------------------------------------------------------------------
  // Form field state
  // ---------------------------------------------------------------------------

  get empty(): boolean {
    return this.multiple ? !Array.isArray(this.value) || this.value.length === 0 : this._value === null || this._value === undefined;
  }

  get errorState(): boolean {
    const control = this.ngControl?.control;
    return !!(control?.invalid && (control.touched || control.dirty));
  }

  get selectedValues(): SelectValue[] {
    if (this.multiple) {
      return Array.isArray(this.value) ? this.value : [];
    }
    return this.empty ? [] : [this.value];
  }

  get selectedOption(): Option | null {
    if (this.empty || !this.options) return null;
    return (this.options.find(option => this.compareWith(option.value, this.value)) ?? null);
  }

  get selectedOptions(): Option[] {
    if (!this.options || this.empty) return [];
    return this.selectedValues.map(value =>this.options.find(option => this.compareWith(option.value, value))).filter((option): option is Option => !!option);
  }

  get displayValue(): string {
    if (this.empty) return '';
    return this.selectedValues.map(value => this.getOptionLabel(value)).join(', ');
  }

  get visibleOptions(): Option[] {
    return this.filteredOptions;
  }

  // ---------------------------------------------------------------------------
  // ControlValueAccessor
  // ---------------------------------------------------------------------------

  writeValue(value: SelectValue): void {
    this._value = this.multiple ? Array.isArray(value) ? value : [] : value;
    this.syncOptionLabelCache();
    this.refreshOptions();
    this.emitStateChanges();
  }

  registerOnChange(fn: (value: SelectValue) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this._formDisabled = disabled;
    if (this.disabled) {
      this.close();
    }
    this.emitStateChanges();
  }

  // ---------------------------------------------------------------------------
  // Option registration
  // ---------------------------------------------------------------------------

  private syncOptions(): void {
    this.options?.forEach(option => option.setParent(this));
    this.refreshOptions();
    this.emitStateChanges();
  }

  registerOption(option: Option): void {
    if (!option.id) {
      option.id = `${this.id}-option-${++this.nextOptionId}`;
    }
    const duplicate = this.options?.find(item => item !== option && this.compareWith(item.value, option.value));
    if (duplicate) {
      console.warn(`Duplicate option value detected in ${this.id}.`, option.value);
    }
    if (this.isOptionSelected(option.value)) {
      this.setCachedLabel(option.value, option.label);
    }
    this.refreshOptions();
    this.emitStateChanges();
  }

  unregisterOption(option: Option): void {
    const isSelected = this.isOptionSelected(option.value);
    if (isSelected) {
      this.setCachedLabel(option.value, option.label);
    } else {
      this.removeCachedLabel(option.value);
    }
    this.refreshOptions();
    this.emitStateChanges();
  }

  optionChanged(option: Option, previousValue: SelectValue): void {
    const previousIsSelected = this.isOptionSelected(previousValue);
    if (previousIsSelected) {
      this.setCachedLabel(previousValue, option.label);
    } else {
      this.removeCachedLabel(previousValue);
    }

    const duplicate = this.options?.find(item => item !== option && this.compareWith(item.value, option.value));
    if (duplicate) {
      console.warn(`Duplicate option value detected in ${this.id}.`, option.value);
    }
    if (this.isOptionSelected(option.value)) {
      this.setCachedLabel(option.value, option.label);
    }
    this.refreshOptions();
    this.emitStateChanges();
  }

  optionLabelChanged(option: Option): void {
    if (this.isOptionSelected(option.value)) {
      this.setCachedLabel(option.value, option.label);
    }
    this.refreshOptions();
    this.emitStateChanges();
  }

  // ---------------------------------------------------------------------------
  // Option state
  // ---------------------------------------------------------------------------

  isOptionSelected(value: SelectValue): boolean {
    return this.selectedValues.some(selected => this.compareWith(selected, value));
  }

  isOptionActive(option: Option): boolean {
    return this.visibleOptions[this.activeIndex] === option;
  }

  isOptionVisible(option: Option): boolean {
    return this.visibleOptions.includes(option);
  }

  // ---------------------------------------------------------------------------
  // Selected label cache
  // ---------------------------------------------------------------------------

  private setCachedLabel(value: SelectValue, label: string): void {
    const cached = this.optionLabelCache.find(item => Object.is(item.value, value));
    if (cached) {
      cached.label = label;
    } else {
      this.optionLabelCache.push({ value, label });
    }
  }

  private removeCachedLabel(value: SelectValue): void {
    const index = this.optionLabelCache.findIndex(item => Object.is(item.value, value));
    if (index !== -1) {
      this.optionLabelCache.splice(index, 1);
    }
  }

  private cleanupOptionLabelCache(): void {
    const selectedCache = this.optionLabelCache.filter(cached => this.selectedValues.some(value => this.compareWith(value, cached.value)));
    this.optionLabelCache.splice(
      0,
      this.optionLabelCache.length,
      ...selectedCache,
    );
  }

  private syncOptionLabelCache(): void {
    for (const value of this.selectedValues) {
      const option = this.options?.find(item => this.compareWith(item.value, value));
      if (option) {
        this.setCachedLabel(value, option.label);
      }
    }
    this.cleanupOptionLabelCache();
  }

  private getOptionLabel(value: SelectValue): string {
    const option = this.options?.find(item => this.compareWith(item.value, value));
    if (option) {
      return option.label || this.displayWith(value);
    }
    const cached = this.optionLabelCache.find(item => Object.is(item.value, value));
    return cached?.label ? cached.label : this.displayWith(value);
  }

  private validateDuplicateOptions(): void {
    if (!this.options) return;
    const registeredOptions: Option[] = [];
    this.options.forEach(option => {
      const duplicate = registeredOptions.some(item => this.compareWith(item.value, option.value));
      if (duplicate) {
        console.warn(`Duplicate option value detected in ${this.id}.`, option.value);
      } else {
        registeredOptions.push(option);
      }
    });
  }

  
  // ---------------------------------------------------------------------------
  // Selection
  // ---------------------------------------------------------------------------

  selectOption(option: Option): void {
    if (option.disabled || this.disabled || this.readonly) return;

    if (!this.multiple) {
      this.updateValue(option.value);
      this.close(true);
      return;
    }
    const selected = [...this.selectedValues];
    const index = selected.findIndex(value => this.compareWith(value, option.value));
    if (index !== -1) {
      selected.splice(index, 1);
    } else {
      if (this.multipleLimit !== null && selected.length >= this.multipleLimit) {
        return;
      }
      selected.push(option.value);
    }
    this.updateValue(selected);
  }

  private updateValue(value: SelectValue): void {
    this._value = this.multiple? Array.isArray(value) ? value : [] : value;
    this.syncOptionLabelCache();
    this.onChange(this.value);
    this.selectionChange.emit(this.value);
    this.refreshOptions();
    this.emitStateChanges();
  }

  selectAllOptions(): void {
    if (!this.multiple || this.disabled || this.readonly) return;
    const selected = [...this.selectedValues];
    for (const option of this.visibleOptions) {
      if (option.disabled) continue;
      const alreadySelected = selected.some(value => this.compareWith(value, option.value));
      if (alreadySelected) continue;
      if (this.multipleLimit !== null && selected.length >= this.multipleLimit) {
        break;
      }
      selected.push(option.value);
    }
    this.updateValue(selected);
  }

  clearSelection(event: MouseEvent): void {
    event.stopPropagation();
    if (this.disabled || this.readonly) return;
    this.updateValue(this.multiple ? [] : null);
  }

  clearAllOptions(): void {
    if (!this.multiple || this.disabled || this.readonly) return;
    if (this.empty) return;
    this.updateValue([]);
  }

  // ---------------------------------------------------------------------------
  // Search and filtering
  // ---------------------------------------------------------------------------

  onSearchChange(value: string): void {
    this.searchTerm = value;
    if (this.isLocalSearch) {
      this.refreshOptions();
    } else {
      this.filteredOptions = this.options?.toArray() ?? [];
      this.filteredOptions.forEach(option => option.refresh());
      this.optionGroups?.forEach(group => group.refreshVisibility());
    }
    this.searchSubject.next(value);
    this.activeIndex = this.findFirstEnabledOption();
    this.emitStateChanges();
  }

  private refreshOptions(): void {
    if (!this.options) {
      this.filteredOptions = [];
      this.optionGroups?.forEach(group => group.setVisibleOptions(0));
      this.emitStateChanges();
      return;
    }

    const options = this.options.toArray();
    if (!this.isLocalSearch || !this.searchTerm.trim()) {
      this.filteredOptions = options;
    } else {
      const keyword = this.searchTerm.trim().toLowerCase();
      this.filteredOptions = options.filter(option => option.label.toLowerCase().includes(keyword));
    }
    this.filteredOptions.forEach(option => option.refresh());
    this.optionGroups?.forEach(group => group.refreshVisibility());
    this.emitStateChanges();
  }

  get overlayOrigin(): ElementRef<HTMLElement> {
    if (this.panelWidth === 'trigger') {
      return this.host;
    }
    const fieldInfix = this.host.nativeElement.closest('.field-infix');
    const formFieldContainer = fieldInfix?.parentElement;
    return formFieldContainer ? new ElementRef<HTMLElement>(formFieldContainer) : this.host;
  }

  get overlayWidth(): number {
    return this.overlayOrigin.nativeElement.getBoundingClientRect().width;
  }

  open(): void {
    if (this.disabled || this.readonly || this.opened) return;

    this.opened = true;
    this.focused = true;
    this.activeIndex = this.findFirstEnabledOption();

    this.openedChange.emit(true);
    this.refreshOptions();
    this.emitStateChanges();
    this.clearFocusTimer();
    if (this.searchable) {
      this.focusTimer = setTimeout(() => {
        this.focusTimer = undefined;
        if (this.opened) {
          this.panel?.focusSearch();
        }
      });
    }
  }

  close(restoreFocus = false): void {
    if (!this.opened) return;

    this.opened = false;
    this.focused = false;
    this.activeIndex = -1;
    this.searchTerm = '';

    this.clearFocusTimer();
    this.searchSubject.next('');
    this.openedChange.emit(false);
    this.markTouched();
    this.emitStateChanges();

    if (restoreFocus) {
      this.focusTimer = setTimeout(() => {
        this.focusTimer = undefined;
        if (!this.disabled && !this.readonly) {
          this.trigger?.nativeElement.focus();
        }
      });
    }
  }

  private clearFocusTimer(): void {
    if (this.focusTimer !== undefined) {
      clearTimeout(this.focusTimer);
      this.focusTimer = undefined;
    }
  }

  focus(): void {
    if (!this.disabled && !this.readonly) {
      this.trigger?.nativeElement.focus();
    }
  }

  toggle(): void {
    this.opened ? this.close() : this.open();
  }

  onOverlayOutsideClick(): void {
    this.close();
  }

  // ---------------------------------------------------------------------------
  // Keyboard navigation
  // ---------------------------------------------------------------------------

  onKeydown(event: KeyboardEvent): void {
    if (this.disabled || this.readonly) return;
    const isSearchInput = event.target instanceof HTMLInputElement;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!this.opened) {
          this.open();
        } else {
          this.moveActiveOption(1);
        }
        break;

      case 'ArrowUp':
        event.preventDefault();
        if (!this.opened) {
          this.open();
        } else {
          this.moveActiveOption(-1);
        }
        break;

      case 'Enter':
        event.preventDefault();
        if (!this.opened) {
          this.open();
        } else {
          this.selectActiveOption();
        }
        break;

      case ' ':
        if (isSearchInput) return;
        event.preventDefault();
        if (!this.opened) {
          this.open();
        } else {
          this.selectActiveOption();
        }
        break;

      case 'Escape':
        if (this.opened) {
          event.preventDefault();
          event.stopPropagation();
          this.close(true);
        }
        break;

      case 'Home':
        if (isSearchInput) return;
        if (this.opened) {
          event.preventDefault();
          this.activeIndex = this.findFirstEnabledOption();
          this.scrollActiveOption();
        }
        break;

      case 'End':
        if (isSearchInput) return;
        if (this.opened) {
          event.preventDefault();
          this.activeIndex = this.findLastEnabledOption();
          this.scrollActiveOption();
        }
        break;

      case 'Tab':
        this.close(false);
        break;

      default:
        if (isSearchInput || event.key.length !== 1 || event.ctrlKey || event.altKey || event.metaKey) {
          return;
        }
        this.handleTypeahead(event.key);
    }
  }

  private handleTypeahead(character: string): void {
    const normalizedCharacter = character.toLowerCase();
    const isRepeatedCharacter = this.typeaheadBuffer.length > 0 && [...this.typeaheadBuffer].every(char => char === normalizedCharacter);
    this.typeaheadBuffer = isRepeatedCharacter ? normalizedCharacter : this.typeaheadBuffer + normalizedCharacter;
    if (this.typeaheadTimeout) {
      clearTimeout(this.typeaheadTimeout);
    }

    this.typeaheadTimeout = setTimeout(() => {
      this.typeaheadBuffer = '';
      this.typeaheadTimeout = undefined;
    }, 500);

    const options = this.visibleOptions;
    if (!options.length) return;

    const startIndex = this.activeIndex >= 0 ? this.activeIndex + 1 : 0;
    const orderedOptions = [
      ...options.slice(startIndex),
      ...options.slice(0, startIndex),
    ];
    const matchingOption = orderedOptions.find(option => !option.disabled && option.label.toLowerCase().startsWith(this.typeaheadBuffer));
    if (!matchingOption) return;
    if (!this.opened) {
      this.open();
    }
    this.activeIndex = options.indexOf(matchingOption);
    this.scrollActiveOption();
  }

  private findFirstEnabledOption(): number {
    return this.visibleOptions.findIndex(option => !option.disabled);
  }

  private findLastEnabledOption(): number {
    for (let index = this.visibleOptions.length - 1; index >= 0; index--) {
      if (!this.visibleOptions[index].disabled) {
        return index;
      }
    }
    return -1;
  }

  private moveActiveOption(direction: number): void {
    const options = this.visibleOptions;
    if (!options.length) {
      this.activeIndex = -1;
      return;
    }

    let index = this.activeIndex < 0 ? direction > 0 ? -1 : 0 : this.activeIndex;
    for (let count = 0; count < options.length; count++) {
      index = (index + direction + options.length) % options.length;
      if (!options[index].disabled) {
        this.activeIndex = index;
        this.scrollActiveOption();
        return;
      }
    }
    this.activeIndex = -1;
  }

  private selectActiveOption(): void {
    const option = this.visibleOptions[this.activeIndex];
    if (!option || option.disabled) return;
    this.selectOption(option);
  }

  private scrollActiveOption(): void {
    if (this.activeIndex < 0) return;
    this.visibleOptions[this.activeIndex]?.scrollIntoView();
    this.cdr.markForCheck();
  }

  // ---------------------------------------------------------------------------
  // Focus and touched state
  // ---------------------------------------------------------------------------

  private markTouched(): void {
    if (this.touched) return;
    this.touched = true;
    this.onTouched();
    this.emitStateChanges();
  }

  @HostListener('focusin')
  onFocusIn(): void {
    this.focused = true;
    this.emitStateChanges();
  }

  @HostListener('focusout', ['$event'])
  onFocusOut(event: FocusEvent): void {
    const nextTarget = event.relatedTarget as Node | null;
    if (nextTarget && this.host.nativeElement.contains(nextTarget)) return;
    if ( nextTarget && (this.host.nativeElement.contains(nextTarget) || this.panel?.containsElement(nextTarget))) {return;}
    this.focused = false;
    this.markTouched();
    this.emitStateChanges();
  }

  // ---------------------------------------------------------------------------
  // State changes and cleanup
  // ---------------------------------------------------------------------------

  private emitStateChanges(): void {
    this._stateChanges.next();
    this.cdr.markForCheck();
  }

  ngOnDestroy(): void {
    this.clearFocusTimer();
    if (this.typeaheadTimeout) {
      clearTimeout(this.typeaheadTimeout);
      this.typeaheadTimeout = undefined;
    }
    this.searchSubject.complete();
    this._stateChanges.complete();
  }
}
