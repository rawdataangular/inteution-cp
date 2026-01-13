import { Injectable, inject, signal, effect } from '@angular/core';
import { Router } from '@angular/router';
import { LocalStorageService, AuthTokenData, Office } from './local-storage.service';
import { LoginService, TokenResponse } from './login.service';
import { environment } from '../../environments/environment';

export interface DecodedToken {
  offices?: Office[];
  exp?: number;
  iat?: number;
  sub?: string;
  [key: string]: any;
}

@Injectable({
  providedIn: 'root'
})
export class AuthenticationService {
  private localStorageService = inject(LocalStorageService);
  private loginService = inject(LoginService);
  private router = inject(Router);

  decodedToken: DecodedToken | null = null;
  selectedOffice: Office | null = null;
  url: string | null = null;

  // Signals for reactive state management
  private isAuthenticated = signal<boolean>(false);
  private isLoading = signal<boolean>(false);

  private intervalId: any = null;

  constructor() {
    // Auto-check authentication on service initialization
    this.checkAuthentication();

    // Auto-login if not authenticated when app starts
    if (!this.isAuthenticated()) {
      // Trigger background auto-login with static credentials
      setTimeout(() => {
        this.autoLoginInBackground();
      }, 100); // Small delay to ensure app is initialized
    }

    // Watch for auth token changes
    effect(() => {
      const hasAuth = this.localStorageService.hasAuth();
      this.isAuthenticated.set(hasAuth);
      
      // Auto-trigger login if auth is not available
      if (!hasAuth && !this.isLoading()) {
        this.autoLoginIfNeeded();
      }
    });

    // Start continuous token refresh checking
    this.startContinuousFunction();
  }

  /**
   * Get authentication state
   */
  getIsAuthenticated() {
    return this.isAuthenticated.asReadonly();
  }

  /**
   * Get loading state
   */
  getIsLoading() {
    return this.isLoading.asReadonly();
  }

  /**
   * Check if user is authenticated
   */
  private checkAuthentication(): void {
    const hasAuth = this.localStorageService.hasAuth();
    this.isAuthenticated.set(hasAuth);
    
    if (hasAuth) {
      // Load additional data if available
      this.selectedOffice = this.localStorageService.getSelectedOffice();
      this.loadDecodedToken();
    } else {
      // If no auth found, will trigger auto-login in constructor
      console.log('No authentication found, will trigger auto-login...');
    }
  }

  /**
   * Auto-login in background when app starts (if not authenticated)
   * Uses static username and password
   */
  private autoLoginInBackground(): void {
    if (!this.isAuthenticated() && !this.isLoading()) {
      console.log('Auto-login triggered: No authentication found, logging in with static credentials...');
      this.login();
    }
  }

  /**
   * Auto-login if authentication is not available
   */
  private autoLoginIfNeeded(): void {
    // Auto-login if not authenticated (background login)
    if (!this.isAuthenticated() && !this.isLoading()) {
      this.autoLoginInBackground();
    }
  }

  /**
   * Load decoded token from stored auth token
   */
  private loadDecodedToken(): void {
    const authTokenData = this.localStorageService.getAuthTokenData();
    if (authTokenData?.id_token) {
      try {
        const parts = authTokenData.id_token.split('.');
        if (parts.length >= 2) {
          const decodedPayload = parts[1];
          this.decodedToken = JSON.parse(window.atob(decodedPayload));
          this.selectedOffice = this.decodedToken?.offices?.[0] || null;
        }
      } catch (error) {
        console.error('Error decoding token:', error);
      }
    }
  }

  /**
   * Main login method
   * Removes existing auth and triggers login with default credentials
   */
  login(): void {
    this.localStorageService.removeAuth();
    this.localStorageService.setRefreshTokenCheck(true);
    this.loginUsingUsernameAndPassword('admin', 'int123');
  }

  /**
   * Login using username and password
   * @param username - User's username
   * @param password - User's password
   * 
   * After successful login, requests code for generating auth token
   */
  private loginUsingUsernameAndPassword(username: string, password: string): void {
    this.isLoading.set(true);

    this.loginService.loginWithUsernameAndPassword(username, password).subscribe({
      next: (res: any) => {
        // Handle successful login response
        if (res.body) {
          this.localStorageService.setUserName(res.body.username);
          this.localStorageService.setUserId(res.body.id);
          this.getCodeFromLoginData();
        } else if (res.username) {
          // Direct response format
          this.localStorageService.setUserName(res.username);
          this.localStorageService.setUserId(res.id);
          this.getCodeFromLoginData();
        }
      },
      error: (error: any) => {
        this.isLoading.set(false);
        
        if (error?.statusText === 'OK' || error?.status === 200) {
          /**
           * Navigate to OTP verification screen or password reset
           */
          if (error.url?.includes('password-reset-direct-confirm')) {
            // Handle password reset flow
            console.log('Password reset required');
          } else {
            // Handle OTP verification or other redirects
            console.log('Redirecting to:', error.url);
          }
          
          if (error.url) {
            setTimeout(() => {
              window.location.href = error.url;
            }, 1000);
          }
        } else {
          console.error('Login error:', error);
          // TODO: Show error alert
          // this.alert_service.warning(error.error?.error || 'Login failed');
        }
      }
    });
  }

  /**
   * Request code from login data
   * This method is expected to return an error with a redirect URL containing the code
   * The code is extracted from the error URL and used to generate the auth token
   */
  private getCodeFromLoginData(): void {
    this.loginService.reqForCodeWithCookies().subscribe({
      next: (res: any) => {
        // Usually this doesn't succeed, but handle if it does
        console.log('Code request response:', res);
      },
      error: (error: any) => {
        // This is expected - extract code from error URL
        if (error.url) {
          const urlParts = error.url.split('code=');
          if (urlParts.length > 1) {
            const code = urlParts[1].split('&')[0]; // Get code, remove any additional params
            this.generateToken(code);
          } else {
            console.error('No code found in redirect URL');
            this.isLoading.set(false);
          }
        } else {
          console.error('No redirect URL in error response');
          this.isLoading.set(false);
        }
      }
    });
  }

  /**
   * Generate auth token using code from login
   * @param code - Authorization code from login redirect
   */
  private generateToken(code: string): void {
    this.loginService.getToken(code).subscribe({
      next: (res: TokenResponse) => {
        this.getTokenTime();
        
        const token = res.id_token;
        
        // Decode token
        if (token) {
          try {
            const parts = token.split('.');
            if (parts.length >= 2) {
              const decodedPayload = parts[1];
              this.decodedToken = JSON.parse(window.atob(decodedPayload));
              this.selectedOffice = this.decodedToken?.offices?.[0] || null;
            }
          } catch (error) {
            console.error('Error decoding token:', error);
          }
        }
        
        this.storeTokenIntoLocalStorage(res);
      },
      error: (error: any) => {
        this.isLoading.set(false);
        console.error('Token generation error:', error);
        // TODO: Show error alert
        // this.alert_service.warning('Invalid credentials');
      }
    });
  }

  /**
   * Store auth token data to local storage and navigate to dashboard
   * @param authTokenData - Token data to save
   */
  private storeTokenIntoLocalStorage(authTokenData: AuthTokenData): void {
    this.localStorageService.setAuthToken(authTokenData).then((success) => {
      if (success) {
        // Set default office if not available
        if (!this.selectedOffice) {
          const defaultOffice: Office = { id: 1, name: 'Office 1', code: '1' };
          this.localStorageService.setSelectedOffice(defaultOffice);
          this.localStorageService.setOfficeList([defaultOffice]);
        } else {
          this.localStorageService.setSelectedOffice(this.selectedOffice);
          if (this.decodedToken?.offices) {
            this.localStorageService.setOfficeList(this.decodedToken.offices);
          }
        }
        
        if (authTokenData.user_type) {
          this.localStorageService.setUserType(authTokenData.user_type);
        }
        
        // Store token time and expiry
        if (authTokenData.expires_in) {
          this.localStorageService.setAuthTokenTime(authTokenData.expires_in);
        }
        
        this.isAuthenticated.set(true);
        this.isLoading.set(false);
        
        // Navigate to home/dashboard
        this.router.navigate(['/home']);
      }
    });
  }

  /**
   * Navigate to forgot password screen
   */
  navigateToForgotPass(): void {
    window.location.href = `${environment.baseUrl}authenticate/oauth/password-reset/?redirect_uri=${environment.redirectUrl}`;
  }

  /**
   * Get current token time in seconds
   * Calculates total seconds from current time (hours * 3600 + minutes * 60 + seconds)
   */
  private getTokenTime(): void {
    const currentTime = new Date();
    const hours = currentTime.getHours();
    const minutes = currentTime.getMinutes();
    const seconds = currentTime.getSeconds();
    
    // Calculate total seconds
    const totalSeconds = hours * 3600 + minutes * 60 + seconds;
    this.localStorageService.setTokenTime(totalSeconds);
  }

  /**
   * Refresh token time
   */
  refreshTokenTime(): void {
    const currentTime = new Date();
    const hours = currentTime.getHours();
    const minutes = currentTime.getMinutes();
    const seconds = currentTime.getSeconds();
    const totalSeconds = hours * 3600 + minutes * 60 + seconds;
    this.localStorageService.setTokenTime(totalSeconds);
  }

  /**
   * Start continuous function to check and refresh token
   */
  private startContinuousFunction(): void {
    if (this.localStorageService.getTokenTime()) {
      this.intervalId = setInterval(() => {
        // Run continuous function here
        const currentTime = new Date();
        const hours = currentTime.getHours();
        const minutes = currentTime.getMinutes();
        const seconds = currentTime.getSeconds();
        const currentSeconds = hours * 3600 + minutes * 60 + seconds;
        
        if (this.localStorageService.getTokenTime()) {
          const tokenTime = this.localStorageService.getTokenTime()!;
          const authTokenTime = this.localStorageService.getAuthTokenTime();
          
          if (authTokenTime && 
              ((currentSeconds >= ((tokenTime + authTokenTime) - 300)) || 
               currentSeconds < tokenTime)) {
            if (this.localStorageService.getRefreshTokenCheck() === true) {
              this.loginService.getTokenUsingRefreshToken().subscribe({
                next: (res: TokenResponse) => {
                  this.localStorageService.setAuthToken(res);
                  this.refreshTokenTime();
                  this.localStorageService.setRefreshTokenCheck(true);
                  this.router.navigate(['/app-dashboard']);
                },
                error: (error) => {
                  console.error('Token refresh error:', error);
                }
              });
            }
          }
          
          if (this.localStorageService.getOfficeList().length === 0) {
            this.loginService.getTokenUsingRefreshToken().subscribe({
              next: (res: TokenResponse) => {
                this.localStorageService.setAuthToken(res);
                this.refreshTokenTime();
                this.localStorageService.setRefreshTokenCheck(true);
                this.router.navigate(['/app-dashboard']);
              },
              error: (error) => {
                console.error('Token refresh error:', error);
              }
            });
          }
        }
      }, 1000); // Check every second
    }
  }

  /**
   * Stop continuous function
   */
  private stopContinuousFunction(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  /**
   * Logout user
   */
  logout(): void {
    this.stopContinuousFunction();
    const token = this.localStorageService.getAuthToken();
    
    if (token) {
      this.loginService.logOut(token).subscribe({
        next: () => {
          this.performLogout();
        },
        error: () => {
          // Logout even if API call fails
          this.performLogout();
        }
      });
    } else {
      this.performLogout();
    }
  }

  /**
   * Perform logout cleanup
   */
  private performLogout(): void {
    this.localStorageService.removeAuth();
    this.localStorageService.setRefreshTokenCheck(false);
    this.isAuthenticated.set(false);
    this.decodedToken = null;
    this.selectedOffice = null;
    this.router.navigate(['/']);
  }

  /**
   * Check if user has valid authentication
   */
  hasValidAuth(): boolean {
    return this.isAuthenticated() && this.localStorageService.hasAuth();
  }

  /**
   * Get current user's office
   */
  getCurrentOffice(): Office | null {
    return this.selectedOffice || this.localStorageService.getSelectedOffice();
  }

  /**
   * Get decoded token
   */
  getDecodedToken(): DecodedToken | null {
    return this.decodedToken;
  }
}
