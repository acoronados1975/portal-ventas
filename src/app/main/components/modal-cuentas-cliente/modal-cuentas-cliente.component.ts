import { Component, ViewChild, OnInit, Input, ViewEncapsulation, ElementRef } from '@angular/core';
import { Validators, UntypedFormGroup, UntypedFormBuilder, } from '@angular/forms';
import { NgbModal, ModalDismissReasons, NgbDate } from '@ng-bootstrap/ng-bootstrap';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { ApiService } from 'app/servicios/api.service';
import { ToastrService } from 'ngx-toastr';
import { CurrencyPipe } from '@angular/common';
import Swal from 'sweetalert2';
import { PermissionService } from 'app/core/services/permission.service';

@Component({
  selector: 'app-modal-cuentas-cliente',
  templateUrl: './modal-cuentas-cliente.component.html',
  styleUrls: ['./modal-cuentas-cliente.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class ModalCuentasClienteComponent implements OnInit {

  @Input() modal_title;

  public ReactiveCuentaForm: UntypedFormGroup;
  public ReactiveCuentaFormSubmitted = false;
  public selectBasicLoading = false;
  public edit: boolean = false;
  public errormessage = '';
  public errorclass = '';
  public editdata: any;
  public id_cuenta = 0;
  public employee: any;
  public clientes = [];
  public formattedAmount;
  public texto: string = '';

  constructor(private modalService: NgbModal, private service: ApiService, private toastr: ToastrService, private formBuilder: UntypedFormBuilder, private currencyPipe: CurrencyPipe, public permissionService: PermissionService) { }


  // getter for easy access to form fields
  get ReactiveBDForm() {
    return this.ReactiveCuentaForm.controls;
  }

  @ViewChild('content') modalCuentas!: ElementRef;



  LoadEditData(item: any) {
    this.open();
    this.modal_title = "Actualizar datos de la cuenta.";
    this.edit = true;
    this.id_cuenta = item.id_cuenta;

    this.ReactiveCuentaForm.setValue(
      {
        folio: item.folio,
        numero_cuenta: item.numero_cuenta,
        limite_credito: item.limite_credito,
        clienteIdUsuario: item.cliente.id_usuario
      });
  }


  Clearform() {

    this.ReactiveCuentaForm.reset();
    this.ReactiveCuentaFormSubmitted = false;

  }

  open() {
    this.Clearform();
    this.edit = false;
    this.modal_title = "Nueva cuenta";
    this.modalService.open(this.modalCuentas, {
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

  toastrErrorMss(mss: string) {
    this.toastr.error('👋 ' + mss, 'Danger!', {
      toastClass: 'toast ngx-toastr',
      closeButton: true
    });
  }

  public findInvalidControls() {
    const invalid = [];
    const controls = this.ReactiveCuentaForm.controls;
    for (const name in controls) {
      if (controls[name].invalid) {
        invalid.push(name);
      }
    }
    return invalid;
  }

  ReactiveBDFormOnSubmit() {
    this.ReactiveCuentaFormSubmitted = true;
    //console.log(this.findInvalidControls());
    // stop here if form is invalid
    if (this.ReactiveCuentaForm.invalid) {
      return;
    }


    if (this.edit) {
      this.service.updateCuenta(this.id_cuenta, this.ReactiveCuentaForm.value, this.employee.id_usuario)
        .subscribe({
          next: response => {
            this.toastrInfoMs('El registro: ' + response.folio + ' se actualizó correctamente');
            this.modalService.dismissAll();
          }, error: error => {
            console.log('Error:' + JSON.stringify(error));
          }
        }
        );
    } else {
      this.service.createCuenta(this.ReactiveCuentaForm.value, this.employee.id_usuario)
        .subscribe({
          next: response => {
            this.toastrInfoMs('El registro: ' + response.folio + ' se agregó correctamente');
            this.modalService.dismissAll();
          }, error: error => {
            console.log('Error:' + JSON.stringify(error));
          }
        }
        );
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



  verificarDatos(element: any, type: number) {
    /* 
      1: Correo.
      2: Número de empleado.
      3: RFC.
      4: CURP.
    */
    switch (type) {
      case 1: {
        if (element.length > 4)
          this.service
            .verificaFolio(element)
            .subscribe({
              next: response => {
                if (response.length > 0) {
                  this.ReactiveCuentaForm.controls['folio'].patchValue('');
                  this.toastrErrorMss('El folio: ' + response[0].folio + ' ya está activo!');

                }

              }
            }
            );
        break;
      }
      case 2: {
        if (element.length > 4)
          this.service
            .verificaCuenta(element)
            .subscribe({
              next: response => {
                if (response.length > 0) {
                  this.ReactiveCuentaForm.controls['numero_cuenta'].patchValue('');
                  this.toastrErrorMss('La cuenta ' + response[0].numero_cuenta + ' ya está activa!');

                }

              }
            }
            );
        break;
      }
      default: {
        break;
      }
    }


  }



  transformAmount(element) {
    this.formattedAmount = this.currencyPipe.transform(element.target.value.replace('$', '').replace(',', ''), '$', undefined, '1.2-2');
    element.target.value = this.formattedAmount;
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

  private mensaje(html: string) {
    Swal.fire({
      title: 'Alerta!',
      html: html,
      confirmButtonText: 'Aceptar',
      customClass: { confirmButton: 'btn btn-primary' }
    })

  }


  ngOnInit(): void {

    this.employee = JSON.parse(localStorage.getItem('currentUserStore'));
    this.loadClientes();

    // Reactive form initialization
    this.ReactiveCuentaForm = this.formBuilder.group(
      {
        folio: ['', Validators.required],
        numero_cuenta: ['', Validators.required],
        limite_credito: ['', Validators.required],
        clienteIdUsuario: ['', Validators.required],
      }
    );
  }


}
