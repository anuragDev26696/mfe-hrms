import { computed, Service, signal } from '@angular/core';
import { User } from './user';

@Service()
export class Auth {
  private readonly userSignal = signal<User | null>(null);

  readonly user = this.userSignal.asReadonly();
  readonly isAuthenticated = computed(() => this.user() !== null);

  setUser(user: User): void {
    this.userSignal.set(user);
  }

  clearUser(): void {
    this.userSignal.set(null);
  }
}
