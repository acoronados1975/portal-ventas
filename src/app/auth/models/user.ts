import { Role } from './role';

export class User {
  id_usuario: number;
  nombre: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  avatar: string;
  role: Role;
  token?: string;
}
