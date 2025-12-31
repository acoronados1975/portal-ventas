import { Injectable } from '@angular/core';
import { Router, CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, CanLoad, UrlSegment, Route } from '@angular/router';

import { AuthenticationService } from 'app/auth/service';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate, CanLoad {
  constructor(private _router: Router, private _authenticationService: AuthenticationService) {}

  private checkAccess(routeRoles?: string[]): boolean {
    const currentUserStore = this._authenticationService.currentUserStoreValue;

    if (currentUserStore) {
      if (routeRoles && routeRoles.indexOf(currentUserStore.role) === -1) {
        this._router.navigate(['/pages/miscellaneous/not-authorized']);
        return false;
      }
      return true;
    }

    this._router.navigate(['/pages/authentication/login-v2']);
    return false;
  }

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    return this.checkAccess(route.data.roles);
  }

  canLoad(route: Route, segments: UrlSegment[]) {
    return this.checkAccess(route.data && (route.data as any).roles);
  }
}
