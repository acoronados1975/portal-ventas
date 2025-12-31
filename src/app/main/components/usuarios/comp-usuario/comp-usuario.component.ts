import { Component, ElementRef, Input, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { repeaterAnimation } from '../../repeater.animation';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { UntypedFormBuilder, UntypedFormGroup, Validators, AbstractControl, ValidatorFn } from '@angular/forms';
import { ApiService } from 'app/servicios/api.service';
import { Subject } from 'rxjs';
import { optionalPasswordValidator } from 'app/validators/validators';
import { PermissionService } from 'app/core/services/permission.service';

@Component({
  selector: 'app-comp-usuario',
  templateUrl: './comp-usuario.component.html',
  styleUrls: ['./comp-usuario.component.scss'],
  animations: [repeaterAnimation],
  encapsulation: ViewEncapsulation.None
})
export class CompUsuarioComponent implements OnInit {
  public ReactiveEmpDetailsForm: UntypedFormGroup;
  private _unsubscribeAll: Subject<any>;
  public isSelectVisible: boolean = false;
  public selectBasicLoading = false;
  @Input() modal_title;
  public edit: boolean = false;
  public id_user = 0;
  public usuarios = [];
  public ReactiveUDFormSubmitted = false;
  public roles = [];
  public currentUser: any;
  public estado: boolean = true;

  public estatus = [{ "id_estatus": 0, "estatus": "Inactivo" }, { "id_estatus": 1, "estatus": "Activo" }];

  constructor(private modalService: NgbModal,
    private service: ApiService,
    private toastr: ToastrService,
    private formBuilder: UntypedFormBuilder, public permissionService: PermissionService) {
    this._unsubscribeAll = new Subject();

  }



  // getter for easy access to form fields
  get ReactiveUDForm() {
    return this.ReactiveEmpDetailsForm.controls;
  }

  @ViewChild('content') compUsers!: ElementRef;


  open() {
    this.Clearform();
    this.edit = false;
    this.modal_title = "Nuevo usuario";


    // Establece validación obligatoria para el password
    this.ReactiveEmpDetailsForm.get('password').setValidators([
      Validators.required,
      optionalPasswordValidator()
    ]);
    this.ReactiveEmpDetailsForm.get('password').updateValueAndValidity();

    this.modalService.open(this.compUsers, {
      ariaLabelledBy: 'modal-basic-title',
      centered: true,
      size: 'lg'
    }).result.then((result) => { }, (reason) => { });
  }


  Clearform() {
    this.isSelectVisible = true;

    this.ReactiveEmpDetailsForm.reset();
    this.ReactiveUDFormSubmitted = false;
  }


  // Correcto
  toastrSuccess() {
    this.toastr.success('El registro se ha guardado correctamente.', 'Correcto!', {

      closeButton: true
    });
  }

  // Correcto
  toastrInfo() {
    this.toastr.info('El registro se han actualizado correctamente.', 'Correcto!', {

      closeButton: true
    });
  }

  // Warning
  toastrWarning() {
    this.toastr.warning('Ha ocurrido un error en la solictud!.', 'Warning!', {

      closeButton: true
    });
  }


  // Correcto
  toastrInfoMs(ms: string) {
    this.toastr.info(ms, 'Correcto!', {

      closeButton: true
    });
  }

  keyPressNumbers(event) {
    var charCode = (event.which) ? event.which : event.keyCode;
    // Only Numbers 0-9
    if (charCode != 44 && charCode != 46 && charCode > 31
      && (charCode < 48 || charCode > 57)) {
      event.preventDefault();
      return false;
    } else {
      return true;
    }
  }

  LoadEditData(item: any) {

    this.open();

    if (item.id_estatus == 1) {
      this.estado = true;

      // ❌ No requerido
      this.ReactiveEmpDetailsForm.get('id_estatus')?.clearValidators();
      this.ReactiveEmpDetailsForm.get('id_estatus')?.updateValueAndValidity();
    } else {
      this.estado = false;

      // ✅ Hacer obligatorio
      this.ReactiveEmpDetailsForm.get('id_estatus')?.setValidators([Validators.required]);
      this.ReactiveEmpDetailsForm.get('id_estatus')?.updateValueAndValidity();
    }

    this.modal_title = "Actualizar datos usuario.";
    this.edit = true;
    this.id_user = item.id_usuario;

    this.ReactiveEmpDetailsForm.setValue({
      nombre: item.nombre,
      apellido_paterno: item?.primer_apellido,
      apellido_materno: item?.segundo_apellido,
      telefono: item?.telefono,
      whatsapp: item?.whatsapp,
      email: item?.email,
      id_rol: item?.roles?.id_rol || null,
      id_estatus: item?.id_estatus || 0,
      password: ''
    });

    // Hace el password opcional
    this.ReactiveEmpDetailsForm.get('password').setValidators([
      optionalPasswordValidator()
    ]);
    this.ReactiveEmpDetailsForm.get('password').updateValueAndValidity();
  }



  ReactiveUDFormOnSubmit() {
    this.ReactiveUDFormSubmitted = true;

    if (this.ReactiveEmpDetailsForm.invalid) {
      this.ReactiveEmpDetailsForm.markAllAsTouched();
      return;
    }

    if (this.edit) {
      this.service.updateUser(this.id_user, this.ReactiveEmpDetailsForm.value, this.currentUser.id)
        .subscribe({
          next: response => {

            this.toastrInfoMs(response['message']);
            this.modalService.dismissAll();
          }, error: error => {
            console.log('Error:' + JSON.stringify(error));
          }

        }
        );
    } else {
      this.service.createUser(this.ReactiveEmpDetailsForm.value, this.currentUser.id_usuario)
        .subscribe({
          next: response => {

            this.toastrInfoMs(response['message']);
            this.modalService.dismissAll();
          }, error: error => {
            console.log('Error:' + JSON.stringify(error));
          }
        }
        );
    }


  }


  private loadRoles() {
    this.selectBasicLoading = true;
    this.service.getAllRoles()
      .subscribe({
        next: response => {
          this.roles = response;
          this.selectBasicLoading = false;
        }, error: error => {
          console.log('Error:' + JSON.stringify(error));
        }
      });
  }




  ngOnInit(): void {

    this.currentUser = JSON.parse(localStorage.getItem('currentUserStore'));

    this.loadRoles();

    this.ReactiveEmpDetailsForm = this.formBuilder.group({
      nombre: ['', Validators.required],
      apellido_paterno: ['', Validators.required],
      apellido_materno: [''],
      telefono: ['', [Validators.required]],
      whatsapp: ['', [Validators.required]],
      email: ['', [Validators.required]],
      id_rol: ['', [Validators.required]],
      id_estatus: [''], // validadores se agregarán dinámicamente
      password: [''] // validadores se agregarán dinámicamente
    });



  }

}

