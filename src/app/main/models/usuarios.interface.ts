export interface UsuariosI {
    id_usuario: number;
    nombre: string;
    primer_apellido: string;
    segundo_apellido: string;
    email: string;
    avatarId: number;
    phoneNumber: string;
    id_estatus: number;
    created_by: number;
    roles: RolI;
}

export interface RolI {
    id_rol: number;
    nombre_rol: string;
    permisos: PermisoI[];
}

export interface PermisoI {
    id_per: number;
    nombre_permiso: string;
    clave: string;
    id_padre: number | null;
    tipo: 'MODULE' | 'GROUP' | 'ACTION'; 
    estatus: number;
}