export interface ComparativaSemanal {
    semana_label: string;
    fecha_inicio: string;
    fecha_fin: string;
    pago_esperado: number;
    monto_recibido: number;
    diferencia: number;
}