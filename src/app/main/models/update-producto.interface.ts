export interface UpdateProductoI{

    id_producto: number; 
	nombre_producto: string, 
	descripcion_producto: string, 
	id_categoria: number; 
	cantidad_por_unidad: number;
	precio_unitario: string; 
	stock: number; 
	unidades_orden: number; 
	stock_minimo: number; 
	estatus: number; 
	updated_by: number;
}