import { Component, OnDestroy, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { ToastrService, GlobalConfig } from 'ngx-toastr';
import { ColumnMode, DatatableComponent, SelectionType } from '@swimlane/ngx-datatable';
import { ProductosI, UsuariosI } from '../../models';
import { ApiService } from 'app/servicios/api.service';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { ModalProductosComponent } from 'app/main/components/modal-productos/modal-productos.component';
import { ModalViewproductComponent } from 'app/main/components/modal-viewproduct/modal-viewproduct.component';
import { ModalImageproductComponent } from 'app/main/components/modal-imageproduct/modal-imageproduct.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { PermissionService } from 'app/core/services/permission.service';

@Component({
  selector: 'app-productos',
  templateUrl: './productos.component.html',
  styleUrls: ['./productos.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class ProductosComponent implements OnInit, OnDestroy {

  public contentHeader: object
  private _unsubscribeAll: Subject<any>;

  constructor(private modalService: NgbModal, private _service: ApiService, private toastr: ToastrService, public permissionService: PermissionService) {

    this.currentUserStore = JSON.parse(localStorage.getItem('currentUserStore'));
    this._unsubscribeAll = new Subject();
    this.getAllProducts();

    this._service.Refreshrequired.subscribe(result => {
      this.getAllProducts();
    });


  }

  @ViewChild(ModalProductosComponent) modalProducto!: ModalProductosComponent;
  @ViewChild(ModalViewproductComponent) modalViewProduct!: ModalViewproductComponent;
  @ViewChild(ModalImageproductComponent) modalImage!: ModalImageproductComponent;

  public basicSelectedOption: number = 10;
  public ColumnMode = ColumnMode;
  public columnsWithSearch: string[] = [];
  public toastStyle: object = {};
  public products: ProductosI[] = [];
  public temp = [];
  public loading: boolean = false;
  public error: string | null = null;
  public currentUserStore: UsuariosI;


  updateFilter(event) {
    // get the value of the key pressed and make it lowercase
    let filter = event.target.value.toLowerCase();
    // assign filtered matches to the active datatable
    this.products = this.temp.filter(item => {
      for (let i = 0; i < this.columnsWithSearch.length; i++) {
        var colValue = item[this.columnsWithSearch[i]];
        if (!filter || (!!colValue && colValue.toString().toLowerCase().indexOf(filter) !== -1)) {
          return true;
        }
      }
    });

    // TODO - whenever the filter changes, always go back to the first page
    //this.table.offset = 0;
  }

  // Success
  toastrSuccess() {
    this.toastr.success('👋 Datos recibidos.', 'Correcto!', {
      toastClass: 'toast ngx-toastr',
      closeButton: true
    });
  }

  // Info
  toastrInfo() {
    this.toastr.info('👋 Chupa chups biscuit brownie gummi sugar plum caramels.', 'Info!', {
      toastClass: 'toast ngx-toastr',
      closeButton: true
    });
  }

  // Warning
  toastrWarning() {
    this.toastr.warning('👋 Icing cake pudding carrot cake jujubes tiramisu chocolate cake.', 'Warning!', {
      toastClass: 'toast ngx-toastr',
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

    toastrSuccessMs(ms: string) {
    this.toastr.success(ms, 'Correcto!', {

      closeButton: true
    });
  }

  viewProducto(item: any) {
    this.modalViewProduct.open(item);
  }


  getAllProducts() {
    this.loading = true;

    this._service.getAllProducts([0, 1])
      .pipe(
        takeUntil(this._unsubscribeAll),
        finalize(() => this.loading = false)
      )
      .subscribe({
        next: (respuesta) => {
          this.products = respuesta;
          this.temp = this.products;
          (this.products.length > 0) ? this.columnsWithSearch = Object.keys(this.temp[0]) : '';
          this.error = null;
          this.toastrSuccess();
        },
        error: (err) => {
          this.toastrError();
          console.error('Error al obtener datos: ', err);
        }
      });
  }

  editProducto(item: any) {
    this.modalProducto.LoadEditData(item);
  }


  deleteProducto(item: number) {
   if (confirm("Deseas eliminar el registro seleccionado?")) {
      this._service.removeProducto(item, this.currentUserStore.id_usuario)
        .pipe(takeUntil(this._unsubscribeAll))
        .subscribe({
          next: response => {
            this.toastrSuccessMs('Registro desactivado correctamente!');
            this.getAllProducts();
          },
          error: err => {
            console.log('Error:' + JSON.stringify(err));
            this.toastrError();
          }
        });
    }

  }


  openModalImagenes(item: any) {
    this.modalImage.open(item);
  }

  ngOnInit(): void {
    this.contentHeader = {
      headerTitle: 'Productos',
      actionButton: true,
      breadcrumb: {
        type: '',
        links: [
          {
            name: 'Inicio',
            isLink: true,
            link: '/'
          },
          {
            name: 'Productos',
            isLink: false
          }
        ]
      }
    }
  }

  ngOnDestroy(): void {
    // Unsubscribe from all subscriptions
    this._unsubscribeAll.next();
    this._unsubscribeAll.complete();
  }

}
