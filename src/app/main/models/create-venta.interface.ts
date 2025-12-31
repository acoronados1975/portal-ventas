export interface createVentaI{
	nombre_producto: string;
	descripcion_producto: string;
	marca: string;
	fecha: string;
	id_usuario: number; 
	id_vendedor: number; 
    id_cuenta: number; 
	iva: number;
	direccion_envio: string;
	estatus: number; 
	created_by: number;

}