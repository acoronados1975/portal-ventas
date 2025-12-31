import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

import { environment } from 'environments/environment';
import { User, Role } from 'app/auth/models';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { PermissionService } from 'app/core/services/permission.service';

@Injectable({ providedIn: 'root' })
export class AuthenticationService {
  //public
  public currentUserStore: Observable<User>;

  //private
  private currentUserStoreSubject: BehaviorSubject<User>;

  /**
   *
   * @param {HttpClient} _http
   * @param {ToastrService} _toastrService
   */
  constructor(private _router: Router, private _http: HttpClient, private _toastrService: ToastrService, public permissionService: PermissionService) {
    this.currentUserStoreSubject = new BehaviorSubject<User>(JSON.parse(localStorage.getItem('currentUserStore')));
    this.currentUserStore = this.currentUserStoreSubject.asObservable();
  }

  // getter: currentUserStoreValue
  public get currentUserStoreValue(): User {
    return this.currentUserStoreSubject.value;
  }

  /**
   *  Confirms if user is admin
   */
  get isAdmin() {
    return this.currentUserStore && this.currentUserStoreSubject.value.role === Role.Admin;
  }

  /**
   *  Confirms if user is client
   */
  get isClient() {
    return this.currentUserStore && this.currentUserStoreSubject.value.role === Role.Client;
  }

  // Correcto
  toastrSuccess() {
    this._toastrService.success('El registro se ha guardado correctamente.', 'Correcto!', {

      closeButton: true
    });
  }

  /**
   * User login
   *
   * @param email
   * @param password
   * @returns user
   */
  login(email: string, password: string) {
    // Remove the try...catch block here. RxJS handles errors via pipe().catchError().
    return this._http
      .post<any>(`${environment.apiBack}/authentication/log-in`, { email, password })
      .pipe(
        map(user => { // 'user' is already the object { id_usuario: ..., token: ... }

          // No need for 'const usuario = user;' if 'user' is already the object you want

          this.toastrSuccess();

          // Corrected condition: check 'user' directly, not user[0]
          if (user && user.token) { // <-- CORRECTED
            // Store user details and jwt token in local storage
            localStorage.setItem('currentUserStore', JSON.stringify(user)); // <-- CORRECTED

            this.permissionService.reload();

            this._toastrService.success('Hello world!', 'Toastr fun!');
            // Display welcome toast!
            setTimeout(() => {
              this._toastrService.success(
                'Acceso correcto! ',
                '👋 Bienvenido, ' + user.nombre + '!', // <-- CORRECTED
                { toastClass: 'toast ngx-toastr', closeButton: true }
              );
            }, 2500);

            // notify
            this.currentUserStoreSubject.next(user); // <-- CORRECTED
          } else {
            // If for some reason token is missing even though the object exists
            this._router.navigate(['/pages/authentication/login-v2']);
            this._toastrService.error('Error de autenticación: Token no recibido', 'Error!');
            throw new Error('Authentication failed: Token not received'); // Propagate error
          }

          return user; // <-- CORRECTED
        }),
        catchError(this.handleError)
      );
  }

  handleError(error: HttpErrorResponse) {
    let errorMessage = "Unknown error!";
    if (error.error instanceof ErrorEvent) {
      // Client-side errors
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side errors
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
    }
    window.alert(errorMessage);
    return throwError(errorMessage);
  }

  /**
   * User logout
   *
   */
  logout() {
    // remove user from local storage to log user out
    localStorage.removeItem('currentUserStore');
    // notify
    this.currentUserStoreSubject.next(null);
  }
}
