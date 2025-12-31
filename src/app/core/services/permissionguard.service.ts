import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { PermissionService } from './permission.service'; // Ajusta la ruta

@Injectable({
  providedIn: 'root'
})
export class PermissionGuard implements CanActivate {

  constructor(
    private permissionService: PermissionService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const requiredPermission = route.data['permission'] as string;
    console.log('Validando permiso:', requiredPermission);

    if (this.permissionService.hasPermission(requiredPermission)) {
      //console.log('✅ Acceso permitido');
      return true;
    }

    console.warn('❌ Acceso denegado');
    this.router.navigate(['/unauthorized']);
    return false;
  }

}
