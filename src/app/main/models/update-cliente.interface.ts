export interface UpdateCliente {

    id_usuario: number;
    nombre: string;
    apellido_paterno?: string;
    apellido_materno?: string;
    cest_id: number;
    cmun_id: number;
    colo_id: number;
    domicilio: string;
    numero_int: string;
    numero_ext: string;
    cp: string;
    telefono: string;
    whatsapp: string;
    email: string;
    password: string;
    rfc: string;
    curp: string;
    update_by: number;
    id_estatus: number;
}