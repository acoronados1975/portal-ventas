export interface VistaReporteGeneralVentasInterface {
    id_venta: number;
    numero_cuenta: string;
    folio: string;
    nombre_cliente: string;
    pagos_hoy: number;
    pagos_hace_1_dia: number;
    pagos_hace_2_dias: number;
    pagos_hace_3_dias: number;
    pagos_hace_4_dias: number;
    pagos_hace_5_dias: number;
    pagos_hace_6_dias: number;
    pagos_hace_7_dias: number;
    pagos_hace_8_dias: number;
    pagos_hace_9_dias: number;
    total_venta_calculado: number;
    monto_que_debio_pagar_a_la_fecha: number;
    pagos_realizados_total: number;
    saldo: number;
}