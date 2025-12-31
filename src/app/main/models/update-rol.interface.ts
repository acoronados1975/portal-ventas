export interface UpdateRolI{
    id_rol: number;
	nombre_rol: string; 
    descripcion: string;
	permisos: number[]; 
    update_by: number; 
}