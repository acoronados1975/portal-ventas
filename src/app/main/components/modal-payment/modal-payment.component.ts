import { Component, ViewChild, OnInit, Input, ViewEncapsulation, ElementRef } from '@angular/core';
import { Validators, UntypedFormGroup, UntypedFormBuilder, } from '@angular/forms';
import { NgbModal, ModalDismissReasons, NgbDate } from '@ng-bootstrap/ng-bootstrap';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { ApiService } from 'app/servicios/api.service';
import { ToastrService } from 'ngx-toastr';
import { CurrencyPipe } from '@angular/common';
import { PermissionService } from 'app/core/services/permission.service';

@Component({
  selector: 'app-modal-payment',
  templateUrl: './modal-payment.component.html',
  styleUrls: ['./modal-payment.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class ModalPaymentComponent implements OnInit {

  @Input() modal_title;

  public ReactivePaymentForm: UntypedFormGroup;
  public ReactivePaymentFormSubmitted = false;
  public edit: boolean = false;
  public errormessage = '';
  public errorclass = '';
  public editdata: any;
  public id_categoria = 0;
  public employee: any;
  public selectBasicLoading = false;
  public cobrador = [];
  public cuentas = [{ id_venta: '', fecha: '', id_cuenta: '', cuenta_folio: '' }];
  public clientes = [];
  public metodos = [];
  public pagos = [];
  public resultado = [];
  public payments = [];
  public ventaDetalle = [];
  public subtotal: number = 0;
  public iva: string = '0';
  public total: string = '0';
  public venta = [];
  public total_abonos: number = 0.0;
  public diferencia: string = '0';
  public clase: string;
  public limpio: string;
  public numero: number;
  public ventas_cuentas = [];
  selectedItem: { id_venta: number, id_cliente: number, cuenta: string } | null = null;

  tipoPagoOptions = [
    { value: 'pago_inicial', label: 'Pago inicial / Enganche' },
    { value: 'pago_recurrente', label: 'Pago recurrente' }
  ];


  constructor(private modalService: NgbModal, private service: ApiService, private toastr: ToastrService, 
    private formBuilder: UntypedFormBuilder, private currencyPipe: CurrencyPipe, public permissionService: PermissionService) { }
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
    this.selectedItem = null;
    this.ReactivePaymentForm.get('id_venta')?.reset();

  }

  open() {
    this.Clearform();
    this.edit = false;
    this.modal_title = "Nuevo pago";
    this.modalService.open(this.modalBrand, {
      ariaLabelledBy: 'modal-basic-title',
      centered: true,
      size: 'xl'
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
    const controls = this.ReactivePaymentForm.controls;
    for (const name in controls) {
      if (controls[name].invalid) {
        invalid.push(name);
      }
    }
    return invalid;
  }

ReactiveBDFormOnSubmit() {
    this.ReactivePaymentFormSubmitted = true;
    
    if (this.ReactivePaymentForm.invalid) {
        console.error('Formulario inválido. Campos erróneos:', this.findInvalidControls());
        return;
    }

    const finalPayload = {
        id_usuario: this.ReactivePaymentForm.get('id_usuario').value,
        id_cliente: this.selectedItem.id_cliente,
        amount: Number(this.ReactivePaymentForm.get('amount').value),
        payment_date: this.ReactivePaymentForm.get('payment_date').value,
        tipo_pago: this.ReactivePaymentForm.get('tipo_pago').value,
        estatus: 1, 
        created_by: this.employee.id_usuario,
        id_paymethod: this.ReactivePaymentForm.get('id_paymethod').value,
        id_venta: this.selectedItem.id_venta,
        fecha: this.ReactivePaymentForm.get('payment_date').value, 
        id_pago: null 
    };

    this.service.createPayment(finalPayload)
        .subscribe({
            next: response => {
                this.toastrInfoMs('El registro se agregó correctamente');
                this.modalService.dismissAll();
            }, 
            error: error => {
                console.log('Error:' + JSON.stringify(error));
            }
        });
}


  private loadUsuarios() {
    this.selectBasicLoading = true;
    this.service.getUsersRoles([1], [2])
      .subscribe({
        next: response => {
          this.cobrador = response;
          this.selectBasicLoading = false;
        }, error: error => {
          console.log('Error:' + JSON.stringify(error));
        }
      });
  }

  private loadClientes() {
    this.ventas_cuentas = [];
    this.selectBasicLoading = true;
    this.service.getAllCuentasVentas([0, 1])
      .subscribe({
        next: response => {

          const cuentas = response;
          // resultado
          const resultado = cuentas.reduce((acc, cuenta) => {
            if (cuenta.venta && cuenta.venta.length > 0) {
              cuenta.venta.forEach(venta => {
                // convertir fecha a DD-MM-YYYY
                const fechaParts = venta.fecha.split("-");
                const fechaFormateada = `${fechaParts[2]}-${fechaParts[1]}-${fechaParts[0]}`;

                acc.push({
                  id_venta: venta.id_venta,
                  id_cliente: venta.id_usuario,
                  cuenta: `Folio: ${cuenta.folio} No. cuenta: ${cuenta.numero_cuenta} Cliente: ${cuenta.cliente?.fullName ?? 'Sin cliente'} Fecha Venta ${fechaFormateada} Folio Venta ${venta.id_venta}`
                });
              });
            }
            return acc;
          }, [] as { id_venta: number, cuenta: string }[]);

          this.ventas_cuentas = resultado;

          this.selectBasicLoading = false;
        }, error: error => {
          console.log('Error:' + JSON.stringify(error));
        }
      });
  }

  private loadMetodos() {
    this.selectBasicLoading = true;
    this.service.getMetodosPago([1])
      .subscribe({
        next: response => {
          this.metodos = response;
          this.selectBasicLoading = false;
        }, error: error => {
          console.log('Error:' + JSON.stringify(error));
        }
      });
  }

  onSelect($event) {
    if ($event != null || $event != undefined) {
      this.ReactivePaymentForm.get('id_venta').reset();
      this.loadCuentas($event.id_usuario);
    }
  }


  onSelectCuenta($event) {
    if ($event != null || $event != undefined) {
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

      this.loadClientesPagosDiferidos($event.id_venta);
      this.loadPagos($event.id_venta);
      this.ventaDetalles($event.id_venta);
    }
  }

  calcular(detail: any) {
    const subtotal = ((Number(detail.precio_unitario) * Number(detail.cantidad)) - Number(detail.descuento));
    return this.currencyPipe.transform(Number(subtotal), '$', undefined, '1.2-2');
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

  private loadClientesPagosDiferidos(id_venta: number) {
    this.selectBasicLoading = true;
    this.service.PagosDiferidos(id_venta)
      .subscribe({
        next: response => {
          this.pagos = response;
          this.selectBasicLoading = false;
        }, error: error => {
          console.log('Error:' + JSON.stringify(error));
        }
      });
  }



  private loadPagos(id_venta: number) {
    this.selectBasicLoading = true;
    this.service.getPayments(id_venta)
      .subscribe({
        next: response => {

          this.payments = response.reduce((acc, pago) => {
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

          this.selectBasicLoading = false;
        }, error: error => {
          console.log('Error:' + JSON.stringify(error));
        }
      });
  }


  private ventaDetalles(id_venta: number) {
    this.selectBasicLoading = true;
    this.service.getVentaDetalle(id_venta)
      .subscribe({
        next: response => {

          this.venta = response;
          this.ventaDetalle = this.venta['ventaDetalle'];

          this.ventaDetalle.forEach(element => {
            this.subtotal = this.subtotal + ((Number(element.precio_unitario) * Number(element.cantidad)) - Number(element.descuento));
          });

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
    this.loadUsuarios();
    this.loadClientes();
    this.loadMetodos();
    this.employee = JSON.parse(localStorage.getItem('currentUserStore'));

    // Reactive form initialization
    this.ReactivePaymentForm = this.formBuilder.group(
      {
        id_venta: ['', Validators.required],
        id_usuario: ['', Validators.required],
        tipo_pago: ['', Validators.required],
        amount: [
          '',
          [
            Validators.required,
            Validators.pattern(/^[0-9]+(\.[0-9]{1,2})?$/), // número decimal con máximo 2 decimales
            Validators.min(0.01), // mayor a cero
          ],
        ],
        payment_date: ['', Validators.required],
        id_paymethod: ['', Validators.required],
      }
    );



  }


}

