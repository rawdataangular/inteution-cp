import { Injectable, inject } from '@angular/core';
import { HttpInterceptor, HttpEventType, HttpRequest, HttpHandler, HttpHeaders, HttpEvent } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { LocalStorageService } from '../services/local-storage.service';
import { ConstantsService } from '../services/constants.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  constructor(readonly localStorageService: LocalStorageService, readonly constantsService: ConstantsService,
    readonly router: Router) { }

  intercept(req: HttpRequest<any>, next: HttpHandler) {
    let isCorp: boolean = false
    try {
      if (this.localStorageService.getSelectedOffice().code == this.localStorageService.getCorporateOfficeCode()) {
        isCorp = true
      }
    } catch (error) {

    }

    if (this.localStorageService.isAuthTokenAvailable()) {
      if (!req.headers.has("Authorization")) {
        let add_auth_headers = new HttpHeaders({ "Authorization": "Bearer " + this.localStorageService.getAuthToken() });
        // Set X-Office header only if external_id is available, otherwise use empty string
        const selectedOffice = this.localStorageService.getSelectedOffice();
        const officeExternalId = selectedOffice && selectedOffice.external_id ? selectedOffice.external_id : '';
        add_auth_headers = add_auth_headers.append('X-Office', `1`);
        add_auth_headers = add_auth_headers.append('X-Office-Is-Corp', 'true');
        req = req.clone({ headers: add_auth_headers })
      }
    }else{
      console.log("no token");
      
    }


    return next.handle(req).pipe(
      tap((event: any) => {
        try {
          if (event.status == 401 || event.status == 403 || event.status == 407) {

            try {
              this.localStorageService.removeAuth();
            } catch (error) {

            }
            finally {
              this.router.navigate(['/app-login'])
            }
          }
        } catch (error) {
          console.info(error);
          this.router.navigate(['/app-login'])
        }

      })
    )
  }
}
