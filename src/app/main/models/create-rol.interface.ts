export interface createRolI {
	nombre_rol: string; 
	descripcion: string;    // nombre del rol (ej: "Administrador")
	permisos: string;       // CSV string con IDs de permisos, ej: "2,3,5"
	estatus: number;        // 1 = activo, 0 = inactivo
	created_by: number;
}