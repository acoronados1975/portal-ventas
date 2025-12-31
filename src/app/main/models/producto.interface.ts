export interface ProductosI{

    id_producto: number; 
	nombre_producto: string, 
	descripcion_producto: string, 
	id_categoria: number; 
	cantidad_por_unidad: number;
	marca: string;
	precio_unitario: string; 
	stock: number; 
	unidades_orden: number; 
	stock_minimo: number; 
	estatus: number; 
	created_by: number;

}