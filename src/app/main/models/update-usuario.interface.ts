export interface UpdateUsuario {
  id_usuario: number;  
  nombre?: string;
  apellido_paterno?: string;
  apellido_materno?: string;
  email?: string;
  password?: string;
  phoneNumber?: string;
  avatarId?: number;
  id_estatus?: number;
  rfc?: string;
  curp?: string;
  cest_id?: number;
  cmun_id?: number;
  colo_id?: number;
  domicilio?: string;
  numero_int?: string;
  numero_ext?: string;
  cp?: string;
  telefono?: string;
  whatsapp?: string;
  perfil?: string;
  id_rol?: number;
  created_by?: number;
  update_by?: number;  
}