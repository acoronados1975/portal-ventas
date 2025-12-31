import { Component, ViewChild, OnInit, Input, ViewEncapsulation, ElementRef } from '@angular/core';
import { Validators, UntypedFormGroup, UntypedFormBuilder, FormArray, } from '@angular/forms';
import { NgbModal, ModalDismissReasons, NgbDate, NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { ApiService } from 'app/servicios/api.service';
import { ToastrService } from 'ngx-toastr';
import { UpdateRolI } from 'app/main/models/update-rol.interface';
import { createRolI } from 'app/main/models/create-rol.interface';


@Component({
  selector: 'app-modal-roles',
  templateUrl: './modal-roles.component.html',
  styleUrls: ['./modal-roles.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class ModalRolesComponent implements OnInit {

  @Input() modal_title;

  public ReactiveRolForm: UntypedFormGroup;
  public ReactiveRolFormSubmitted = false;
  public edit: boolean = false;
  public errormessage = '';
  public errorclass = '';
  public editdata: any;
  public id_rol = 0;
  public employee: any;
  public permisos = [];

  constructor(private modalService: NgbModal, private service: ApiService, private toastr: ToastrService, private formBuilder: UntypedFormBuilder) { }

  get ReactiveBDForm() {
    return this.ReactiveRolForm.controls;
  }

  get permisosFormArray(): FormArray {
    return this.ReactiveRolForm.get('permisosSeleccionados') as FormArray;
  }



  @ViewChild('content') modalRol!: ElementRef;

  LoadEditData(item: any) {

    this.open();
    this.modal_title = "Actualizar datos del rol.";
    this.edit = true;
    this.id_rol = item.id_rol;

    this.permisosFormArray.clear();
    const permisosIds = item.rel_rol_permiso.map((rel: any) => rel.id_per);

    permisosIds.forEach((id: number) => {
      this.permisosFormArray.push(this.formBuilder.control(id));
    });


    this.ReactiveRolForm.patchValue({
      nombre_rol: item.nombre_rol,
      descripcion: item.descripcion
    });
  }




  Clearform() {

    this.permisosFormArray.clear();
    this.ReactiveRolForm.reset();
    this.ReactiveRolFormSubmitted = false;
  }

  open() {
    this.Clearform();
    this.edit = false;
    this.modal_title = "Nuevo rol";
    this.modalService.open(this.modalRol, {
      ariaLabelledBy: 'modal-basic-title',
      centered: true,
      size: 'lg'
    }).result.then((result) => {
    }, (reason) => {
    });
  }

  public customDateOptions: FlatpickrOptions = {
    altFormat: 'j-m-Y',
    altInput: true
  };

  isDisabled = (date: NgbDate, current: { month: number; year: number }) => date.month !== current.month;

  // Correcto
  toastrSuccess() {
    this.toastr.success('El registro se ha guardado correctamente.', 'Correcto!', {

      closeButton: true
    });
  }

  toastrSuccessMs(ms: string) {
    this.toastr.success(ms, 'Correcto!', {

      closeButton: true
    });
  }

  // Correcto
  toastrInfoMs(ms: string) {
    this.toastr.info(ms, 'Correcto!', {

      closeButton: true
    });
  }

  // Warning
  toastrWarning() {
    this.toastr.warning('Ha ocurrido un error en la solictud!.', 'Warning!', {

      closeButton: true
    });
  }

  public findInvalidControls() {
    const invalid = [];
    const controls = this.ReactiveRolForm.controls;
    for (const name in controls) {
      if (controls[name].invalid) {
        invalid.push(name);
      }
    }
    return invalid;
  }

  onCheckboxChange(event: any, permiso: any) {
    if (event.target.checked) {
      this.permisosFormArray.push(this.formBuilder.control(permiso.id_per));
    } else {
      const index = this.permisosFormArray.controls.findIndex(x => x.value === permiso.id_per);
      if (index !== -1) this.permisosFormArray.removeAt(index);
    }
  }

  buildPermissionsTree(permissions: any[]): any[] {
    // Create a map to easily find permissions by their ID.
    const permissionsMap = new Map(permissions.map(p => [p.id_per, { ...p, children: [] }]));

    // Create separate arrays for each permission type.
    const modules = [];
    const groups = [];
    const actions = [];

    // Categorize each permission into its respective type array.
    permissions.forEach(p => {
      switch (p.tipo) {
        case 'MODULE':
          modules.push(p);
          break;
        case 'GROUP':
          groups.push(p);
          break;
        case 'ACTION':
          actions.push(p);
          break;
      }
    });

    // Build the hierarchy from the bottom up (Actions -> Groups -> Modules).
    // 1. Assign Actions to their parent Groups.
    actions.forEach(action => {
      const parentGroup = permissionsMap.get(action.id_padre);
      if (parentGroup) {
        parentGroup.children.push(action);
      }
    });

    // 2. Assign Groups to their parent Modules.
    groups.forEach(group => {
      const parentModule = permissionsMap.get(group.id_padre);
      if (parentModule) {
        parentModule.children.push(permissionsMap.get(group.id_per)); // Use the object from the map to include its children
      }
    });

    // The final tree is the array of top-level modules.
    return modules.map(m => permissionsMap.get(m.id_per));
  }


  ReactiveBDFormOnSubmit() {
    this.ReactiveRolFormSubmitted = true;

    if (this.ReactiveRolForm.invalid) {
      return;
    }

    const permisosSeleccionados = this.permisosFormArray.value; // ahora es un array [2,3,5]

    if (this.edit) {
      const rolPayload: UpdateRolI = {
        id_rol: this.id_rol,
        nombre_rol: this.ReactiveRolForm.value.nombre_rol,
        descripcion: this.ReactiveRolForm.value.descripcion,
        permisos: permisosSeleccionados,
        update_by: this.employee.id_usuario
      };

      this.service.updateRol(this.id_rol, rolPayload, this.employee.id_usuario)
        .subscribe({
          next: response => {
            this.toastrInfoMs(`El registro: ${response.nombre_rol} se actualizó correctamente`);
            this.modalService.dismissAll();
          },
          error: error => {
            console.log('Error:' + JSON.stringify(error));
          }
        });
    } else {
      const rolPayload: createRolI = {
        nombre_rol: this.ReactiveRolForm.value.nombre_rol,
        descripcion: this.ReactiveRolForm.value.descripcion,
        permisos: permisosSeleccionados, // enviar como array
        estatus: 1,
        created_by: this.employee.id_usuario
      };

      this.service.createRol(rolPayload, this.employee.id_usuario)
        .subscribe({
          next: response => {
            this.toastrInfoMs(`El registro: ${response.nombre_rol} se agregó correctamente`);
            this.modalService.dismissAll();
          },
          error: error => {
            console.log('Error:' + JSON.stringify(error));
          }
        });
    }
  }


  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  private loadPermisos() {
    this.service.getAllPermisos()
      .subscribe({
        next: response => {
          this.permisos = this.buildPermissionsTree(response);
        }, error: error => {
          console.log('Error:' + JSON.stringify(error));
        }
      });
  }




  ngOnInit(): void {

    this.employee = JSON.parse(localStorage.getItem('currentUserStore'));
    this.loadPermisos();

    this.ReactiveRolForm = this.formBuilder.group({
      nombre_rol: ['', Validators.required],
      descripcion: ['', Validators.required], // si quieres guardar descripción
      permisosSeleccionados: this.formBuilder.array([], Validators.required)
    });

  }


}
