
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class PermissionService {

  private userPermissions: string[] = [];

  constructor() {
    // Load permissions from local storage when the service is instantiated
    this.loadPermissions();
  }

  private loadPermissions(): void {
    const userStore = localStorage.getItem('currentUserStore');
    if (userStore) {
      try {
        const user = JSON.parse(userStore);
        this.userPermissions = user.roles.permisos.map((p: any) => p.clave);
      } catch (e) {
        console.error('Error parsing user data from localStorage', e);
        this.userPermissions = [];
      }
    }
  }

  reload(): void {
    this.loadPermissions();
  }


  /**
   * Checks if the user has a specific permission.
   * @param permissionKey The key of the permission to check (e.g., 'tablero_module').
   * @returns `true` if the permission exists, otherwise `false`.
   */
  hasPermission(permissionKey: string): boolean {
    return this.userPermissions.includes(permissionKey);
  }

  // Optional: A method to update permissions if they change during the session
  updatePermissions(permissions: string[]): void {
    this.userPermissions = permissions;
  }

}