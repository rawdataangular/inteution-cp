import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthenticationService } from '../services/authentication.service';

/**
 * Auth Guard - Protects routes that require authentication
 * Automatically triggers login if user is not authenticated
 */
export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthenticationService);
  const router = inject(Router);

  if (authService.hasValidAuth()) {
    return true;
  }

  // If not authenticated, trigger auto-login
  authService.login();
  
  // Return false to prevent navigation until authenticated
  // The service will handle navigation after successful login
  return false;
};
