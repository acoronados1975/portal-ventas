export interface PaymentsI{

    id_pay: number; 
	fecha: string;
	id_usuario: number; 
	id_cliente: number;
	amount: string; 
	payment_date: string; 
	estatus: number;
	id_paymethod: number; 
	id_venta: number;
	createdAt: string;
}