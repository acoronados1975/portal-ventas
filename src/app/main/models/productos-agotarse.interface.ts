export interface ProductosPorAgotarse {
  id_producto: number;
  nombre_producto: string;
  descripcion_producto: string;
  cantidad_por_unidad: string;
  precio_unitario: number;
  stock: number;
  unidades_orden: number;
  stock_minimo: number;
  estatus: number;
  id_brand: number;
  brand_nombre: string;
  cantidad_a_ordenar: number;
}
