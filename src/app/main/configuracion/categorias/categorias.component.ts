import { Component, OnDestroy, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { ColumnMode } from '@swimlane/ngx-datatable';
import { CategoriasI, UsuariosI, filtroEstatusI } from '../../models';
import { ApiService } from 'app/servicios/api.service';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { ModalCategoriasComponent } from 'app/main/components/modal-categorias/modal-categorias.component';
import { PermissionService } from 'app/core/services/permission.service';

@Component({
  selector: 'app-categorias',
  templateUrl: './categorias.component.html',
  styleUrls: ['./categorias.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class CategoriasComponent implements OnInit, OnDestroy {

  public contentHeader: object
  private _unsubscribeAll: Subject<any>;

  constructor(private _service: ApiService, private toastr: ToastrService, public permissionService: PermissionService) {

    this.currentUserStore = JSON.parse(localStorage.getItem('currentUserStore'));
    this._unsubscribeAll = new Subject();
    this.getAllCategorias();

    this._service.Refreshrequired.subscribe(result => {
      this.getAllCategorias();
    });

  }

  @ViewChild(ModalCategoriasComponent) modalCategorias!: ModalCategoriasComponent;

  public basicSelectedOption: number = 10;
  public ColumnMode = ColumnMode;
  public currentUserStore: UsuariosI;
  public toastStyle: object = {};
  public columnsWithSearch: string[] = [];
  public categorias: CategoriasI[] = [];
  public temp = [];
  public loading: boolean = false;
  public error: string | null = null;


  updateFilter(event) {
    // get the value of the key pressed and make it lowercase
    let filter = event.target.value.toLowerCase();
    // assign filtered matches to the active datatable
    this.categorias = this.temp.filter(item => {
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


  getAllCategorias() {
    this.loading = true;

    this._service.getAllCategorias([0, 1])
      .pipe(
        takeUntil(this._unsubscribeAll),
        finalize(() => this.loading = false)
      )
      .subscribe({
        next: (respuesta) => {
          this.categorias = respuesta;
          this.temp = this.categorias;
          (this.categorias.length > 0) ? this.columnsWithSearch = Object.keys(this.temp[0]) : '';
          this.error = null;
          this.toastrSuccess();
        },
        error: (err) => {
          this.toastrError();
          console.error('Error al obtener datos: ', err);
        }
      });
  }

  editCategoria(item: any) {
    this.modalCategorias.LoadEditData(item);
  }


  deleteCategoria(item: number) {

    if (confirm("Deseas eliminar el registro seleccionado?")) {
      this._service.removeCategoria(item, this.currentUserStore.id_usuario)
        .pipe(takeUntil(this._unsubscribeAll))
        .subscribe({
          next: response => {
            console.log('Respuesta:', response);
            this.toastrSuccess();
            this.getAllCategorias();
          },
          error: err => {
            console.log('Error:' + JSON.stringify(err));
            this.toastrError();

          }
        });

    }

  }


  ngOnInit(): void {
    this.contentHeader = {
      headerTitle: 'Categorías',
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
            name: 'Categorías',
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



