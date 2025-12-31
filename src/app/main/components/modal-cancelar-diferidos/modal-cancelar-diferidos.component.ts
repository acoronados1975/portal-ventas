import { Component, ViewChild, OnInit, Input, ViewEncapsulation, ElementRef } from '@angular/core';
import { Validators, UntypedFormGroup, UntypedFormBuilder, } from '@angular/forms';
import { NgbModal, ModalDismissReasons, NgbDate } from '@ng-bootstrap/ng-bootstrap';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { ApiService } from 'app/servicios/api.service';
import { ToastrService } from 'ngx-toastr';
import { PermissionService } from 'app/core/services/permission.service';

@Component({
  selector: 'app-modal-cancelar-diferidos',
  templateUrl: './modal-cancelar-diferidos.component.html',
  styleUrls: ['./modal-cancelar-diferidos.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class ModalCancelarDiferidosComponent implements OnInit {

  @Input() modal_title;

  public ReactiveCancelForm: UntypedFormGroup;
  public ReactiveCancelFormSubmitted = false;
  public edit: boolean = false;
  public errormessage = '';
  public errorclass = '';
  public editdata: any;
  public id_venta = 0;
  public employee: any;
  public items = [];
  public pagos = [];

  constructor(private modalService: NgbModal, private service: ApiService, private toastr: ToastrService, private formBuilder: UntypedFormBuilder, public permissionService: PermissionService) { }


  // getter for easy access to form fields
  get ReactiveBDForm() {
    return this.ReactiveCancelForm.controls;
  }

  @ViewChild('content') modalBrand!: ElementRef;


  Clearform() {
    this.ReactiveCancelForm.reset();
    this.ReactiveCancelFormSubmitted = false;
  }

  open(item: any) {


    this.Clearform();
    this.items = item;

    this.id_venta = item.id_venta;
    this.modal_title = "Cancelar pagos diferidos";
    this.modalService.open(this.modalBrand, {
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


  getPagoMasCercanoHoy(): number | null {
    if (!this.pagos || this.pagos.length === 0) {
      return null;
    }

    const hoy = new Date();
    let diferenciaMinima = Number.POSITIVE_INFINITY;
    let indiceMasCercano = null;

    this.pagos.forEach((pago, index) => {
      if (pago.fecha_pago) {
        const fechaPago = new Date(pago.fecha_pago);
        const diff = Math.abs(fechaPago.getTime() - hoy.getTime());
        if (diff < diferenciaMinima) {
          diferenciaMinima = diff;
          indiceMasCercano = index;
        }
      }
    });

    return indiceMasCercano;
  }

  public findInvalidControls() {
    const invalid = [];
    const controls = this.ReactiveCancelForm.controls;
    for (const name in controls) {
      if (controls[name].invalid) {
        invalid.push(name);
      }
    }
    return invalid;
  }

  ReactiveBDFormOnSubmit() {
    this.ReactiveCancelFormSubmitted = true;

    if (this.ReactiveCancelForm.invalid) {
      return;
    }

    this.service.cancelPagosDiferidos(this.id_venta, this.ReactiveCancelForm.value, this.employee.id_usuario)
      .subscribe({
        next: response => {
          this.toastrInfoMs('El registro se actualizó correctamente');
          this.modalService.dismissAll();
        }, error: error => {
          console.log('Error:' + JSON.stringify(error));
        }
      }
      );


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


  ngOnInit(): void {

    this.employee = JSON.parse(localStorage.getItem('currentUserStore'));

    // Reactive form initialization
    this.ReactiveCancelForm = this.formBuilder.group(
      {
        motivo: ['', Validators.required],

      }
    );
  }


}

