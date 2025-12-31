import { Component, ViewChild, OnInit, Input, ViewEncapsulation, ElementRef } from '@angular/core';
import { Validators, UntypedFormGroup, UntypedFormBuilder, } from '@angular/forms';
import { NgbModal, ModalDismissReasons, NgbDate } from '@ng-bootstrap/ng-bootstrap';
import {
  ColumnMode,
  DatatableComponent,
  SelectionType,
} from "@swimlane/ngx-datatable";
import { FlatpickrOptions } from 'ng2-flatpickr';
import { ApiService } from 'app/servicios/api.service';
import { ToastrService } from 'ngx-toastr';
import { CurrencyPipe } from '@angular/common';

@Component({
  selector: 'app-modal-concepto',
  templateUrl: './modal-concepto.component.html',
  styleUrls: ['./modal-concepto.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class ModalConceptoComponent implements OnInit {

  @Input() modal_title;

  public ReactivePaymentForm: UntypedFormGroup;
  public ReactivePaymentFormSubmitted = false;
  public edit: boolean = false;
  public errormessage = '';
  public errorclass = '';
  public editdata: any;
  public id_venta: number;
  public id_concepto: number;
  public editarConcepto: boolean = false;
  public employee: any;
  public selectBasicLoading = false;
  public cuentas = [{ id_venta: '', fecha: '', id_cuenta: '', cuenta_folio: '' }];
  public clientes = [];
  public pagos = [];
  public conceptos = [];
  public resultado = [];
  public payments = [];
  public ventaDetalle: any;
  public subtotal: number = 0;
  public iva: string = '0';
  public total: string = '0';
  public venta: any;
  public total_abonos: number = 0.0;
  public diferencia: string = '0';
  public clase: string;
  public limpio: string;
  public numero: number;
  public ColumnMode = ColumnMode;
  public SelectionType = SelectionType;


  tipoConceptoOptions = [
    { value: 'cargo', label: 'Cargo' },
    { value: 'bonificacion', label: 'Bonificación' }
  ];


  constructor(private modalService: NgbModal, private service: ApiService, private toastr: ToastrService, private formBuilder: UntypedFormBuilder, private currencyPipe: CurrencyPipe) { }
  // getter for easy access to form fields
  get ReactiveBDForm() {
    return this.ReactivePaymentForm.controls;
  }

  @ViewChild('content') modalBrand!: ElementRef;


  Clearform() {
    this.pagos = [];
    this.payments = [];
    this.ReactivePaymentForm.reset();
    this.ReactivePaymentFormSubmitted = false;
    this.pagos = [];
    this.payments = [];
    this.total_abonos = 0;
    this.limpio = '';
    this.numero = 0;
    this.total = "0";
    this.venta = [];
    this.ventaDetalle = [];
    this.subtotal = 0;
    this.iva = '';
    this.diferencia = '';
    this.id_venta = 0;
    this.editarConcepto = false;
  }

  open(item: any) {

    this.Clearform();
    this.venta = item;
    this.edit = false;
    this.modal_title = "Nuevo Cargo / Bonificación";
    this.modalService.open(this.modalBrand, {
      ariaLabelledBy: 'modal-basic-title',
      centered: true,
      size: 'xl'
    }).result.then((result) => {
    }, (reason) => {
    });


    this.id_venta = this.venta.id_venta;
    this.loadConceptos(this.id_venta);

    this.ventaDetalle = this.venta['ventaDetalle'];

    this.subtotal = this.ventaDetalle.reduce((acc, element) => {
      return acc + ((Number(element.precio_unitario) * Number(element.cantidad)) - Number(element.descuento));
    }, 0);


    this.payments = this.venta['payment'].reduce((acc, pago) => {
      acc.push({
        amount: pago.amount,
        fecha: pago.fecha,
        paymentMethod: pago.paymentMethod.nombre,
        payment_date: pago.payment_date,
        cobrador: pago.cobrador.fullName,
        tipo_pago: pago.tipo_pago
      });
      return acc;
    }, [] as {
      amount: string;
      fecha: string;
      paymentMethod: string;
      payment_date: string;
      cobrador: string | null;
      tipo_pago: string;
    }[]);

    this.total_abonos = this.payments.reduce((acc, pago) => acc + Number(pago.amount), 0);

    this.pagos = this.venta['pagosDiferido'];

    this.iva = this.currencyPipe.transform((Number(this.subtotal) * (this.venta['iva'] / 100)), '$', undefined, '1.2-2');
    this.total = this.currencyPipe.transform((Number(this.subtotal) + (Number(this.subtotal) * (this.venta['iva'] / 100))), '$', undefined, '1.2-2');
    this.diferencia = this.currencyPipe.transform((Number(this.subtotal) + (Number(this.subtotal) * (this.venta['iva'] / 100))) - this.total_abonos, '$', undefined, '1.2-2');
    this.limpio = this.diferencia;
    this.numero = parseFloat(this.limpio.replace(/[^\d.-]/g, ''));

    if (this.numero < 0) {
      this.clase = "p-3 mb-2 bg-success text-white";
    } else if (this.numero > 0) {
      this.clase = "p-3 mb-2 bg-primary text-white";
    } else {
      this.clase = "p-3 mb-2 bg-secondary text-white";
    }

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

    toastrDelete() {
    this.toastr.success(
      "El registro se ha eliminado correctamente.",
      "Correcto!",
      {
        closeButton: true,
      }
    );
  }

  public findInvalidControls() {
    const invalid = [];
    const controls = this.ReactivePaymentForm.controls;
    for (const name in controls) {
      if (controls[name].invalid) {
        invalid.push(name);
      }
    }
    return invalid;
  }

  private loadConceptos(id_venta: number) {
    this.selectBasicLoading = true;
    this.service.getConceptosVenta(id_venta)
      .subscribe({
        next: response => {
          this.conceptos = response;
          this.selectBasicLoading = false;
        }, error: error => {
          console.log('Error:' + JSON.stringify(error));
        }
      });
  }

  ReactiveBDFormOnSubmit() {
    this.ReactivePaymentFormSubmitted = true;
    if (this.ReactivePaymentForm.invalid) {
      return;
    }

    if (this.editarConcepto) {

      this.service.updateVentaConcepto(
        this.ReactivePaymentForm.value,
        this.id_concepto,
        this.employee.id_usuario,
        this.id_venta
      ).subscribe({
        next: response => {
          this.toastrInfoMs('El registro se actualizó correctamente');
          this.modalService.dismissAll();
        },
        error: error => {
          console.log('Error:' + JSON.stringify(error));
        }
      });



    } else {
      this.service.createVentaConcepto(this.ReactivePaymentForm.value, this.employee.id_usuario, this.id_venta)
        .subscribe({
          next: response => {
            this.toastrInfoMs('El registro se agregó correctamente');
            this.modalService.dismissAll();
          }, error: error => {
            console.log('Error:' + JSON.stringify(error));
          }
        }
        );
    }


  }


  onSelect($event) {
    if ($event != null || $event != undefined) {
      this.ReactivePaymentForm.get('id_venta').reset();
      this.loadCuentas($event.id_usuario);
    }
  }


  calcular(detail: any) {
    const subtotal = ((Number(detail.precio_unitario) * Number(detail.cantidad)) - Number(detail.descuento));
    return this.currencyPipe.transform(Number(subtotal), '$', undefined, '1.2-2');
  }


  editConcepto(item: any) {
    this.editarConcepto = true;
    this.id_concepto = item.id_concepto;
    const date = new Date(item.concepto_date);
    const formattedDate = date.toISOString().split('T')[0];

    this.ReactivePaymentForm.controls["tipo"].patchValue(item.tipo);
    this.ReactivePaymentForm.controls["monto"].patchValue(item.monto);
    this.ReactivePaymentForm.controls["descripcion"].patchValue(item.descripcion);
    this.ReactivePaymentForm.controls['concepto_date'].patchValue(formattedDate);

  }


  deleteConcepton(id_concepto: number) {
    if (confirm("Deseas eliminar el registro seleccionado?")) {
      this.service.deleteConcepto(id_concepto, this.employee.id_usuario)
        .subscribe({
          next: (result) => {
            setTimeout(() => {
              this.toastrDelete();
              this.loadConceptos(this.id_venta);
            }, 700);
          }

        });
    }
  }

  public loadCuentas(id: number) {
    this.cuentas = [];
    this.selectBasicLoading = true;
    this.service.cuentasCliente(id, [1])
      .subscribe({
        next: response => {

          this.resultado = response.reduce((acc, venta) => {
            const fechaFormateada = venta.fecha
              ? new Date(venta.fecha).toLocaleDateString('es-MX', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
              })
              : null;

            acc.push({
              id_venta: venta.id_venta,
              fecha: fechaFormateada,
              id_cuenta: venta.id_cuenta,
              cuenta_folio:
                venta.cuentaCliente.cuenta_folio +
                ' Folio venta: ' +
                venta.id_venta +
                ' Fecha de venta: ' +
                (fechaFormateada ?? 'N/A')
            });
            return acc;
          }, [] as { id_venta: number; fecha: string | null; id_cuenta: number; cuenta_folio: string }[]);

          this.selectBasicLoading = false;
        }, error: error => {
          console.log('Error:' + JSON.stringify(error));
        }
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



  ngOnInit(): void {

    this.employee = JSON.parse(localStorage.getItem('currentUserStore'));
    this.ReactivePaymentForm = this.formBuilder.group(
      {
        tipo: ['', Validators.required],
        monto: [
          '',
          [
            Validators.required,
            Validators.pattern(/^[0-9]+(\.[0-9]{1,2})?$/), // número decimal con máximo 2 decimales
            Validators.min(0.01), // mayor a cero
          ],
        ],
        concepto_date: ['', Validators.required],
        descripcion: ['', Validators.required],
      }
    );
  }


}

