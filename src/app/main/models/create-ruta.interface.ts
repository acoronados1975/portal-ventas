export interface createRutaI {
  nombre: string;
  descripcion: string;
  cest_id: number;
  cmun_id: number; 
  colonias: number[]; 
  estatus?: number; 
  created_by?: number; 
}