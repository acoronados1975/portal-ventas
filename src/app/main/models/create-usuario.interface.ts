export interface CreateUsuario {
  nombre: string;
  primer_apellido: string;
  segundo_apellido?: string;
  email: string;
  password?: string;
  phoneNumber?: string;
  avatarId?: number;
  id_estatus?: number; // normalmente 1 por default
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
}