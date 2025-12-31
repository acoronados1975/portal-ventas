export interface createPagosDiferidosI{
	id_venta: number; 
	fecha_pago: string; 
	tipo_pago: string; 
	monto_abono: number; 
    fecha_primer_pago: string;
    monto_pago: number;
    pagado: boolean;
    fecha_preferente: string;
    dia_preferido: string;
	created_by: number;
}