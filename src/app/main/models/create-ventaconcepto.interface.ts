export interface CreateVentaConceptoI {
  id_venta: number;
  tipo: TipoConcepto;  
  concepto_date: string;
  monto: number;
  descripcion?: string; 
}

export enum TipoConcepto {
  CARGO = 'cargo',
  BONIFICACION = 'bonificacion',
}
