import { Component, inject } from '@angular/core';
import { Store } from '@ngxs/store';
import { Router } from '@angular/router';
import { ButtonDirective, MenuModule } from 'shared-ui';

@Component({
  selector: 'app-dashboard',
  imports: [MenuModule, ButtonDirective],
  styleUrl: './dashboard.scss',
  templateUrl: './dashboard.html',
})
export class Dashboard {
  private readonly store = inject(Store);
  private readonly router = inject(Router);
}
