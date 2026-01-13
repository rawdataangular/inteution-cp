import { CanActivateFn } from '@angular/router';

/**
 * Simple Auth Guard
 * - Just allows access
 * - Auto-login is handled by LoginApiService constructor
 * - Interceptor handles adding required headers (Authorization, X-Office, etc.) for API calls
 */
export const authGuard: CanActivateFn = (route, state) => {
  // Auto-login is already handled in LoginApiService constructor
  // Interceptor will add required headers for API calls
  // Just allow access
  return true;
};
