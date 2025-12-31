import { Component, ViewChild, OnInit, Input, ViewEncapsulation, ElementRef } from '@angular/core';
import { Validators, UntypedFormGroup, UntypedFormBuilder, } from '@angular/forms';
import { NgbModal, ModalDismissReasons, NgbDate } from '@ng-bootstrap/ng-bootstrap';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { ApiService } from 'app/servicios/api.service';
import { ToastrService } from 'ngx-toastr';
import { CurrencyPipe } from '@angular/common';
import Swal from 'sweetalert2';
import { repeaterAnimation } from '../repeater.animation';
import { createPagosDiferidosI } from '../../models';

@Component({
  selector: 'app-modal-pagosdiferidos',
  templateUrl: './modal-pagosdiferidos.component.html',
  styleUrls: ['./modal-pagosdiferidos.component.scss'],
  animations: [repeaterAnimation],
  encapsulation: ViewEncapsulation.None
})
export class ModalPagosdiferidosComponent implements OnInit {

  @Input() modal_title;
  public ReactivePDForm: UntypedFormGroup;
  public ReactivePDFormSubmitted = false;
  public selectBasicLoading = false;
  public edit: boolean = false;
  public errormessage = '';
  public errorclass = '';
  public editdata: any;
  public elements = [];
  public currentUserStore: any;
  public cantidad = [];
  public formattedAmount;
  public texto: string = '';
  public items = [];
  public datails = [];
  public loading: boolean = false;
  public temp = [];
  public parametros = [];
  public error: string | null = null;
  public subtotal: number = 0.0;
  public iva: string = '0';
  public total: string = '0';
  public pagos = [];
  public noPagos: boolean = false;
  public pagos_diferidos: createPagosDiferidosI[] = [];
  public initialPayments: any[] = [];
  public recurringPayments: any[] = [];
  public total_abonos_iniciales: number = 0;
  public total_abonos_recurrentes: number = 0;
  public total_abonos: number = 0.0;
  public totalCargos: number = 0;
  public totalBonificaciones: number = 0;
  public diferencia: number = 0.0;
  public clase: string;
  public limpio: string;
  public numero: number;
  public tipo_pago = [{ id_tpago: 'semanal', tipo: 'Semanal' }, { id_tpago: 'catorcenal', tipo: 'Catorcenal' }, { id_tpago: 'quincenal', tipo: 'Quincenal' }, { id_tpago: 'mensual', tipo: 'Mensual' }];
  public dia_cobro = [{ id: 'lunes', dia: 'Lunes' }, { id: 'martes', dia: 'Martes' }, { id: 'miércoles', dia: 'Miércoles' }, { id: 'jueves', dia: 'Jueves' }, { id: 'viernes', dia: 'Viernes' }, { id: 'sábado', dia: 'Sabado' }, { id: 'domingo', dia: 'Domingo' }];


  constructor(private modalService: NgbModal, private service: ApiService, private toastr: ToastrService, private formBuilder: UntypedFormBuilder, private currencyPipe: CurrencyPipe) {
    this.currentUserStore = JSON.parse(localStorage.getItem('currentUserStore'));
  }

  // getter for easy access to form fields
  get ReactiveBDForm() {
    return this.ReactivePDForm.controls;
  }

  @ViewChild('content') modalCuentas!: ElementRef;

  LoadEditData(item: any) {
    this.open(item);
    this.modal_title = "Actualizar pagos diferidos.";
    this.edit = true;
  }


  Clearform() {
    this.pagos_diferidos = [];
    this.pagos = [];
    this.subtotal = 0.0;
    this.iva = '0';
    this.total = '0';
    this.datails = [];
    this.elements = [];
    this.pagos = [];

    this.ReactivePDForm.reset();
    this.ReactivePDFormSubmitted = false;
  }

  open(item: any) {

    (item.totalPagosDiferidos > 0) ? this.noPagos = false : this.noPagos = true;

    this.Clearform();
    this.datails = item;
    this.elements = item.ventaDetalle;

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




    const ivaRaw = Number(this.subtotal) * (item.iva / 100);
    const ivaTruncado = this.truncateDecimals(ivaRaw, 2);
    this.iva = this.currencyPipe.transform(ivaTruncado, '$', undefined, '1.2-2');


    const subtotalNumber = Number(this.subtotal);
    const ivaCalculado = subtotalNumber * (item.iva / 100);
    const totalRaw = subtotalNumber + ivaCalculado;
    const totalTruncado = this.truncateDecimals(totalRaw, 2);
    this.total = this.currencyPipe.transform(totalTruncado, '$', undefined, '1.2-2');

    this.edit = false;
    this.modal_title = "Pagos diferidos";
    this.modalService.open(this.modalCuentas, {
      windowClass: 'mi-modal-personalizado',
      ariaLabelledBy: 'modal-basic-title',
      centered: true,
    }).result.then((result) => {
    }, (reason) => {
    });
  }

  truncateDecimals(value: number, decimals: number): number {
    const factor = Math.pow(10, decimals);
    return Math.floor(value * factor) / factor;
  }

  public customDateOptions: FlatpickrOptions = {
    altFormat: 'j-m-Y',
    altInput: true
  };

  isDisabled = (date: NgbDate, current: { month: number; year: number }) => date.month !== current.month;


  calcularTotalesConceptos(conceptos: any[]) {
    this.totalCargos = conceptos
      .filter(c => c.tipo === 'cargo')
      .reduce((acc, c) => acc + Number(c.monto), 0);

    this.totalBonificaciones = conceptos
      .filter(c => c.tipo === 'bonificacion')
      .reduce((acc, c) => acc + Number(c.monto), 0);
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

  toastrWarningAddVenta(mensaje: string) {
    this.toastr.warning(mensaje, 'Warning!', {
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
    const controls = this.ReactivePDForm.controls;
    for (const name in controls) {
      if (controls[name].invalid) {
        invalid.push(name);
      }
    }
    return invalid;
  }

  esEnteroPositivo(str: string): boolean {
    return /^\d+$/.test(str.trim()) && Number(str) >= 1;
  }

  esDecimalPositivo(str: string | number): boolean {
    const valor = typeof str === 'number' ? str : Number(str);
    return !isNaN(valor) && valor >= 0;
  }

  ReactiveBDFormOnSubmit() {
    this.ReactivePDFormSubmitted = true;
    //console.log(this.findInvalidControls());
    // stop here if form is invalid
    if (this.ReactivePDForm.invalid) {
      return;
    }

    this.service.createPagosDiferidos(this.pagos_diferidos)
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

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  calcular(detail: any) {

    const subtotal = ((Number(detail.precio_unitario) * Number(detail.cantidad)) - Number(detail.descuento));

    return this.currencyPipe.transform(Number(subtotal), '$', undefined, '1.2-2');

  }


  calcula_pagos() {

    let abono = this.ReactivePDForm.get('monto_abono')?.value;
    const fecha = this.ReactivePDForm.get('fecha_primer_pago')?.value;
    const periodo = this.ReactivePDForm.get('id_tpago')?.value;
    const dia_cobro = this.ReactivePDForm.get('dia_cobro')?.value;

    //const total = this.total.replace(/[$,]/g, "");
    const total = this.diferencia;

    let nopagos = 0;
    let neto = 0;

    nopagos = ((Number(total)) / Number(abono));
    neto = (Number(total));

    // if (enganche > neto) {
    //   (<HTMLInputElement>(document.getElementById("monto_enganche"))).value = '0';
    //   (<HTMLInputElement>(document.getElementById("monto_abono"))).value = '0';
    //   this.toastrWarningAddVenta("El enganche no puede ser mayor al monto total de la venta!");
    //   return;
    // }

    if (abono > 0 && fecha && periodo) {

      if (neto < abono) { this.ReactivePDForm.controls['monto_abono'].patchValue(neto.toFixed(2)); }

      (<HTMLInputElement>(document.getElementById("no_pagos"))).value = Math.round(nopagos).toString();

      const resultado = this.generarPagosConAbonoFijo(periodo, fecha, neto, Math.round(nopagos), abono, dia_cobro);


    } else {

      (<HTMLInputElement>(document.getElementById("no_pagos"))).value = '';
    }


  }


  convertirFechaStringAComponentes(fechaStr) {
    const [anio, mes, dia] = fechaStr.split('-').map(Number);
    return [anio, mes - 1, dia];
  }


  generarPagosConAbonoFijo(tipoPago, fechaInicio, montoTotal, numeroPagos, abono, diaPagoPreferido) {
    this.pagos = [];
    this.pagos_diferidos = [];

    const [anio, mes, dia] = this.convertirFechaStringAComponentes(fechaInicio);
    const fecha = new Date(anio, mes, dia);

    // Convertir strings a número si es necesario
    const deuda = typeof montoTotal === 'string'
      ? parseFloat(montoTotal.replace(/[$,]/g, ''))
      : montoTotal;

    const abonoFijo = typeof abono === 'string'
      ? parseFloat(abono.replace(/[$,]/g, ''))
      : abono;

    const diasIntervalo = {
      semanal: 7,
      catorcenal: 14,
      quincenal: 15,
      mensual: 'mes'
    };

    const diasSemana = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

    const intervalo = diasIntervalo[tipoPago.toLowerCase()];
    const diaDeseadoIndex = diasSemana.indexOf(diaPagoPreferido.toLowerCase());

    if (!intervalo) { throw new Error('Tipo de pago no válido'); }
    if (diaDeseadoIndex === -1) throw new Error('Día de pago preferido no válido');

    let totalPagado = 0;

    for (let i = 0; i < numeroPagos; i++) {
      const fechaPago = new Date(fecha);
      const fechaPagoPreferido = new Date(fecha);

      let monto = abonoFijo;
      if (i === numeroPagos - 1) {
        monto = parseFloat((deuda - totalPagado).toFixed(2)); // Ajuste final
      } else {
        totalPagado += abonoFijo;
      }

      const diaActualPreferido = fechaPagoPreferido.getDay();
      const diferencia = diaDeseadoIndex - diaActualPreferido;

      let ajuste;
      if (Math.abs(diferencia) <= 3) {
        ajuste = diferencia; // más cercano
      } else {
        ajuste = diferencia > 0 ? diferencia - 7 : diferencia + 7; // cruzando semana
      }

      fechaPagoPreferido.setDate(fechaPagoPreferido.getDate() + ajuste);

      const diaSemanaPreferida = fechaPagoPreferido.toLocaleDateString('es-MX', { weekday: 'long' });
      const fechaFormateadaPreferida = fechaPagoPreferido.toLocaleDateString('es-MX', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });


      const diaSemana = fechaPago.toLocaleDateString('es-MX', { weekday: 'long' });
      const fechaFormateada = fechaPago.toLocaleDateString('es-MX', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });

      const fechaFormateadaYMD = this.formateraFecha(fechaPago);
      const fechaFormateadaYMDP = this.formateraFecha(fechaPagoPreferido);

      this.pagos.push({ numero: i + 1, dia: diaSemana, fecha: fechaFormateada, monto: this.currencyPipe.transform(monto, '$', undefined, '1.2-2'), dia_preferido: diaSemanaPreferida, dia_cobro: fechaFormateadaPreferida });
      this.pagos_diferidos.push({ id_venta: this.datails['id_venta'], fecha_pago: fechaFormateadaYMD, tipo_pago: tipoPago.toLowerCase(), monto_abono: abono, fecha_primer_pago: fechaInicio, monto_pago: monto.toFixed(2), pagado: false, fecha_preferente: fechaFormateadaYMDP, created_by: this.currentUserStore.id_usuario, dia_preferido: diaPagoPreferido });


      // Avanzar a la siguiente fecha
      if (intervalo === 'mes') {
        fecha.setMonth(fecha.getMonth() + 1);
      } else {
        fecha.setDate(fecha.getDate() + intervalo);
      }
    }


    return this.pagos;
  }


  formateraFecha(fecha: any) {

    const year = fecha.getFullYear();
    const month = String(fecha.getMonth() + 1).padStart(2, '0');
    const day = String(fecha.getDate()).padStart(2, '0');

    const fecha_formateada = `${year}-${month}-${day}`;
    return fecha_formateada;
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


  public loadParametros() {
    this.parametros = [];
    this.selectBasicLoading = true;
    this.service.getParametros([1])
      .subscribe({
        next: response => {
          this.parametros = response;
          this.selectBasicLoading = false;
        }
      });
  }



  ngOnInit(): void {

    this.loadParametros();

    // Reactive form initialization
    this.ReactivePDForm = this.formBuilder.group(
      {
        id_tpago: ['', Validators.required],
        monto_abono: ['', Validators.required],
        fecha_primer_pago: ['', Validators.required],
        no_pagos: [''],
        dia_cobro: ['', Validators.required]
      }
    );
  }


}


