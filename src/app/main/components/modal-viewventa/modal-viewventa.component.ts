import { Component, ViewChild, OnInit, Input, ViewEncapsulation, ElementRef } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ApiService } from 'app/servicios/api.service';
import { ToastrService } from 'ngx-toastr';
import { CurrencyPipe } from '@angular/common';
import { repeaterAnimation } from '../repeater.animation';
import { ProductosI } from 'app/main/models/producto.interface';

@Component({
  selector: 'app-modal-viewventa',
  templateUrl: './modal-viewventa.component.html',
  styleUrls: ['./modal-viewventa.component.scss'],
  animations: [repeaterAnimation],
  encapsulation: ViewEncapsulation.None
})
export class ModalViewventaComponent implements OnInit {

  @Input() modal_title;
  public ReactiveVentaForm: UntypedFormGroup;
  public ReactiveVentaFormSubmitted = false;
  public selectBasicLoading = false;
  public errormessage = '';
  public errorclass = '';
  public employee: any;
  public formattedAmount;
  public items = [];
  public elements = [];
  public loading: boolean = false;
  public products: ProductosI[] = [];
  public temp = [];
  public error: string | null = null;
  public message: boolean = true;
  public subtotal: number = 0;
  public iva: string = '0';
  public total: string = '0';
  public total_abonos: number = 0.0;
  public diferencia: number = 0.0;
  public clase: string;
  public limpio: string;
  public numero: number;
  public totalCargos: number = 0;
  public totalBonificaciones: number = 0;
  public initialPayments: any[] = [];
  public recurringPayments: any[] = [];
  public total_abonos_iniciales: number = 0;
  public total_abonos_recurrentes: number = 0;
  public pagos = [];


  constructor(private modalService: NgbModal, private service: ApiService, private toastr: ToastrService, private currencyPipe: CurrencyPipe) { }


  // getter for easy access to form fields
  get ReactiveBDForm() {
    return this.ReactiveVentaForm.controls;
  }

  @ViewChild('content') modalCuentas!: ElementRef;


  open(item: any) {

    this.subtotal = 0;
    this.total = '0';

    this.items = item;
    this.elements = item.ventaDetalle;
    this.pagos = item.pagosDiferido;


    this.initialPayments = item.payment.filter((pago: any) => pago.tipo_pago === 'pago_inicial');
    this.recurringPayments = item.payment.filter((pago: any) => pago.tipo_pago === 'pago_recurrente');

    this.total_abonos_iniciales = this.initialPayments.reduce((acc, pago) => {
      return acc + parseFloat(pago.amount);
    }, 0);

    this.total_abonos_recurrentes = this.recurringPayments.reduce((acc, pago) => {
      return acc + parseFloat(pago.amount);
    }, 0);


    this.total_abonos = this.total_abonos_iniciales + this.total_abonos_recurrentes;

    this.calcularTotalesConceptos(item.conceptos);


    this.elements.forEach(element => {
      this.subtotal = this.subtotal + ((Number(element.precio_unitario) * Number(element.cantidad)) - Number(element.descuento));
    });


    this.iva = this.currencyPipe.transform((Number(this.subtotal) * (item.iva / 100)), '$', undefined, '1.2-2');
    this.total = this.currencyPipe.transform((Number(this.subtotal) + (Number(this.subtotal) * (item.iva / 100))), '$', undefined, '1.2-2');

    this.diferencia = (
      (Number(this.subtotal) + (Number(this.subtotal) * (item.iva / 100)))
      - this.total_abonos
      + this.totalCargos
      - this.totalBonificaciones
    );


    this.limpio = this.diferencia.toString();
    this.numero = parseFloat(this.limpio.replace(/[^\d.-]/g, ''));

    if (this.numero < 0) {
      this.clase = "p-3 mb-2 bg-success text-white";
    } else if (this.numero > 0) {
      this.clase = "p-3 mb-2 bg-primary text-white";
    } else {
      this.clase = "p-3 mb-2 bg-secondary text-white";
    }


    this.modal_title = "Vista venta";
    this.modalService.open(this.modalCuentas, {
      ariaLabelledBy: 'modal-basic-title',
      centered: true,
      size: 'xl'
    }).result.then((result) => {
    }, (reason) => {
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


  calcularTotalesConceptos(conceptos: any[]) {
    this.totalCargos = conceptos
      .filter(c => c.tipo === 'cargo')
      .reduce((acc, c) => acc + Number(c.monto), 0);

    this.totalBonificaciones = conceptos
      .filter(c => c.tipo === 'bonificacion')
      .reduce((acc, c) => acc + Number(c.monto), 0);
  }


  calcular(detail: any) {

    const subtotal = ((Number(detail.precio_unitario) * Number(detail.cantidad)) - Number(detail.descuento));

    return this.currencyPipe.transform(Number(subtotal), '$', undefined, '1.2-2');

  }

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

  // Error
  toastrError() {
    this.toastr.error('👋 Hubo un problema al cargar los datos.', 'Danger!', {
      toastClass: 'toast ngx-toastr',
      closeButton: true
    });
  }


  public findInvalidControls() {
    const invalid = [];
    const controls = this.ReactiveVentaForm.controls;
    for (const name in controls) {
      if (controls[name].invalid) {
        invalid.push(name);
      }
    }
    return invalid;
  }




  getAllProducts() {
    this.loading = true;

    this.service.getAllProducts([1])
      .subscribe({
        next: (respuesta) => {
          this.products = respuesta;
          this.temp = this.products;
          this.error = null;
        },
        error: (err) => {
          this.toastrError();
          console.error('Error al obtener datos: ', err);
        }
      });
  }




  transformAmount(element) {
    this.formattedAmount = this.currencyPipe.transform(element.target.value.replace('$', '').replace(',', ''), '$', undefined, '1.2-2');
    element.target.value = this.formattedAmount;
  }



  ngOnInit(): void {

    this.employee = JSON.parse(localStorage.getItem('currentUserStore'));

    //this.getAllProducts();
  }


}

