export interface Aval {
  id_aval: number;
  nombre: string;
  apellido: string;
  telefono: string;
  direccion: string;
  relacion: string;
  estatus: number;
  created_by: number;
  created_at: string;   // o Date si lo parseas
  update_by?: number;
  updated_at?: string;  // o Date
  delete_by?: number;
  deleteAt?: string;    // o Date
  clienteIdUsuario: number;

  cliente: ClienteUsuario; // relación con el usuario
}

export interface ClienteUsuario {
  id_usuario: number;
  nombre: string;
  primer_apellido: string;
  segundo_apellido?: string;
  perfil: string;
}
