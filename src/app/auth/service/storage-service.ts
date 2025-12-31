import { Injectable } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

export class Sesion {
    public token!: string;
    public usuario!: any;
}

@Injectable({
  providedIn: 'root'
})
export class StorageService {

  private localStorageService;
  private currentSession: any = null;


  constructor(
    private router: Router, 
    private route: ActivatedRoute
  ) {
    this.localStorageService = sessionStorage;
    this.currentSession = this.loadSessionData();
  }

  setCurrentSession(session: Sesion): void {
    console.log("hola we:")
    if (session){
      this.currentSession = session;
      let currentUsr = JSON.stringify(session)
      this.localStorageService.setItem('currentUserStore', currentUsr);
      this.localStorageService.setItem('userName', JSON.parse(currentUsr).profile.name);

    }
  }

  loadSessionData(): Sesion {
    const sessionStr = this.localStorageService.getItem('currentUserStore');
    return (sessionStr) ? JSON.parse(sessionStr) : null;
  }

  getCurrentSession(): Sesion {
    return this.currentSession;
  }

  setPermisos(pPermisos: string[]) {
    localStorage.setItem('permisosPSG', JSON.stringify(pPermisos));    
  }

  removeCurrentSession(): void {
    this.localStorageService.removeItem('currentUserStore');
    this.localStorageService.removeItem('userName');
    this.currentSession = null;
  }

  getCurrentUser(): any {
    const session: any = this.getCurrentSession();
    return (session && session.usuario) ? session.usuario : null;
  }

  isAuthenticated(): boolean {
    return (this.getCurrentToken() != null) ? true : false;
  }

  getCurrentToken(): string {
    const session: any = this.getCurrentSession();
    return (session && session.token) ? session.token : null;
  }

  logout(): void {

    console.log('dededee');
    this.removeCurrentSession();
    // this.router.navigate(['../../Login']);
    // this.router.navigate(['./Login'], { relativeTo: this.route });
  }

  setPathRedirectOnLogin(path: any): void {
    // Path para redireccionar después de iniciar la sesión
    localStorage.setItem('pathRedirectOnLogin', path ? path : '');
  }
  getPathRedirectOnLogin(): string {
    // Path para redireccionar después de iniciar la sesión
    let path = localStorage.getItem('pathRedirectOnLogin');
    return path ? path : '';
  }


}
