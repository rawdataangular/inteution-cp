import { Injectable, inject } from '@angular/core';
import { HttpInterceptor, HttpEventType, HttpRequest, HttpHandler, HttpHeaders, HttpEvent } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { LocalStorageService } from '../services/local-storage.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private localStorageService = inject(LocalStorageService);
  private router = inject(Router);

  intercept(req: HttpRequest<any>, next: HttpHandler) {
    let isCorp: boolean = false;
    
    try {
      const selectedOffice = this.localStorageService.getSelectedOffice();
      const corporateOfficeCode = this.localStorageService.getCorporateOfficeCode();
      
      if (selectedOffice && selectedOffice.code === corporateOfficeCode) {
        isCorp = true;
      }
    } catch (error) {
      // Ignore error
    }

    if (this.localStorageService.isAuthTokenAvailable()) {
      if (!req.headers.has('Authorization')) {
        const authToken = this.localStorageService.getAuthToken();
        if (authToken) {
          let addAuthHeaders = new HttpHeaders({
            'Authorization': `Bearer ${authToken}`
          });
          
          // Set X-Office header
          const selectedOffice = this.localStorageService.getSelectedOffice();
          const officeExternalId = selectedOffice && selectedOffice.external_id 
            ? selectedOffice.external_id 
            : '';
          
          addAuthHeaders = addAuthHeaders.append('X-Office', '1');
          addAuthHeaders = addAuthHeaders.append('X-Office-Is-Corp', String(isCorp));
          
          req = req.clone({ headers: addAuthHeaders });
        }
      }
    } else {
      console.log('no token');
    }

    return next.handle(req).pipe(
      tap((event: HttpEvent<any>) => {
        try {
          if (event.type === HttpEventType.Response) {
            const status = event.status;
            if (status === 401 || status === 403 || status === 407) {
              try {
                this.localStorageService.removeAuth();
              } catch (error) {
                // Ignore error
              } finally {
                this.router.navigate(['/app-login']);
              }
            }
          }
        } catch (error) {
          console.info(error);
          this.router.navigate(['/app-login']);
        }
      })
    );
  }
}
