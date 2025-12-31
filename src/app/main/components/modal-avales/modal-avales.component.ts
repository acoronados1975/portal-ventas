import { Component, ElementRef, Input, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { repeaterAnimation } from '../repeater.animation';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { ApiService } from 'app/servicios/api.service';
import { UpdateCliente, UsuariosI } from '../../models';
import Swal from 'sweetalert2';
import { BeforeOpenEvent } from '@sweetalert2/ngx-sweetalert2';
import { PermissionService } from 'app/core/services/permission.service';

@Component({
  selector: 'app-modal-avales',
  templateUrl: './modal-avales.component.html',
  styleUrls: ['./modal-avales.component.scss'],
  animations: [repeaterAnimation],
  encapsulation: ViewEncapsulation.None
})
export class ModalAvalesComponent implements OnInit {
  public ReactiveEmpDetailsForm: UntypedFormGroup;
  private _unsubscribeAll: Subject<any>;
  public isSelectVisible: boolean = false;
  public selectBasicLoading = false;
  @Input() modal_title;
  public edit: boolean = false;
  public id_aval = 0;
  public estados = [];
  public usuarios = [];
  public municipios: any;
  public colonias: any;
  public rfcPattern = "^(([A-Z]|[a-z]){4})([0-9]{6})((([A-Z]|[a-z]|[0-9]){3}))";
  public curpPatter = "^[A-Z]{1}[AEIOU]{1}[A-Z]{2}[0-9]{2}(0[1-9]|1[0-2])(0[1-9]|1[0-9]|2[0-9]|3[0-1])[HM]{1}(AS|BC|BS|CC|CS|CH|CL|CM|DF|DG|GT|GR|HG|JC|MC|MN|MS|NT|NL|OC|PL|QT|QR|SP|SL|SR|TC|TS|TL|VZ|YN|ZS|NE)[B-DF-HJ-NP-TV-Z]{3}[0-9A-Z]{1}[0-9]{1}$";
  public ReactiveUDFormSubmitted = false;
  public currentUserStore: UsuariosI;
  private timerInterval: any;
  public clientes = [];
  public employee: any;


  constructor(private modalService: NgbModal,
    private service: ApiService,
    private toastr: ToastrService,
    private formBuilder: UntypedFormBuilder, public permissionService: PermissionService) {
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


  private loadClientes() {
    this.selectBasicLoading = true;
    this.service.getFilterUsers([1])
      .subscribe({
        next: response => {
          this.clientes = response;
          this.selectBasicLoading = false;
        }, error: error => {
          console.log('Error:' + JSON.stringify(error));
        }
      });
  }



  LoadEditData(item: any) {
    this.open();
    this.modal_title = "Actualizar datos cliente.";
    this.edit = true;
    this.id_aval = item.id_aval;

    this.ReactiveEmpDetailsForm.setValue(
      {
        nombre: item.nombre,
        primer_apellido: item.primer_apellido,
        segundo_apellido: item.segundo_apellido,
        relacion: item.relacion,
        telefono: item?.telefono,
        direccion: item?.direccion,
        id_usuario: item.cliente.id_usuario,
      });

  }


  ReactiveUDFormOnSubmit() {
    this.ReactiveUDFormSubmitted = true;

    if (this.ReactiveEmpDetailsForm.invalid) {
      return;
    }

    if (this.edit) {
      this.service.updateAval(this.id_aval, this.ReactiveEmpDetailsForm.value, this.employee.id_usuario)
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
      this.service.createAval(this.ReactiveEmpDetailsForm.value, this.employee.id_usuario)
        .subscribe({
          next: response => {
            console.log('Respuesta:', response);
            this.toastrSuccess();
            this.modalService.dismissAll();
          },
          error: err => {
            console.log('Error:' + JSON.stringify(err));
            this.toastrError('No fue posible registrar el aval, revise los datos.');
            //this.error_message(err);
          }
        });
    }

  }


  error_message(message: any) {

    const errorResponse = message;
    console.log(errorResponse?.error?.error);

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

    this.employee = JSON.parse(localStorage.getItem('currentUserStore'));
    this.loadClientes();
    this.ReactiveEmpDetailsForm = this.formBuilder.group(
      {
        nombre: ['', Validators.required],
        primer_apellido: ['', Validators.required],
        segundo_apellido: ['', ''],
        relacion: ['', [Validators.required]],
        telefono: ['', Validators.required],
        direccion: ['', Validators.required],
        id_usuario: ['', Validators.required],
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
