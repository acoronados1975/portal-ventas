
import { Injectable } from '@angular/core';
import { Router, CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';

import { AuthenticationService } from 'app/auth/service';

@Injectable({ providedIn: 'root' })
export class RouteGuards implements CanActivate {
  /**
   *
   * @param {Router} _router
   * @param {AuthenticationService} _authenticationService
   */
  constructor(private _router: Router, private _authenticationService: AuthenticationService) {}
  
  find: boolean = false;


  recursiveFind(value: any, ruta: string){
    for (const objeto of value) {
      // Verificamos si el objeto actual tiene la propiedad url y coincide con el valor buscado
      if (objeto.url && objeto.url === ruta) {
          return true;  // Si encontramos una coincidencia, devolvemos true
      }

      // Verificamos si el objeto actual tiene la propiedad children y es un arreglo
      if (objeto.children && Array.isArray(objeto.children)) {
          // Llamamos recursivamente a la función para buscar en los hijos
          if (this.recursiveFind(objeto.children, ruta)) {
              return true;  // Si encontramos una coincidencia en los hijos, devolvemos true
          }
      }
    }
    return false;
  }
  
  // canActivate
  canActivate(next: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    const ruta = next.data.route;
    let result = this.recursiveFind(JSON.parse(localStorage.getItem('menuFormated')), ruta)
    if(result){
      return true;
    }else{
      this._router.navigate(['/pages/miscellaneous/not-authorized']);
      return false;
    }
    
  }
}
