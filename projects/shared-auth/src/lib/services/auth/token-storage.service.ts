import { Service } from '@angular/core';

@Service()
export class TokenStorageService {
  private accessToken: string | null = null;
  private readonly logoutKey = 'auth_explicitly_logged_out';

  hasExplicitlyLoggedOut(): boolean {
    return localStorage.getItem(this.logoutKey) === 'true';
  }

  markLoggedOut(): void {
    localStorage.setItem(this.logoutKey, 'true');
  }

  clearLogoutMarker(): void {
    localStorage.removeItem(this.logoutKey);
  }

  getAccessToken(): string | null {
    return this.accessToken;
  }

  setAccessToken(token: string): void {
    this.accessToken = token;
  }

  clearAccessToken(): void {
    this.accessToken = null;
  }
}