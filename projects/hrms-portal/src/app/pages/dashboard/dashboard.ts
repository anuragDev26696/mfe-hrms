import { Component, inject } from '@angular/core';
import { Store } from '@ngxs/store';
import { AuthActions } from 'shared-state';
import { Router } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  styleUrl: './dashboard.scss',
  templateUrl: './dashboard.html',
})
export class Dashboard {
  private readonly store = inject(Store);
  private readonly router = inject(Router);
}
