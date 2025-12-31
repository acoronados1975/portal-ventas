import { Component, OnInit, Input, ViewEncapsulation } from '@angular/core';
import { Validators, UntypedFormGroup, UntypedFormBuilder } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { environment } from 'environments/environment';
import { ApiService } from 'app/servicios/api.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-modal-profile',
  templateUrl: './modal-profile.component.html',
  styleUrls: ['./modal-profile.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class ModalProfileComponent implements OnInit {

  @Input() modal_title;
  @Input() userId: number;

  public ReactiveUserForm: UntypedFormGroup;
  public ReactiveUserFormSubmitted = false;
  public usuario: any;

  // Propiedades para la previsualización del avatar
  public avatarPreview: string | ArrayBuffer | null = null;
  public fileName: string | null = null;

   public urlApi = environment.apiBack;

  constructor(
    public activeModal: NgbActiveModal,
    private formBuilder: UntypedFormBuilder,
    private service: ApiService,
    private toastr: ToastrService
  ) { }

  // Getter para un acceso fácil a los campos del formulario
  get ReactiveBDForm() {
    return this.ReactiveUserForm.controls;
  }

  onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.fileName = file.name;
      const reader = new FileReader();
      reader.onload = e => {
        this.avatarPreview = reader.result;
      };
      reader.readAsDataURL(file);
    } else {
      this.fileName = null;
      this.avatarPreview = null;
    }
  }

  ReactiveBDFormOnSubmit() {
    this.ReactiveUserFormSubmitted = true;
    if (this.ReactiveUserForm.invalid) {
        return;
    }

    const fileInput = document.getElementById('avatarId') as HTMLInputElement;
    const file = fileInput.files[0];

    const formData = new FormData();
    formData.append('nombre', this.ReactiveUserForm.get('nombre').value);
    formData.append('primer_apellido', this.ReactiveUserForm.get('primer_apellido').value);
    formData.append('segundo_apellido', this.ReactiveUserForm.get('segundo_apellido').value);
    formData.append('telefono', this.ReactiveUserForm.get('telefono').value);
    formData.append('whatsapp', this.ReactiveUserForm.get('whatsapp').value);
    formData.append('rfc', this.ReactiveUserForm.get('rfc').value);
    formData.append('curp', this.ReactiveUserForm.get('curp').value);

    if (file) {
        formData.append('avatar', file, file.name);
    }

    // Aquí está la corrección: el objeto de suscripción completo
    this.service.updateProfile(this.usuario.id_usuario, formData).subscribe({
        next: (response) => {
            console.log('Perfil actualizado con éxito:', response);
            // Cierra el modal o muestra un mensaje de éxito.
            this.activeModal.close('perfil actualizado');
            this.toastr.success('Perfil actualizado correctamente.');
        },
        error: (error) => {
            console.error('Error al actualizar el perfil:', error);
            // Muestra un mensaje de error al usuario.
            this.toastr.error('No se pudo actualizar el perfil.', 'Error');
        },
        complete: () => {
            // Este bloque se ejecuta cuando la operación se completa.
            console.log('Operación de actualización completada.');
        }
    });
}

  ngOnInit(): void {
    // Inicializa el formulario inmediatamente para evitar el error de FormGroup
    this.ReactiveUserForm = this.formBuilder.group({
      nombre: ['', Validators.required],
      primer_apellido: ['', Validators.required],
      segundo_apellido: [''],
      telefono: [''],
      whatsapp: [''],
      rfc: [''],
      curp: [''],
    });

    // Llama a la función para cargar los datos del usuario
    this.loadUserData();
  }

  private loadUserData() {
    // Si el userId no se recibe, usa una forma de obtenerlo (como del localStorage)
    const id = this.userId || JSON.parse(localStorage.getItem('currentUserStore'))?.id_usuario;

    if (!id) {
      console.error('No se pudo obtener el ID del usuario.');
      return;
    }

    // Aquí usamos la función getUserId corregida, pasando el ID y los filtros
    this.service.getUserId(id, [1])
      .subscribe({
        next: response => {
          this.usuario = response;
          //console.log('Datos del usuario cargados:', this.usuario);

          // Rellena el formulario con los datos obtenidos
          this.ReactiveUserForm.patchValue({
            nombre: this.usuario.nombre,
            primer_apellido: this.usuario.primer_apellido,
            segundo_apellido: this.usuario.segundo_apellido,
            email: this.usuario.email,
            telefono: this.usuario.telefono,
            whatsapp: this.usuario.whatsapp,
            rfc: this.usuario.rfc,
            curp: this.usuario.curp,
          });

          // Previsualiza el avatar si existe
          if (this.usuario.avatar) {
            // Asegúrate de que esta URL sea la correcta para tu API
            this.avatarPreview =  this.urlApi+`/local-files/${this.usuario.avatarId}`;
          }
        }, 
        error: error => {
          console.error('Error al obtener datos del usuario:', error);
          this.toastr.error('Ocurrió un error al cargar el perfil.', 'Error!');
        }
      });
  }
}