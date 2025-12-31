import { Component, ViewChild, OnInit, Input, ViewEncapsulation, ElementRef } from '@angular/core';
import { Validators, UntypedFormGroup, UntypedFormBuilder, } from '@angular/forms';
import { NgbModal, ModalDismissReasons, NgbDate } from '@ng-bootstrap/ng-bootstrap';
import jsPDF from 'jspdf';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { ApiService } from 'app/servicios/api.service';
import { ToastrService } from 'ngx-toastr';
import { CurrencyPipe } from '@angular/common';
import { ParametrosI } from '../../models';
import * as html2pdf from 'html2pdf.js';



@Component({
  selector: 'app-modal-xy-tarjeta',
  templateUrl: './modal-xy-tarjeta.component.html',
  styleUrls: ['./modal-xy-tarjeta.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class ModalXyTarjetaComponent implements OnInit {

  @Input() modal_title;

  public ReactiveXYForm: UntypedFormGroup;
  public ReactiveXYFormSubmitted = false;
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
  public diferencia: number = 0.0;
  public clase: string;
  public limpio: string;
  public numero: number;
  public totalCargos: number = 0;
  public totalBonificaciones: number = 0;
  public parametros: ParametrosI;

  constructor(private modalService: NgbModal, private service: ApiService, private toastr: ToastrService, private formBuilder: UntypedFormBuilder, private currencyPipe: CurrencyPipe) { }


  // getter for easy access to form fields
  get ReactiveBDForm() {
    return this.ReactiveXYForm.controls;
  }

  @ViewChild('content') modalBrand!: ElementRef;
  @ViewChild('pdfContent', { static: false }) content!: ElementRef;


  Clearform() {

    this.subtotal = 0;
    this.total = '0';
    this.elements = [];
    this.total_abonos = 0.0;
    this.diferencia = 0.0;
    this.clase = '';
    this.limpio = '';


    this.ReactiveXYForm.setValue(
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
        format: [150, 450],   // 15 cm x 45 cm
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
  img.src = "assets/tarjeta.png"; // tu plantilla

  img.onload = () => {
    doc.addImage(img, "PNG", 0, 0, ancho, alto);

    // Coordenadas de ejemplo (ajusta según cálculo px→mm)
    doc.text(this.venta.usuarios?.fullName || "", 40, 70);
    doc.text(this.venta.usuarios?.telefono || "", 160, 60);
    doc.text(this.venta.usuarios?.domicilio || "", 50, 70);

    // Tabla de productos
    this.venta.ventaDetalle.forEach((det, i) => {
      const y = 110 + i * 10;
      doc.text(String(det.cantidad), 20, y);
      doc.text(det.nombre_producto, 50, y);
      doc.text(`$${det.precio_unitario}`, 130, y);
      doc.text(`$${det.cantidad * det.precio_unitario}`, 170, y);
    });

    // Totales
    doc.text(`Sub Total: ${this.total}`, 160, 240);
    doc.text(`Anticipo: ${this.total_abonos}`, 160, 250);
    doc.text(`Total: ${this.diferencia}`, 160, 260);

    doc.save("tarjeta.pdf");
  };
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

  public findInvalidControls() {
    const invalid = [];
    const controls = this.ReactiveXYForm.controls;
    for (const name in controls) {
      if (controls[name].invalid) {
        invalid.push(name);
      }
    }
    return invalid;
  }

  ReactiveBDFormOnSubmit() {
    this.ReactiveXYFormSubmitted = true;
    //console.log(this.findInvalidControls());
    // stop here if form is invalid
    if (this.ReactiveXYForm.invalid) {
      return;
    }


    if (this.edit) {
      this.service.updateBrand(this.id_brand, this.ReactiveXYForm.value, this.employee.id_usuario)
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
      this.service.createBrand(this.ReactiveXYForm.value, this.employee.id_usuario)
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



  ngOnInit(): void {

    this.employee = JSON.parse(localStorage.getItem('currentUserStore'));
    this.loadParametos();

    // Reactive form initialization
    this.ReactiveXYForm = this.formBuilder.group(
      {
        nombre: ['', Validators.required],
        descripcion: ['', Validators.required]
      }
    );
  }


}
