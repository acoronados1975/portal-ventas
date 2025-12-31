export interface ProductImageI {
  id_pimage?: number;   // opcional, lo genera el backend
  id_producto: number;
  url: string;
  descripcion?: string;
  is_main: boolean;
  estatus: number;
  created_by?: number;
  createdAt?: Date;
  update_by?: number;
  updatedAt?: Date;
  delete_by?: number;
  deleteAt?: string;
}
