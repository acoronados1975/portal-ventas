import { Component, ViewChild, OnInit, Input, ViewEncapsulation, ElementRef } from '@angular/core';
import { Validators, UntypedFormGroup, UntypedFormBuilder, } from '@angular/forms';
import { NgbModal, ModalDismissReasons, NgbDate } from '@ng-bootstrap/ng-bootstrap';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { ApiService } from 'app/servicios/api.service';
import { ToastrService } from 'ngx-toastr';
import { repeaterAnimation } from '../repeater.animation';
import { PermissionService } from 'app/core/services/permission.service';


@Component({
  selector: 'app-modal-productos',
  templateUrl: './modal-productos.component.html',
  styleUrls: ['./modal-productos.component.scss'],
  animations: [repeaterAnimation],
  encapsulation: ViewEncapsulation.None
})
export class ModalProductosComponent implements OnInit {

  @Input() modal_title;

  public ReactiveProductForm: UntypedFormGroup;
  public ReactiveProductFormSubmitted = false;
  public edit: boolean = false;
  public errormessage = '';
  public errorclass = '';
  public editdata: any;
  public id_producto = 0;
  public employee: any;
  public selectBasicLoading = false;
  public categorias = [];
  public brands = [];
  public items = [{ attribute_key: '', attribute_value: '' }];

  constructor(private modalService: NgbModal, private service: ApiService, private toastr: ToastrService, private formBuilder: UntypedFormBuilder, public permissionService: PermissionService) { }


  // getter for easy access to form fields
  get ReactivePRODCForm() {
    return this.ReactiveProductForm.controls;
  }

  @ViewChild('content') modalBrand!: ElementRef;



  LoadEditData(item: any) {
    this.open();
    this.modal_title = "Actualizar datos del producto.";
    this.edit = true;
    this.id_producto = item.id_producto;

    for (let i = 0; i <= item.productAttribute.length - 1; i++) {
      this.items.push({
        attribute_key: item.productAttribute[i]?.attribute_key,
        attribute_value: item.productAttribute[i]?.attribute_value
      });
    }

    this.ReactiveProductForm.setValue(
      {
        nombre_producto: item.nombre_producto,
        descripcion_producto: item.descripcion_producto,
        id_categoria: item.id_categoria,
        id_brand: item.id_brand,
        cantidad_por_unidad: item.cantidad_por_unidad,
        precio_unitario: item.precio_unitario,
        stock: item.stock,
        unidades_orden: item.unidades_orden,
        stock_minimo: item.stock_minimo
      });
  }


  /**
 * Add Item
 */
  addItem() {
    this.items.push({
      attribute_key: '',
      attribute_value: ''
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

    this.ReactiveProductForm.reset();
    this.ReactiveProductFormSubmitted = false;

  }

  open() {
    this.Clearform();
    this.edit = false;
    this.modal_title = "Nuevo producto";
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

  public findInvalidControls() {
    const invalid = [];
    const controls = this.ReactiveProductForm.controls;
    for (const name in controls) {
      if (controls[name].invalid) {
        invalid.push(name);
      }
    }
    return invalid;
  }

  ReactivePRODFormOnSubmit() {
    this.ReactiveProductFormSubmitted = true;
    //console.log(this.findInvalidControls());
    // stop here if form is invalid
    if (this.ReactiveProductForm.invalid) {
      return;
    }


    if (this.edit) {
      this.service.updateProducto(this.id_producto, this.ReactiveProductForm.value, this.items, this.employee.id_usuario)
        .subscribe({
          next: response => {
  
            this.toastrInfoMs(response['message']);
            this.modalService.dismissAll();
          }, error: error => {
            console.log('Error:' + JSON.stringify(error));
          }
        }
        );
    } else {
      this.service.createProducto(this.ReactiveProductForm.value, this.items, this.employee.id_usuario)
        .subscribe({
          next: response => {
            console.log(response);
            this.toastrInfoMs('El registro: ' + response.nombre_producto + ' se agregó correctamente');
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


  private loadCategorias() {
    this.selectBasicLoading = true;
    this.service.getAllCategorias([1])
      .subscribe({
        next: response => {
          this.categorias = response;
          this.selectBasicLoading = false;
        }, error: error => {
          console.log('Error:' + JSON.stringify(error));
        }
      });
  }


  private loadBrands() {
    this.selectBasicLoading = true;
    this.service.getAllBrands([1])
      .subscribe({
        next: response => {
          this.brands = response;
          this.selectBasicLoading = false;
        }, error: error => {
          console.log('Error:' + JSON.stringify(error));
        }
      });
  }



  ngOnInit(): void {

    this.employee = JSON.parse(localStorage.getItem('currentUserStore'));
    this.loadCategorias();
    this.loadBrands();

    // Reactive form initialization
    this.ReactiveProductForm = this.formBuilder.group(
      {
        nombre_producto: ['', Validators.required],
        descripcion_producto: ['', Validators.required],
        id_categoria: ['', Validators.required],
        id_brand: ['', Validators.required],
        cantidad_por_unidad: ['', ''],
        precio_unitario: ['', Validators.required],
        stock: ['', Validators.required],
        unidades_orden: ['', ''],
        stock_minimo: ['', Validators.required],
      }
    );
  }


}

