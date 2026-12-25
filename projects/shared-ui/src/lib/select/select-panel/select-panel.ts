import { ChangeDetectionStrategy, Component, ElementRef, EventEmitter, inject, Input, Output, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideDynamicIcon } from '@lucide/angular';

@Component({
  imports: [FormsModule, LucideDynamicIcon],
  selector: 'lib-select-panel',
  styleUrl: './select-panel.css',
  templateUrl: './select-panel.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectPanel {
  @Input() id = '';
  @Input() searchable = true;
  @Input() loading = false;
  @Input() empty = false;
  @Input() multiple = false;
  @Input() canSelectAll = false;
  @Input() searchPlaceholder = 'Search...';
  @Input() emptyText = 'No options found.';
  @Input() searchTerm = '';
  @Input() maxHeight = 300;
  @Input() activeOptionId: string | null = null;
  @Input() expanded = false;

  @Output() searchTermChange = new EventEmitter<string>();
  @Output() selectAll = new EventEmitter<void>();
  @Output() clearAll = new EventEmitter<void>();
  @Output() panelKeydown = new EventEmitter<KeyboardEvent>();

  @ViewChild('searchInput')
  private searchInput?: ElementRef<HTMLInputElement>;
  private readonly host = inject(ElementRef<HTMLElement>);

  focusSearch(): void {
    this.searchInput?.nativeElement.focus();
  }
  
  onSearchChange(value: string): void {
    this.searchTermChange.emit(value);
  }

  onKeydown(event: KeyboardEvent): void {
    this.panelKeydown.emit(event);
  }

  containsElement(element: Node): boolean {
    return !!this.host.nativeElement.contains(element);
  }
}
