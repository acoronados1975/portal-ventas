import { Component, ElementRef, Input, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { repeaterAnimation } from '../../repeater.animation';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { ApiService } from 'app/servicios/api.service';
import { UpdateCliente, UsuariosI } from '../../../models';
import Swal from 'sweetalert2';
import { BeforeOpenEvent } from '@sweetalert2/ngx-sweetalert2';
import { PermissionService } from 'app/core/services/permission.service';

@Component({
  selector: 'app-comp-clientes',
  templateUrl: './comp-clientes.component.html',
  styleUrls: ['./comp-clientes.component.scss'],
  animations: [repeaterAnimation],
  encapsulation: ViewEncapsulation.None
})
export class CompClientesComponent implements OnInit {
  public ReactiveEmpDetailsForm: UntypedFormGroup;
  private _unsubscribeAll: Subject<any>;
  public isSelectVisible: boolean = false;
  public selectBasicLoading = false;
  @Input() modal_title;
  public edit: boolean = false;
  public id_usuario = 0;
  public estados = [];
  public usuarios = [];
  public municipios: any;
  public colonias: any;
  public rfcPattern = "^(([A-Z]|[a-z]){4})([0-9]{6})((([A-Z]|[a-z]|[0-9]){3}))";
  public curpPatter = "^[A-Z]{1}[AEIOU]{1}[A-Z]{2}[0-9]{2}(0[1-9]|1[0-2])(0[1-9]|1[0-9]|2[0-9]|3[0-1])[HM]{1}(AS|BC|BS|CC|CS|CH|CL|CM|DF|DG|GT|GR|HG|JC|MC|MN|MS|NT|NL|OC|PL|QT|QR|SP|SL|SR|TC|TS|TL|VZ|YN|ZS|NE)[B-DF-HJ-NP-TV-Z]{3}[0-9A-Z]{1}[0-9]{1}$";
  public ReactiveUDFormSubmitted = false;
  public currentUserStore: UsuariosI;
  private timerInterval: any;
  public estado: boolean = true;

  public estatus = [{ "id_estatus": 0, "estatus": "Inactivo" }, { "id_estatus": 1, "estatus": "Activo" }];


  constructor(private modalService: NgbModal, public permissionService: PermissionService,
    private service: ApiService,
    private toastr: ToastrService,
    private formBuilder: UntypedFormBuilder) {
    this._unsubscribeAll = new Subject();
    this.currentUserStore = JSON.parse(localStorage.getItem('currentUserStore'));
  }



  // getter for easy access to form fields
  get ReactiveUDForm() {
    return this.ReactiveEmpDetailsForm.controls;
  }

  @ViewChild('content') compCustomers!: ElementRef;


  open() {
    this.Clearform();
    this.isSelectVisible = true;
    this.modal_title = "Nuevo usuario";
    this.modalService.open(this.compCustomers, {
      ariaLabelledBy: 'modal-basic-title',
      centered: true,
      size: 'lg'
    }).result.then((result) => {
    }, (reason) => {
    });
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




  // Error
  toastrError(error: any) {
    this.toastr.error('👋 ' + error + '.', 'Error!', {
      toastClass: 'toast ngx-toastr',
      closeButton: true
    });
  }

  onLoadMunicipio(item: any) {

    if (item != null || item != undefined) {
      this.ReactiveEmpDetailsForm.get('cmun_id').reset();
      this.loadMunicipios(item);
    }
  }


  onLoadColonia(estado: any, municipio: any) {
    if (municipio != null || municipio != undefined) {
      this.ReactiveEmpDetailsForm.get('colo_id').reset();
      this.loadColoniasId(estado, municipio);
    }
  }

  private loadEstados() {
    this.selectBasicLoading = true;
    this.service.getEstados().subscribe(data => {
      this.estados = data;
      this.selectBasicLoading = false;
    });
  }

  public loadMunicipios(id: string) {
    this.selectBasicLoading = true;
    this.service.getMunicipiosbyClave(id).subscribe(data => {
      this.municipios = data;

      this.selectBasicLoading = false;
    });
  }

  private loadColonias(catalog: any) {
    this.selectBasicLoading = true;
    this.service.getColoniasbyClave(catalog.efe_key, catalog.catalog_key).subscribe(data => {
      this.colonias = data;
      this.selectBasicLoading = false;
    });
  }

  private loadColoniasId(estado: string, municipio: string) {
    this.selectBasicLoading = true;
    this.service.getColoniasbyId(estado, municipio).subscribe(data => {
      this.colonias = data;
      this.selectBasicLoading = false;
    });
  }

  onSelect($event) {

    if ($event != null || $event != undefined) {
      this.ReactiveEmpDetailsForm.get('cmun_id').reset();
      this.loadMunicipios($event.catalog_key.trim());
    }
  }


  onSelectCol($event) {
    if ($event != null || $event != undefined) {
      this.ReactiveEmpDetailsForm.get('colo_id').reset();
      this.loadColonias($event);
    }
  }

  getcolonias(element: any) {
    this.colonias = [];

    if (element == '') {
      this.municipios = [];
      this.colonias = [];
      this.estados = [];
      this.ReactiveEmpDetailsForm.controls['colo_id'].reset();
      this.ReactiveEmpDetailsForm.controls['cest_id'].reset();
      this.ReactiveEmpDetailsForm.controls['cmun_id'].reset();

      return;
    }


    this.service
      .getColoniasCp(element)
      .subscribe(data => {

        console.log(data);
        this.colonias = data;
        this.ReactiveEmpDetailsForm.controls['colo_id'].reset();
        this.ReactiveEmpDetailsForm.controls['cest_id'].setValue(Number(data[0]?.c_estado));

        this.service.getMunicipiosbyClave(data[0]?.c_mnpio.trim()).subscribe(data_mun => {
          this.municipios = data_mun;

          console.log(data_mun);
          this.municipios.forEach(
            (element) => {
              if (element.efe_key == data[0]?.c_estado) {
                this.ReactiveEmpDetailsForm.controls['cmun_id'].setValue(element.cmun_id);
                return;
              }
            });
          this.selectBasicLoading = false;
        });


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
    this.modal_title = "Actualizar datos cliente.";
    this.edit = true;
    this.id_usuario = item.id_usuario;
    this.onLoadMunicipio(item.entidad?.catalog_key);

    (item?.municipio?.cmun_id) ? this.onLoadColonia(item.entidad.catalog_key, item.municipio.catalog_key) : this.onLoadColonia(0, 0);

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

    this.ReactiveEmpDetailsForm.setValue(
      {
        nombre: item.nombre,
        primer_apellido: item.primer_apellido,
        segundo_apellido: item.segundo_apellido,
        rfc: item.rfc,
        curp: item.curp,
        email: item.email,
        domicilio: item.domicilio,
        numero_ext: item.numero_ext,
        numero_int: item.numero_int,
        cest_id: item.entidad?.cest_id ?? '',
        cmun_id: item.municipio?.cmun_id ?? '',
        colo_id: item.colonia?.colo_id ?? 0,
        cp: item.cp,
        telefono: item?.telefono,
        whatsapp: item?.whatsapp,
        id_estatus: item?.id_estatus || 0
      });

  }


  ReactiveUDFormOnSubmit() {
    this.ReactiveUDFormSubmitted = true;

    if (this.ReactiveEmpDetailsForm.invalid) {
      return;
    }

    if (this.edit) {
      this.service.updateCustomer(this.id_usuario, this.ReactiveEmpDetailsForm.value, this.currentUserStore.id_usuario)
        .pipe(takeUntil(this._unsubscribeAll))
        .subscribe({
          next: response => {
            console.log('Respuesta:', response);
            this.toastrSuccess();
            this.modalService.dismissAll();
          },
          error: err => {
            console.log('Error:' + JSON.stringify(err));
            this.toastrError('No fue posible actualizar el resgistro, revise los datos.');

          }
        });
    } else {
      this.service.createCustomer(this.ReactiveEmpDetailsForm.value, this.currentUserStore.id_usuario)
        .subscribe({
          next: response => {
            console.log('Respuesta:', response);
            this.toastrSuccess();
            this.modalService.dismissAll();
          },
          error: err => {
            console.log('Error:' + JSON.stringify(err));
            this.toastrError('No fue posible registrar el cliente, revise los datos.');
            //this.error_message(err);
          }
        });
    }

  }


  error_message(message: any) {

    const errorResponse = message;
    console.log(errorResponse?.error?.error);

  }

  private verificarDatosl(element: any, type: number) {
    switch (type) {
      case 1: {
        if (element.length > 5)
          this.service
            .verificaEmail(element)
            .subscribe(data => {
              if (data[0]?.email) {
                this.ReactiveEmpDetailsForm.controls['email'].reset();
                this.mensaje('El correo electrónico: <code>' + element + '</code>' + ' ya está activo!');
              }
              else
                ''
            });
        break;
      }
      case 2: {
        if (element.length > 4)
          break;
      }
      case 3: {
        if (element.length > 12)
          this.service
            .verificaRFC(element, this.id_usuario)
            .subscribe(data => {
              if (data?.rfc) {
                this.ReactiveEmpDetailsForm.controls['rfc'].reset();
                this.toastrError('El RFC del empleado:' + element + ' ya está activo!');
              }
              else
                ''
            });
        break;
      }
      case 4: {
        if (element.length > 17)
          this.service
            .verificaCURP(element, this.id_usuario)
            .subscribe(data => {
              if (data?.curp) {
                this.ReactiveEmpDetailsForm.controls['curp'].reset();
                this.toastrError('La CURP del empleado: ' + element + ' ya está activa!');
              }
              else
                ''
            });
        break;
      }
      default: {
        break;
      }
    }


  }


  private mensaje(html: string) {
    Swal.fire({
      title: 'Alerta!',
      html: html,
      confirmButtonText: 'Aceptar',
      customClass: { confirmButton: 'btn btn-primary' }
    })

  }


  autoCloseBeforeOpen(event: BeforeOpenEvent) {
    Swal.showLoading();

    this.timerInterval = setInterval(function () {
      let timeLeft: HTMLElement = event.modalElement.querySelector('strong');
      timeLeft.textContent = <any>Swal.getTimerLeft();
    }, 100);
  }

  onAutoClose() {
    clearInterval(this.timerInterval);
  }


  ngOnInit(): void {

    this.loadEstados();
    this.ReactiveEmpDetailsForm = this.formBuilder.group(
      {
        nombre: ['', Validators.required],
        primer_apellido: ['', Validators.required],
        segundo_apellido: ['', ''],
        rfc: ['', [Validators.required, Validators.pattern(this.rfcPattern)]],
        curp: ['', [Validators.required, Validators.pattern(this.curpPatter)]],
        email: ['', ''],
        cest_id: ['', [Validators.required]],
        cmun_id: ['', [Validators.required]],
        colo_id: ['', [Validators.required]],
        domicilio: ['', [Validators.required]],
        numero_ext: ['', [Validators.required]],
        numero_int: ['', ''],
        cp: ['', [Validators.required]],
        telefono: ['', Validators.required],
        whatsapp: ['', Validators.required],
        id_estatus: [''], // validadores se agregarán dinámicamente
      }
    );
  }


  get rfc() {
    return this.ReactiveEmpDetailsForm.get('rfc');
  }

  get curp() {
    return this.ReactiveEmpDetailsForm.get('curp');
  }

}
