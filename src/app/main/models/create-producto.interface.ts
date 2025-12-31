export interface createProductosI{
	nombre_producto: string, 
	descripcion_producto: string, 
	id_categoria: number; 
    id_brand: number; 
	cantidad_por_unidad: number;
	precio_unitario: string; 
	stock: number; 
	unidades_orden: number; 
	stock_minimo: number; 
	estatus: number; 
	created_by: number;

}