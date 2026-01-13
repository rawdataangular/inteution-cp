import { Injectable } from '@angular/core';

export interface AuthTokenData {
  id_token: string;
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  token_type?: string;
  user_type?: string;
}

export interface Office {
  id: number;
  name: string;
  code: string;
  external_id?: string;
}

@Injectable({
  providedIn: 'root'
})
export class LocalStorageService {
  private readonly AUTH_TOKEN_KEY = 'auth_token';
  private readonly USER_NAME_KEY = 'user_name';
  private readonly USER_ID_KEY = 'user_id';
  private readonly SELECTED_OFFICE_KEY = 'selected_office';
  private readonly OFFICE_LIST_KEY = 'office_list';
  private readonly USER_TYPE_KEY = 'user_type';
  private readonly REFRESH_TOKEN_CHECK_KEY = 'refresh_token_check';
  private readonly TOKEN_TIME_KEY = 'token_time';
  private readonly AUTH_TOKEN_TIME_KEY = 'auth_token_time';
  private readonly CORPORATE_OFFICE_CODE_KEY = 'corporate_office_code';

  /**
   * Auth Token Methods
   */
  async setAuthToken(tokenData: AuthTokenData): Promise<boolean> {
    try {
      localStorage.setItem(this.AUTH_TOKEN_KEY, JSON.stringify(tokenData));
      return true;
    } catch (error) {
      console.error('Error setting auth token:', error);
      return false;
    }
  }

  getAuthToken(): string | null {
    try {
      const tokenData = localStorage.getItem(this.AUTH_TOKEN_KEY);
      if (tokenData) {
        const parsed = JSON.parse(tokenData);
        return parsed?.access_token || parsed?.id_token || null;
      }
      return null;
    } catch (error) {
      console.error('Error getting auth token:', error);
      return null;
    }
  }

  getAuthTokenData(): AuthTokenData | null {
    try {
      const token = localStorage.getItem(this.AUTH_TOKEN_KEY);
      return token ? JSON.parse(token) : null;
    } catch (error) {
      console.error('Error getting auth token data:', error);
      return null;
    }
  }

  getAuthRefreshToken(): string | null {
    try {
      const tokenData = localStorage.getItem(this.AUTH_TOKEN_KEY);
      if (tokenData) {
        const parsed = JSON.parse(tokenData);
        return parsed?.refresh_token || null;
      }
      return null;
    } catch (error) {
      console.error('Error getting refresh token:', error);
      return null;
    }
  }

  getAuthTokenTime(): number | null {
    const time = localStorage.getItem(this.AUTH_TOKEN_TIME_KEY);
    return time ? parseInt(time, 10) : null;
  }

  setAuthTokenTime(time: number): void {
    localStorage.setItem(this.AUTH_TOKEN_TIME_KEY, String(time));
  }

  isAuthTokenAvailable(): boolean {
    return this.getAuthToken() !== null;
  }

  removeAuth(): void {
    localStorage.removeItem(this.AUTH_TOKEN_KEY);
    localStorage.removeItem(this.USER_NAME_KEY);
    localStorage.removeItem(this.USER_ID_KEY);
    localStorage.removeItem(this.SELECTED_OFFICE_KEY);
    localStorage.removeItem(this.OFFICE_LIST_KEY);
    localStorage.removeItem(this.USER_TYPE_KEY);
    localStorage.removeItem(this.TOKEN_TIME_KEY);
    localStorage.removeItem(this.AUTH_TOKEN_TIME_KEY);
  }

  hasAuth(): boolean {
    return this.isAuthTokenAvailable();
  }

  getCorporateOfficeCode(): string {
    return localStorage.getItem(this.CORPORATE_OFFICE_CODE_KEY) || '';
  }

  setCorporateOfficeCode(code: string): void {
    localStorage.setItem(this.CORPORATE_OFFICE_CODE_KEY, code);
  }

  /**
   * User Methods
   */
  setUserName(username: string): void {
    localStorage.setItem(this.USER_NAME_KEY, username);
  }

  getUserName(): string | null {
    return localStorage.getItem(this.USER_NAME_KEY);
  }

  setUserId(userId: string | number): void {
    localStorage.setItem(this.USER_ID_KEY, String(userId));
  }

  getUserId(): string | null {
    return localStorage.getItem(this.USER_ID_KEY);
  }

  setUserType(userType: string): void {
    localStorage.setItem(this.USER_TYPE_KEY, userType);
  }

  getUserType(): string | null {
    return localStorage.getItem(this.USER_TYPE_KEY);
  }

  /**
   * Office Methods
   */
  setSelectedOffice(office: Office): void {
    localStorage.setItem(this.SELECTED_OFFICE_KEY, JSON.stringify(office));
  }

  getSelectedOffice(): Office | null {
    try {
      const office = localStorage.getItem(this.SELECTED_OFFICE_KEY);
      return office ? JSON.parse(office) : null;
    } catch (error) {
      console.error('Error getting selected office:', error);
      return null;
    }
  }

  setOfficeList(offices: Office[]): void {
    localStorage.setItem(this.OFFICE_LIST_KEY, JSON.stringify(offices));
  }

  getOfficeList(): Office[] {
    try {
      const offices = localStorage.getItem(this.OFFICE_LIST_KEY);
      return offices ? JSON.parse(offices) : [];
    } catch (error) {
      console.error('Error getting office list:', error);
      return [];
    }
  }

  /**
   * Refresh Token Check
   */
  setRefreshTokenCheck(value: boolean): void {
    localStorage.setItem(this.REFRESH_TOKEN_CHECK_KEY, String(value));
  }

  getRefreshTokenCheck(): boolean {
    return localStorage.getItem(this.REFRESH_TOKEN_CHECK_KEY) === 'true';
  }

  /**
   * Token Time
   */
  setTokenTime(time: number): void {
    localStorage.setItem(this.TOKEN_TIME_KEY, String(time));
  }

  getTokenTime(): number | null {
    const time = localStorage.getItem(this.TOKEN_TIME_KEY);
    return time ? parseInt(time, 10) : null;
  }

  /**
   * Clear all storage
   */
  clearAll(): void {
    localStorage.clear();
  }
}
