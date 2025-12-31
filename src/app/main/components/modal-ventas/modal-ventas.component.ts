import { Component, ViewChild, OnInit, Input, ViewEncapsulation, ElementRef } from '@angular/core';
import { Validators, UntypedFormGroup, UntypedFormBuilder, } from '@angular/forms';
import { NgbModal, ModalDismissReasons, NgbDate } from '@ng-bootstrap/ng-bootstrap';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { ApiService } from 'app/servicios/api.service';
import { ToastrService } from 'ngx-toastr';
import { CurrencyPipe } from '@angular/common';
import Swal from 'sweetalert2';
import { repeaterAnimation } from '../repeater.animation';
import { ProductosI } from 'app/main/models/producto.interface';
import { PermissionService } from 'app/core/services/permission.service';
import { map } from 'rxjs/operators';

@Component({
  selector: 'app-modal-ventas',
  templateUrl: './modal-ventas.component.html',
  styleUrls: ['./modal-ventas.component.scss'],
  animations: [repeaterAnimation],
  encapsulation: ViewEncapsulation.None
})
export class ModalVentasComponent implements OnInit {

  @Input() modal_title;

  public ReactiveVentaForm: UntypedFormGroup;
  public ReactiveVentaFormSubmitted = false;
  public selectBasicLoading = false;
  public edit: boolean = false;
  public errormessage = '';
  public errorclass = '';
  public editdata: any;
  public id_cuenta = 0;
  public employee: any;
  public clientes = [];
  public operativos = [];
  public cuentas = [{ id_cuenta: '', folio: '' }];
  public cantidad = [];
  public formattedAmount;
  public texto: string = '';
  public items = [];
  public loading: boolean = false;
  public products: ProductosI[] = [];
  public temp = [];
  public parametros = [];
  public error: string | null = null;
  public message: boolean = true;
  public message2: boolean = true;
  public subtotal: number = 0.0;
  public total: number = 0.0;
  public valor = '';

  constructor(private modalService: NgbModal, private service: ApiService, private toastr: ToastrService, private formBuilder: UntypedFormBuilder, private currencyPipe: CurrencyPipe, public permissionService: PermissionService) { }


  // getter for easy access to form fields
  get ReactiveBDForm() {
    return this.ReactiveVentaForm.controls;
  }

  @ViewChild('content') modalCuentas!: ElementRef;



  LoadEditData(item: any) {
    this.open();
    this.modal_title = "Actualizar datos de la venta.";
    this.edit = true;
    this.id_cuenta = item.id_cuenta;

    this.ReactiveVentaForm.setValue(
      {
        fecha: item.fecha,
        id_cuenta: item.id_cuenta,
        id_usuario: item.cliente.id_usuario,
        direccion_envio: item.direccion_envio,
        id_vendedor: item.vendedor.id_vendedor
      });
  }



  addCantidad() {

    for (let index = 1; index <= 50; index++) {
      this.cantidad.push({ id: index, cantidad: index });
    }

  }

  /**
 * Add Item
 */
addItem() {
  const control = this.ReactiveVentaForm.get('id_producto');
  const valor = control?.value;
  const opcion = this.products.find(opt => opt.id_producto === valor);

  if (!control || control.invalid || !opcion) {
    control?.markAsTouched();
    this.message = false;
    this.toastrWarningAddVenta('Debes seleccionar un producto');
    return;
  }

  this.message = true;

  this.items.push({
    id_producto: opcion.id_producto,
    nombre_producto: opcion.nombre_producto,
    descripcion_producto: opcion.descripcion_producto,
    marca: opcion.marca, // viene desde getAllProducts
    cantidad_por_unidad: opcion.cantidad_por_unidad,
    cantidad: '',
    precio_unitario: opcion.precio_unitario,
    descuento: '',
  });
}


  /**
 * DeleteItem
 *
 * @param id
 */
  deleteItem(id) {
    for (let i = 0; i < this.items.length; i++) {
      if (this.items.indexOf(this.items[i]) === id) {
        this.items.splice(i, 1);
        break;
      }
    }
  }

  Clearform() {
    this.items = [];
    this.total = 0.0;

    this.ReactiveVentaForm.reset();
    this.ReactiveVentaFormSubmitted = false;

  }

  open() {
    this.Clearform();
    this.getAllProducts();
    this.edit = false;
    this.modal_title = "Nueva venta";
    this.modalService.open(this.modalCuentas, {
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

    toastrWarningMs(ms: string) {
    this.toastr.warning(ms, 'Alerta!', {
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
    const controls = this.ReactiveVentaForm.controls;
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
    this.ReactiveVentaFormSubmitted = true;
    //console.log(this.findInvalidControls());
    // stop here if form is invalid
    if (this.ReactiveVentaForm.invalid || this.items.length<=0) {
      return;
    }



    for (const item of this.items) {

      if (!item.descuento) { item.descuento = 0; }

      const cantidadValida = this.esEnteroPositivo(item.cantidad);
      const descuentoValido = this.esDecimalPositivo(item.descuento);

      if (!cantidadValida || !descuentoValido) {
        this.message2 = false;
        this.toastrWarningAddVenta('Revise la cantidad de productos y el descuento en caso de aplicar!');
        return;
      }

      if (!this.parametros['iva']) return;


    }


    this.service.createVenta(
      this.ReactiveVentaForm.value,
      this.items,
      this.employee.id_usuario,
      this.parametros['iva']
    ).subscribe({
      next: response => {
        this.toastrInfoMs('La venta se agregó correctamente');
        this.modalService.dismissAll();
        this.message2 = true;
      },
      error: (err: any) => {
        // La clave es acceder a la propiedad anidada 'message'
        const mensaje = err?.error?.error?.message || err?.error?.message || err?.message || 'Ocurrió un error inesperado';

        // Muestra el mensaje exacto al usuario
        this.toastrWarningMs(mensaje);
      }
    });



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



  private loadOperativos() {
    this.selectBasicLoading = true;
    this.service.getAllUsers([0, 1], [], ['operativo'])
      .subscribe({
        next: response => {
          this.operativos = response;
          this.selectBasicLoading = false;
        }, error: error => {
          console.log('Error:' + JSON.stringify(error));
        }
      });
  }


  // getAllProducts() {
  //   this.loading = true;

  //   this.service.getAllProducts([1])
  //     .subscribe({
  //       next: (respuesta) => {
  //         this.products = respuesta;
  //         this.temp = this.products;
  //         this.error = null;
  //       },
  //       error: (err) => {
  //         this.toastrError();
  //         console.error('Error al obtener datos: ', err);
  //       }
  //     });
  // }


  getAllProducts() {
    this.loading = true;

    this.service.getAllProducts([1]).pipe(
      map((respuesta: any[]) => {
        return respuesta.map(item => {
          const nombreMarca = item.brand?.nombre || 'Sin Marca';
          return {
            ...item,
            nombre_visual: `${item.nombre_producto} - $${item.precio_unitario} (${nombreMarca})  Stock:(${item.stock})`,
            descripcion_producto: item.descripcion_producto || '',
            cantidad_por_unidad: item.cantidad_por_unidad || '',
            marca: nombreMarca
          };
        });
      })
    )
      .subscribe({
        next: (productosTransformados) => {
          this.products = productosTransformados;
          this.temp = this.products;
          this.error = null;
        },
        error: (err) => {
          this.toastrError();
          console.error('Error al obtener datos: ', err);
        }
      });
  }



  calcula_subtotal(event: Event, i: number) {

    const cantidad = (<HTMLInputElement>(document.getElementById("cantidad" + i))).value; //Obtenemos la cantidad
    const precio = (<HTMLInputElement>(document.getElementById("precio_unitario" + i))).value; //Obtenemos el precio
    const descuento = (<HTMLInputElement>(document.getElementById("descuento" + i))).value; //Descuento
    const esDescuento = /^\d+(\.\d+)?$/.test(descuento);
    const subtotal = (Number(precio) * Number(cantidad) - Number((esDescuento) ? descuento : 0));

    if (Number(descuento) > (Number(cantidad) * Number(precio))) {
      this.toastrWarningAddVenta("El descuento no puede ser mayor al subtotal de la venta!");
      (<HTMLInputElement>(document.getElementById("descuento" + i))).value = '0';
      (<HTMLInputElement>(document.getElementById("subtotal" + i))).value = this.currencyPipe.transform((Number(precio) * Number(cantidad)), '$', undefined, '1.2-2');

      this.total = 0.0;

      for (const item of this.items) {

        const cantidadValida = this.esEnteroPositivo(item.cantidad);
        const descuentoValido = this.esDecimalPositivo(item.descuento);
        const punitarioValido = this.esDecimalPositivo(item.precio_unitario);

        if (cantidadValida && punitarioValido)
          this.total = this.total + ((Number(item.precio_unitario) * Number(item.cantidad)) - 0);

      }

    }
    else {

      (<HTMLInputElement>(document.getElementById("subtotal" + i))).value = this.currencyPipe.transform(subtotal, '$', undefined, '1.2-2');
      this.total = 0.0;

      for (const item of this.items) {

        const cantidadValida = this.esEnteroPositivo(item.cantidad);
        const descuentoValido = this.esDecimalPositivo(item.descuento);
        const punitarioValido = this.esDecimalPositivo(item.precio_unitario);

        if (cantidadValida && punitarioValido)
          this.total = this.total + ((Number(item.precio_unitario) * Number(item.cantidad)) - Number(item.descuento));

      }
    }

  }


  validarPrecioUnitario(item: any) {
    if (item.precio_unitario !== null && item.precio_unitario !== undefined) {
      // Eliminar cualquier símbolo no numérico excepto el punto decimal
      const limpio = String(item.precio_unitario).replace(/[^0-9.]/g, '');
      // Convertir a número
      let numero = Number(limpio);
      if (isNaN(numero)) {
        numero = 0; // valor por defecto si no es número
      }
      // Convertir a positivo
      item.precio_unitario = Math.abs(numero);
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


  onSelect($event) {
    if ($event != null || $event != undefined) {
      this.ReactiveVentaForm.get('id_cuenta').reset();
      this.loadCuentas($event.id_usuario);
    }
  }

  public loadCuentas(id: number) {
    this.cuentas = [];
    this.selectBasicLoading = true;
    this.service.getCuentasCliente(id, [1])
      .subscribe({
        next: response => {
          this.cuentas = response;
          this.selectBasicLoading = false;
        }
      });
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

    this.employee = JSON.parse(localStorage.getItem('currentUserStore'));
    this.loadClientes();
    //this.getAllProducts();
    this.addCantidad();
    this.loadParametros();
    this.loadOperativos();

    // Reactive form initialization
    this.ReactiveVentaForm = this.formBuilder.group(
      {
        fecha: ['', Validators.required],
        id_cuenta: ['', Validators.required],
        id_usuario: ['', Validators.required],
        direccion_envio: ['', Validators.required],
        id_producto: ['', Validators.required],
        id_vendedor: ['', Validators.required]
      }
    );
  }


}

