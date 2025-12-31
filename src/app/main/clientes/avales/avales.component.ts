
import { Component, OnDestroy, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { ToastrService, GlobalConfig } from 'ngx-toastr';
import { ColumnMode, DatatableComponent, SelectionType } from '@swimlane/ngx-datatable';
import { Aval, UsuariosI } from '../../models';
import { ApiService } from 'app/servicios/api.service';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { ModalAvalesComponent } from 'app/main/components/modal-avales/modal-avales.component';
import { PermissionService } from 'app/core/services/permission.service';


@Component({
  selector: 'app-avales',
  templateUrl: './avales.component.html',
  styleUrls: ['./avales.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class AvalesComponent implements OnInit, OnDestroy {

  public contentHeader: object
  private _unsubscribeAll: Subject<any>;

  constructor(private api: ApiService, private toastr: ToastrService, public permissionService: PermissionService) {

    this.currentUserStore = JSON.parse(localStorage.getItem('currentUserStore'));

    this._unsubscribeAll = new Subject();
    this.getAllAvales();

    this.api.Refreshrequired.subscribe(result => {
      this.getAllAvales();
    });


  }

  @ViewChild(ModalAvalesComponent) modalAval!: ModalAvalesComponent;

  public basicSelectedOption: number = 10;
  public ColumnMode = ColumnMode;
  columnsWithSearch: string[] = [];
  public toastStyle: object = {};
  avales: Aval[] = [];
  temp = [];
  loading: boolean = false;
  error: string | null = null;
  public currentUserStore: UsuariosI;


  updateFilter(event) {

    // get the value of the key pressed and make it lowercase
    let filter = event.target.value.toLowerCase();

    // assign filtered matches to the active datatable
    this.avales = this.temp.filter(item => {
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
    this.toastr.success('👋 Datos recibidos.', 'Success!', {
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


  getAllAvales() {
    this.loading = true;

    this.api.getAllAvales([0, 1])
      .pipe(
        takeUntil(this._unsubscribeAll),
        finalize(() => this.loading = false)
      )
      .subscribe({
        next: (respuesta) => {
          this.avales = respuesta;

          this.temp = this.avales;

          if (this.temp.length > 0) {
            this.columnsWithSearch = Object.keys(this.temp[0]);
          } else {
            this.columnsWithSearch = [];
          }


          this.error = null;
          this.toastrSuccess();
        },
        error: (err) => {
          this.toastrError();
          console.error('Error al obtener datos: ', err);
        }
      });
  }

  editAval(item: any) {
    this.modalAval.LoadEditData(item);
  }


  viewCliente(item: any) {
    this.modalAval.open();
  }


  aval(item: any) {
    this.modalAval.open();
  }


  deleteAval(item: number) {

    if (confirm("Deseas eliminar el registro seleccionado?")) {
      this.api.removeAval(item, this.currentUserStore.id_usuario)
        .pipe(takeUntil(this._unsubscribeAll))
        .subscribe({
          next: response => {
            console.log('Respuesta:', response);
            this.toastrSuccess();
            this.getAllAvales();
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
      headerTitle: 'Clientes',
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
            name: 'Avales',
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
