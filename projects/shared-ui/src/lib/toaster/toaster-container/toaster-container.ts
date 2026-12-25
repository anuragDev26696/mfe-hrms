import { Component, computed, inject } from '@angular/core';
import { Toast, ToastGroup, ToastType } from '../toast.model';
import { ToasterService } from '../service/toaster-service';
import { NgClass } from '@angular/common';

@Component({
  imports: [NgClass],
  selector: 'lib-toaster-container',
  styleUrl: './toaster-container.css',
  templateUrl: './toaster-container.html',
})
export class ToasterContainer {
  readonly toaster = inject(ToasterService);

  readonly groups = computed<ToastGroup[]>(() => {
    const groups = new Map<string, ToastGroup>();

    for (const toast of this.toaster.toasts()) {
      const key = `${toast.verticalPosition}-${toast.horizontalPosition}`;
      let group = groups.get(key);

      if (!group) {
        group = {
          key,
          horizontalPosition: toast.horizontalPosition,
          verticalPosition: toast.verticalPosition,
          toasts: [],
        };
        groups.set(key, group);
      }
      group.toasts.push(toast);
    }

    return Array.from(groups.values());
  });

  dismiss(id: number): void {
    this.toaster.dismiss(id);
  }

  classesFor(toast: Toast): string[] {
    const panelClasses = Array.isArray(toast.panelClass) ? toast.panelClass : toast.panelClass ? [toast.panelClass] : [];
    return ['toast', `toast--${toast.type}`, ...panelClasses];
  }

  iconFor(type: ToastType): string {
    const icons: Record<ToastType, string> = {
      default: '●',
      success: '✓',
      warning: '!',
      error: 'x',
      info: 'i',
    };

    return icons[type];
  }
}
