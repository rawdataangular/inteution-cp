import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Router } from '@angular/router';
import * as CryptoJS from 'crypto-js';
import { LocalStorageService } from './local-storage.service';

@Injectable({
  providedIn: 'root'
})
export class LoginApiService {

  headers!: HttpHeaders;
  codeVerifier!: any
  title = 'trading-app';
  selectedOffice: any;
  decodedToken: any;
  tenantLogoImage: any;


  constructor(readonly http: HttpClient, readonly localStorage: LocalStorageService,
    readonly router:Router,readonly localStorageService: LocalStorageService) {
    this.headers = new HttpHeaders();
    this.startContinuousFunction();
  }

  loginWithUsernameAndPassword(username: string|'admin', password: string|'int123') {

    const formData = new FormData;
    formData.append('username', username)
    formData.append('password', password)
    formData.append('client_id', environment.oauthClientId)

    let _headers = new HttpHeaders();
    _headers = _headers.append('Cache-Control', 'no-cache');
    _headers = _headers.append('Access-Control-Allow-Origin', environment.accessControlOrigin);

    return this.http.post(environment.oauthLoginUrl, formData, { headers: _headers, withCredentials: true })
  }

  reqForCodeWithCookies() {
    this.codeVerifier = this.strRandom(128);
    const codeVerifierHash = CryptoJS.SHA256(this.codeVerifier).toString(CryptoJS.enc.Base64);
    const codeChallenge = codeVerifierHash
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');

    const params = new HttpParams()
      .set('response_type', "code")
      .set('client_id', environment.oauthClientId)
      .set('code_challenge', codeChallenge)
      .set('code_challenge_method', "S256")
      .set('redirect_uri', environment.oauthCallbackUrl)
      .set('scope', "openid")

    let _headers = new HttpHeaders();
    _headers = _headers.append('Cache-Control', 'no-cache');
    _headers = _headers.append('Access-Control-Allow-Origin', environment.accessControlOrigin);
    let API_URL = `${environment.oauthAuthorizeUrl}?${params}`;
    return this.http.get(API_URL, { headers: _headers, withCredentials: true });

  }

  getToken(code: string) {

    let params = new HttpParams()
      .append('client_id', environment.oauthClientId)
      .append('code', code)
      .append('code_verifier', this.codeVerifier)
      .append('redirect_uri', environment.oauthCallbackUrl)
      .append("grant_type", 'authorization_code')

    let _headers = new HttpHeaders();
    _headers = _headers.append('Cache-Control', 'no-cache');
    _headers = _headers.append('Content-Type', 'application/x-www-form-urlencoded');
    _headers = _headers.append('Access-Control-Allow-Origin', environment.accessControlOrigin);
    return this.http.post(environment.oauthTokenUrl, params, { headers: _headers });

  }

  getTokenUsingRefreshToken() {
    this.localStorage.setRefreshTokenCheck(false)
    const refreshToken = this.localStorage.getAuthRefreshToken();
    if (!refreshToken) {
      throw new Error('Refresh token not available');
    }
    let params = new HttpParams()
      .append('grant_type', 'refresh_token')
      .append('refresh_token', refreshToken)
      .append('client_id', environment.oauthClientId)

    let _headers = new HttpHeaders();
    _headers = _headers.append('Cache-Control', 'no-cache');
    _headers = _headers.append('Content-Type', 'application/x-www-form-urlencoded');
    _headers = _headers.append('Access-Control-Allow-Origin', environment.accessControlOrigin);
    return this.http.post(`${environment.oauthTokenUrl}`,params, { headers: _headers });

  }

  private strRandom(length: number) {
    let result = '';
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    const charactersLength = characters.length;
    for (let i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    return result;
  }

  //----------------------------------------------------------------------------------*

  logOut(data: any): Observable<any> {
    const formData = new FormData;
    formData.append('token', data)
    formData.append('client_id', environment.oauthClientId)
    let API_URL = `${environment.baseUrl}authenticate/oauth/logout/`;
    return this.http.post(API_URL, formData);
  }


   intervalId:any
   startContinuousFunction() {
    if(this.localStorage.getTokenTime()){
    this.intervalId = setInterval(() => {
      // Run continuous function here
      const currentTime = new Date();
      const hours = currentTime.getHours();
      const minutes = currentTime.getMinutes();
      const seconds = currentTime.getSeconds();
      const currentSeconds = hours * 3600 + minutes * 60 + seconds;
      if(this.localStorage.getTokenTime()){
    if ((currentSeconds >= ((Number(this.localStorage.getTokenTime()) + Number(this.localStorage?.getAuthTokenTime())) - 300))||currentSeconds<Number(this.localStorage?.getTokenTime())) {
        if(this.localStorage.getRefreshTokenCheck()==true){
          this.getTokenUsingRefreshToken().subscribe((res: any) => {
            this.localStorage.setAuthToken(res)
            this.refreshTokenTime();
            this.localStorage.setRefreshTokenCheck(true)
            this.router.navigate(['/app-dashboard'])
          })
        }
      }
      if(this.localStorage.getOfficeList()==null){
        this.getTokenUsingRefreshToken().subscribe((res: any) => {
          this.localStorage.setAuthToken(res)
          this.refreshTokenTime();
          this.localStorage.setRefreshTokenCheck(true)
          this.router.navigate(['/app-dashboard'])
        })
      }
    }
    }, 1000); // interval, adjust as needed
  }
  }

  refreshTokenTime() {
    const currentTime = new Date();
    const hours = currentTime.getHours();
    const minutes = currentTime.getMinutes();
    const seconds = currentTime.getSeconds();
    const totalSeconds = hours * 3600 + minutes * 60 + seconds;
    this.localStorage.setTokenTime(totalSeconds)

  }
  /**
  multi-tenancy*/
  tenantDetails(){
    let API_URL = `${environment.baseUrl}tenancy/tenant/tenant-details/`;
    return this.http.get(API_URL);
  }



 /** ===========Login into inteution=================*/



 login(){

  this.localStorageService.removeAuth()
  this.localStorageService.setRefreshTokenCheck(true)
  this.loginUsingUsernameAndPassword('admin', 'int123')

}

/**
 * @method loginUsingUsernameAndPassword:method to help login to auth server with user name and password
 * @param username : user name of user
 * @param password : password of user
 * @returns success : server cookies and redirect  url
 *
 * after success of login request for code its help for generating auth token
*/
url: any;
private loginUsingUsernameAndPassword(username: string, password: string) {
  


  this.loginWithUsernameAndPassword(username, password).subscribe((res: any) => {
    
    this.localStorageService.setUserName(res.username)
    this.localStorageService.setUserId(res.id)
    this.getCodeFromLoginData()
  }, error => {
    
    if (error?.statusText == 'OK') {
      /**
       * Navigate to OTP verification screen
       */
      if(error.url.includes('password-reset-direct-confirm')){
      }
      else{
      }
      setTimeout(() => {
        window.location.href = error.url;
      }, 1000);
    }
    else {
      //** this.alert_service.waring(error.error.error)
    }
  })

}

/**
 * @method getCodeFromLoginData to request for code its help for generating auth token
 * method is always returns an error if your credentials are valid
* after getting error split code from api response  its help for generating auth token
*/
getCodeFromLoginData() {
  
  this.reqForCodeWithCookies().subscribe((res: any) => {
    
   
  }, error => {
    console.log(error);
    console.log(error.url);
    let code = error.url.split('code=')[1];
    this.generateToken(code)
  })
}

/**
 * @method generateToken : for generate auth token using code from login
 * @param code : code  generated by login
 * @returns auth token
 */
private generateToken(code: string) {
  this.getToken(code).subscribe((res: any) => {
    this.getTokenTime()
    //** 
    const token = res.id_token
    // Split the token into its three parts: header, payload, and signature
    const parts = token.split('.');
    const decodedPayload = parts[1];
    // Decode the payload using base64 decoding
    this.decodedToken = JSON.parse(window.atob(decodedPayload));
    this.selectedOffice = this.decodedToken?.offices
    this.storeTokenIntoLocalStorage(res)
  }, error => {
   //** */ 
    //** this.alert_service.waring("Invalid credentials")
  })
}

/**
 * @method storeTokenIntoLocalStorage : Store auth response to local storage and navigate to dash board
 * @param tokenData : data to save local storage
  */
private storeTokenIntoLocalStorage(authTokenData: any) {
  this.localStorageService.setAuthToken(authTokenData).then((res) => {
    this.localStorageService.setSelectedOffice({id:1,name:'Office 1',code:'1'})
    this.localStorageService.setOfficeList([{id:1,name:'Office 1',code:'1'}])
    this.localStorageService.setUserType(authTokenData.user_type)
  })
}

/**
 * Navigate to forgot password screen
 */
navigateToForgotPass() {
  window.location.href = `${environment.baseUrl}authenticate/oauth/password-reset/?redirect_uri=${environment.redirectUrl}`;
}

getTokenTime() {
  const currentTime = new Date();
  const hours = currentTime.getHours();
  const minutes = currentTime.getMinutes();
  const seconds = currentTime.getSeconds();
  // Calculate total seconds
  const totalSeconds = hours * 3600 + minutes * 60 + seconds;
  this.localStorageService.setTokenTime(totalSeconds)
}

}
