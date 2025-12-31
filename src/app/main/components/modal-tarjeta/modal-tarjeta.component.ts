import { Component, ViewChild, OnInit, Input, ViewEncapsulation, ElementRef } from '@angular/core';
import { Validators, UntypedFormGroup, UntypedFormBuilder, } from '@angular/forms';
import { NgbModal, ModalDismissReasons, NgbDate } from '@ng-bootstrap/ng-bootstrap';
import jsPDF from 'jspdf';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { ApiService } from 'app/servicios/api.service';
import { ToastrService } from 'ngx-toastr';
import { CurrencyPipe } from '@angular/common';
import { ParametrosI, CoordenadaCampo } from '../../models';
import * as html2pdf from 'html2pdf.js';
import autoTable from 'jspdf-autotable';




@Component({
  selector: 'app-modal-tarjeta',
  templateUrl: './modal-tarjeta.component.html',
  styleUrls: ['./modal-tarjeta.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class ModalTarjetaComponent implements OnInit {

  @Input() modal_title;

  public ReactiveBrandForm: UntypedFormGroup;
  public ReactiveBrandFormSubmitted = false;
  public edit: boolean = false;
  public errormessage = '';
  public errorclass = '';
  public editdata: any;
  public id_brand = 0;
  public employee: any;
  public venta: any;
  public subtotal: number = 0;
  public iva: string = '0';
  public total: string = '0';
  public elements = [];
  public total_abonos: number = 0.0;
  public pago_inicial: number = 0.0;
  public pago_recurrente: number = 0.0;
  public diferencia: number = 0.0;
  public clase: string;
  public limpio: string;
  public numero: number;
  public totalCargos: number = 0;
  public totalBonificaciones: number = 0;
  public parametros: ParametrosI;
  public coordenadas: CoordenadaCampo[] = [];

  constructor(private modalService: NgbModal, private service: ApiService, private toastr: ToastrService, private formBuilder: UntypedFormBuilder, private currencyPipe: CurrencyPipe) { }


  // getter for easy access to form fields
  get ReactiveBDForm() {
    return this.ReactiveBrandForm.controls;
  }

  @ViewChild('content') modalBrand!: ElementRef;
  @ViewChild('pdfContent', { static: false }) content!: ElementRef;


  Clearform() {

    this.subtotal = 0;
    this.total = '0';
    this.elements = [];
    this.total_abonos = 0.0;
    this.pago_inicial = 0.0;
    this.pago_recurrente = 0.0;
    this.diferencia = 0.0;
    this.clase = '';
    this.limpio = '';



    this.ReactiveBrandForm.setValue(
      {
        nombre: '',
        descripcion: ''
      })
  }

  open(item: any) {

    this.Clearform();

    this.venta = item;

    if (this.venta?.usuarios?.avales) {
      this.venta.usuarios.avales = this.venta.usuarios.avales.filter(
        (aval: any) => aval.estatus == 1
      );
    }

    this.elements = item.ventaDetalle;
    this.calcularTotalesConceptos(item.conceptos);

    this.total_abonos = item.payment.reduce((acc, pago) => {
      return acc + parseFloat(pago.amount);
    }, 0);


    this.pago_inicial = item.payment
      .filter(p => p.tipo_pago === 'pago_inicial')
      .reduce((acc, pago) => acc + parseFloat(pago.amount), 0);

    this.pago_recurrente = item.payment
      .filter(p => p.tipo_pago === 'pago_recurrente')
      .reduce((acc, pago) => acc + parseFloat(pago.amount), 0);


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


    this.modal_title = "Imprimir tarjeta";
    this.modalService.open(this.modalBrand, {
      ariaLabelledBy: 'modal-basic-title',
      centered: true,
      size: 'lg'
    }).result.then((result) => {
    }, (reason) => {
    });
  }

  calcularTotalesConceptos(conceptos: any[]) {
    this.totalCargos = conceptos
      .filter(c => c.tipo === 'cargo')
      .reduce((acc, c) => acc + Number(c.monto), 0);

    this.totalBonificaciones = conceptos
      .filter(c => c.tipo === 'bonificacion')
      .reduce((acc, c) => acc + Number(c.monto), 0);
  }


  calcularSaldo(index: number): number {
    if (!this.venta?.pagosDiferido) return 0;

    const total = this.venta.total;
    let pagado = 0;

    for (let i = 0; i <= index; i++) {
      pagado += this.venta.pagosDiferido[i]?.monto_abono || 0;
    }

    return total - pagado;
  }

  public customDateOptions: FlatpickrOptions = {
    altFormat: 'j-m-Y',
    altInput: true
  };

  isDisabled = (date: NgbDate, current: { month: number; year: number }) => date.month !== current.month;


  generarPDF(element: HTMLElement) {
    const opt = {
      margin: 0,  // sin márgenes extra
      filename: 'tarjeta.pdf',
      image: { type: 'jpeg', quality: 1 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        scrollX: 0,
        scrollY: 0,
        windowWidth: element.scrollWidth,
        windowHeight: element.scrollHeight
      },
      jsPDF: {
        unit: 'mm',
        format: [150, 250],   // 15 cm x 45 cm
        orientation: 'p'
      }
    };

    html2pdf().from(element).set(opt).save();
  }



  generarPDFXY() {
    const ancho = 210; // mm
    const alto = 297;  // mm (tamaño A4)

    const doc = new jsPDF({
      unit: "mm",
      format: [ancho, alto],
      orientation: "p"
    });

    const img = new Image();
    img.src = "assets/tarjeta.png";

    img.onload = () => {
      // Mapeo de campos
      const campoMap: Record<string, any> = {
        nombre: this.venta.usuarios?.fullName || "",
        telefono: this.venta.usuarios?.telefono || "",
        direccion: this.venta.usuarios?.domicilio || this.venta?.direccion_envio,
        colonia: this.venta.usuarios?.colonia?.d_asenta || "",
        ciudad: this.venta.usuarios?.municipio?.municipio || "",
        entidad: this.venta.usuarios?.entidad?.entidad_federativa || "",
        cuenta: this.venta.cuentaCliente?.numero_cuenta || "",
        folio: this.venta.cuentaCliente?.folio || "",
        vendedor: this.venta.vendedor?.fullName || "",
        pago: this.venta.pagosDiferido[0]?.tipo_pago || "",
        abono: this.venta.pagosDiferido[0]?.monto_abono || "",
        dia_de_cobro: this.venta.pagosDiferido[0]?.dia_preferido || "",
        inicia_a_pagar: this.venta.pagosDiferido[0]?.fecha_primer_pago || "",
        productos: "",
      };

      // Definir resumen
      const resumen = [
        ["Total", this.total || ""],
        ["Cargos", this.currencyPipe.transform(this.totalCargos, '$', 'symbol', '1.2-2') || ""],
        ["Bonificación", this.currencyPipe.transform(this.totalBonificaciones, '$', 'symbol', '1.2-2') || ""],
        ["Enganche", this.currencyPipe.transform(this.pago_inicial, '$', 'symbol', '1.2-2') || ""],
        ["Abonos", this.currencyPipe.transform(this.pago_recurrente, '$', 'symbol', '1.2-2') || ""],
        ["Saldo", this.currencyPipe.transform(this.diferencia, '$', 'symbol', '1.2-2') || ""],
      ];

      const coordenadas = this.coordenadas;

      // Dibujar campos generales
      coordenadas.forEach(c => {
        if (!c.activo) return;
        if (c.campo !== "productos") {
          const valor = campoMap[c.campo] ?? "";
          doc.text(String(valor), c.x, c.y);
        }
      });

      // Dibujar tabla de productos
      const productosCoord = coordenadas.find(c => c.campo === 'productos');
      const rowHeight = 10;
      let lastY = productosCoord?.y || 140;

      this.venta.ventaDetalle.forEach((det, i) => {
        const y = lastY + i * rowHeight;
        doc.text(String(det.cantidad), productosCoord.x, y);
        doc.text(det.nombre_producto, productosCoord.x + 30, y);
        doc.text(this.currencyPipe.transform(det.precio_unitario, '$', 'symbol', '1.2-2'), productosCoord.x + 110, y);
        doc.text(this.currencyPipe.transform(det.cantidad * det.precio_unitario, '$', 'symbol', '1.2-2'), productosCoord.x + 150, y);
      });

      // 🔹 Calcular startY dinámico para resumen con margen
      const margin = 5; // margen después de productos
      const resumenStartY = lastY + this.venta.ventaDetalle.length * rowHeight + margin;

      // Dibujar tabla resumen justo debajo de productos
      autoTable(doc, {
        head: [['Concepto', 'Monto']],
        body: resumen,
        startY: resumenStartY,
        margin: { left: 30 },
        theme: 'grid',
        styles: {
          fontSize: 10,
          cellPadding: 2,
        },
        headStyles: {
          fillColor: [41, 128, 185],
          textColor: [255, 255, 255],
          halign: 'center'
        },
        columnStyles: {
          0: { halign: 'left', cellWidth: 60 },
          1: { halign: 'right', cellWidth: 50 },
        }
      });

      doc.save("tarjeta.pdf");
    };
  }






  getCoordenadas() {
    this.service.getCoordenadas()
      .subscribe({
        next: (respuesta) => {
          this.coordenadas = respuesta;
        },
        error: (err) => {
          this.toastrError();
          console.error('Error al obtener datos: ', err);
        }
      });
  }




  private loadParametos() {

    this.service.getParamActive()
      .subscribe({
        next: response => {
          this.parametros = response;
        }, error: error => {
          console.log('Error:' + JSON.stringify(error));
        }
      });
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

  toastrError() {
    this.toastr.error('👋 Hubo un problema al cargar los datos.', 'Danger!', {
      toastClass: 'toast ngx-toastr',
      closeButton: true
    });
  }


  public findInvalidControls() {
    const invalid = [];
    const controls = this.ReactiveBrandForm.controls;
    for (const name in controls) {
      if (controls[name].invalid) {
        invalid.push(name);
      }
    }
    return invalid;
  }

  ReactiveBDFormOnSubmit() {
    this.ReactiveBrandFormSubmitted = true;
    //console.log(this.findInvalidControls());
    // stop here if form is invalid
    if (this.ReactiveBrandForm.invalid) {
      return;
    }


    if (this.edit) {
      this.service.updateBrand(this.id_brand, this.ReactiveBrandForm.value, this.employee.id_usuario)
        .subscribe({
          next: response => {
            this.toastrInfoMs('El registro: ' + response.nombre + ' se actualizó correctamente');
            this.modalService.dismissAll();
          }, error: error => {
            console.log('Error:' + JSON.stringify(error));
          }
        }
        );
    } else {
      this.service.createBrand(this.ReactiveBrandForm.value, this.employee.id_usuario)
        .subscribe({
          next: response => {
            this.toastrInfoMs('El registro: ' + response.nombre + ' se agregó correctamente');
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


  ngOnInit(): void {

    this.employee = JSON.parse(localStorage.getItem('currentUserStore'));
    this.getCoordenadas();
    this.loadParametos();

    // Reactive form initialization
    this.ReactiveBrandForm = this.formBuilder.group(
      {
        nombre: ['', Validators.required],
        descripcion: ['', Validators.required]
      }
    );
  }


}
