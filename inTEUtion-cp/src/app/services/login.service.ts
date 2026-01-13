import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, from } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { LocalStorageService } from './local-storage.service';

export interface LoginResponse {
  username: string;
  id: string | number;
  [key: string]: any;
}

export interface TokenResponse {
  id_token: string;
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  token_type?: string;
  user_type?: string;
}

@Injectable({
  providedIn: 'root'
})
export class LoginService {
  private http = inject(HttpClient);
  private localStorage = inject(LocalStorageService);
  
  codeVerifier: string | null = null;

  /**
   * Login with username and password using FormData
   * @param username - User's username
   * @param password - User's password
   * @returns Observable with login response
   */
  loginWithUsernameAndPassword(username: string = 'admin', password: string = 'int123'): Observable<LoginResponse> {
    const formData = new FormData();
    formData.append('username', username);
    formData.append('password', password);
    formData.append('client_id', environment.oauthClientId);

    let headers = new HttpHeaders();
    headers = headers.append('Cache-Control', 'no-cache');
    headers = headers.append('Access-Control-Allow-Origin', environment.accessControlOrigin);

    return this.http.post<LoginResponse>(environment.oauthLoginUrl, formData, {
      headers,
      withCredentials: true,
      observe: 'response' as const
    }).pipe(
      catchError((error: HttpErrorResponse) => {
        return throwError(() => error);
      })
    ) as any;
  }

  /**
   * Request code using cookies with PKCE (Proof Key for Code Exchange)
   * This method typically returns an error with a redirect URL containing the code
   * @returns Observable (usually errors with redirect URL)
   */
  reqForCodeWithCookies(): Observable<any> {
    // Generate code verifier for PKCE
    this.codeVerifier = this.strRandom(128);
    
    // Calculate code challenge using SHA256
    return from(this.sha256(this.codeVerifier)).pipe(
      switchMap((codeChallenge: string) => {
        const codeChallengeFormatted = codeChallenge
          .replace(/=/g, '')
          .replace(/\+/g, '-')
          .replace(/\//g, '_');

        const params = new HttpParams()
          .set('response_type', 'code')
          .set('client_id', environment.oauthClientId)
          .set('code_challenge', codeChallengeFormatted)
          .set('code_challenge_method', 'S256')
          .set('redirect_uri', environment.oauthCallbackUrl)
          .set('scope', 'openid');

        let headers = new HttpHeaders();
        headers = headers.append('Cache-Control', 'no-cache');
        headers = headers.append('Access-Control-Allow-Origin', environment.accessControlOrigin);

        const apiUrl = `${environment.oauthAuthorizeUrl}?${params.toString()}`;
        
        return this.http.get(apiUrl, {
          headers,
          withCredentials: true,
          observe: 'response' as const
        });
      }),
      catchError((error: HttpErrorResponse) => {
        // This is expected to error with a redirect URL containing code
        return throwError(() => error);
      })
    ) as any;
  }

  /**
   * Generate token using code from login with PKCE code verifier
   * @param code - Authorization code from login redirect
   * @returns Observable with token response
   */
  getToken(code: string): Observable<TokenResponse> {
    if (!this.codeVerifier) {
      return throwError(() => new Error('Code verifier not available'));
    }

    const params = new HttpParams()
      .append('client_id', environment.oauthClientId)
      .append('code', code)
      .append('code_verifier', this.codeVerifier)
      .append('redirect_uri', environment.oauthCallbackUrl)
      .append('grant_type', 'authorization_code');

    let headers = new HttpHeaders();
    headers = headers.append('Cache-Control', 'no-cache');
    headers = headers.append('Content-Type', 'application/x-www-form-urlencoded');
    headers = headers.append('Access-Control-Allow-Origin', environment.accessControlOrigin);

    return this.http.post<TokenResponse>(environment.oauthTokenUrl, params.toString(), {
      headers
    }).pipe(
      catchError((error: HttpErrorResponse) => {
        return throwError(() => error);
      })
    );
  }

  /**
   * Get token using refresh token
   * @returns Observable with token response
   */
  getTokenUsingRefreshToken(): Observable<TokenResponse> {
    this.localStorage.setRefreshTokenCheck(false);
    
    const refreshToken = this.localStorage.getAuthRefreshToken();
    if (!refreshToken) {
      return throwError(() => new Error('Refresh token not available'));
    }

    const params = new HttpParams()
      .append('grant_type', 'refresh_token')
      .append('refresh_token', refreshToken)
      .append('client_id', environment.oauthClientId);

    let headers = new HttpHeaders();
    headers = headers.append('Cache-Control', 'no-cache');
    headers = headers.append('Content-Type', 'application/x-www-form-urlencoded');
    headers = headers.append('Access-Control-Allow-Origin', environment.accessControlOrigin);

    return this.http.post<TokenResponse>(environment.oauthTokenUrl, params.toString(), {
      headers
    }).pipe(
      catchError((error: HttpErrorResponse) => {
        return throwError(() => error);
      })
    );
  }

  /**
   * Logout
   * @param token - Token to revoke
   * @returns Observable
   */
  logOut(token: string): Observable<any> {
    const formData = new FormData();
    formData.append('token', token);
    formData.append('client_id', environment.oauthClientId);
    
    const apiUrl = `${environment.baseUrl}authenticate/oauth/logout/`;
    return this.http.post(apiUrl, formData);
  }

  /**
   * Generate random string for PKCE code verifier
   * @param length - Length of random string
   * @returns Random string
   */
  private strRandom(length: number): string {
    let result = '';
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    const charactersLength = characters.length;
    for (let i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    return result;
  }

  /**
   * SHA256 hash using Web Crypto API (native browser API)
   * @param message - Message to hash
   * @returns Promise with Base64 encoded hash
   */
  private async sha256(message: string): Promise<string> {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    
    // Convert to base64
    return btoa(String.fromCharCode(...new Uint8Array(hashBuffer)));
  }
}
