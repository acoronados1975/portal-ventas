
export interface createPaymentI{
	id_usuario: number;
    id_cliente: number;
    amount: number;
    payment_date: string;
    tipo_pago: string;
    estatus: number;
    created_by: number;
    id_paymethod: number;
    id_venta: number;
    fecha: string;
    id_pago: number;
}