import { Component, ViewChild, OnInit, Input, ViewEncapsulation, ElementRef } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ApiService } from 'app/servicios/api.service';
import { ToastrService } from 'ngx-toastr';
import { CurrencyPipe } from '@angular/common';
import { repeaterAnimation } from '../repeater.animation';
import { ProductosI } from 'app/main/models/producto.interface';
import { environment } from 'environments/environment';


@Component({
  selector: 'app-modal-viewproduct',
  templateUrl: './modal-viewproduct.component.html',
  styleUrls: ['./modal-viewproduct.component.scss'],
  animations: [repeaterAnimation],
  encapsulation: ViewEncapsulation.None
})
export class ModalViewproductComponent implements OnInit {

  @Input() modal_title;
  public ReactiveVentaForm: UntypedFormGroup;
  public ReactiveVentaFormSubmitted = false;
  public selectBasicLoading = false;
  public errormessage = '';
  public errorclass = '';
  public employee: any;
  public loading: boolean = false;
  public products: ProductosI[] = [];
  public error: string | null = null;
  public message: boolean = true;

  public resultado: {
    nombre_producto?: string;
    descripcion_producto?: string;
    nombre_categoria?: string;
    descripcion_categoria?: string;
    brand_nombre?: string | null;
    cantidad_por_unidad?: number;
    precio_unitario?: string;
    stock?: number;
    unidades_orden?: number;
    stock_minimo?: number;
    atributos?: string[];
    productImage?: string[];
  } = {};


  constructor(private modalService: NgbModal, private service: ApiService, private toastr: ToastrService, private currencyPipe: CurrencyPipe) { }


  // getter for easy access to form fields
  get ReactiveBDForm() {
    return this.ReactiveVentaForm.controls;
  }

  @ViewChild('content') modalViewProduct!: ElementRef;


  open(item: any) {

    const producto = item;

    this.resultado = {
      nombre_producto: producto.nombre_producto,
      descripcion_producto: producto.descripcion_producto,
      nombre_categoria: producto.categorias?.nombre_categoria ?? null,
      descripcion_categoria: producto.categorias?.descripcion_categoria ?? null,
      brand_nombre: producto.brand?.nombre ?? null,
      cantidad_por_unidad: producto.cantidad_por_unidad,
      precio_unitario: producto.precio_unitario,
      stock: producto.stock,
      unidades_orden: producto.unidades_orden,
      stock_minimo: producto.stock_minimo,
      atributos: producto.productAttribute.map(attr => attr.attribute_value),
      productImage: producto.productImage.map(img => ({
        url: img.url.replace(/\\/g, '/'),
        descripcion: img.descripcion,
        is_main: img.is_main
      }))

    };

    this.modal_title = "Vista producto";
    this.modalService.open(this.modalViewProduct, {
      ariaLabelledBy: 'modal-basic-title',
      centered: true,
      size: 'lg'
    }).result.then((result) => {
    }, (reason) => {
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

  // Error
  toastrError() {
    this.toastr.error('👋 Hubo un problema al cargar los datos.', 'Danger!', {
      toastClass: 'toast ngx-toastr',
      closeButton: true
    });
  }

  getImageUrl(relativeUrl: string): string {
    // Simulamos la URL de la variable de entorno para demostrar la lógica.
    const urlApi = environment.apiBack;

    // Elimina la parte '/api/v1' de la URL de la API
    const baseUrl = urlApi.replace('/api/v1', '');
    const serveRoot = '/uploads';

    // Elimina la parte "uploadedFiles/" de la URL de la imagen
    const sanitizedUrl = relativeUrl.replace('uploadedFiles/', '');

    // Concatena las partes para formar la URL final
    return `${baseUrl}${serveRoot}/${sanitizedUrl}`;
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



  ngOnInit(): void {

    this.employee = JSON.parse(localStorage.getItem('currentUserStore'));
  }


}


