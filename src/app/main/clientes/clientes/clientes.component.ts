import { Component, OnDestroy, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { ToastrService, GlobalConfig } from 'ngx-toastr';
import { ColumnMode, DatatableComponent, SelectionType } from '@swimlane/ngx-datatable';
import { ClientesI, UsuariosI } from '../../models';
import { ApiService } from 'app/servicios/api.service';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { CompClientesComponent } from 'app/main/components/clientes/comp-clientes/comp-clientes.component';
import { ModalViewclienteComponent } from 'app/main/components/modal-viewcliente/modal-viewcliente.component';
import { ModalImportClienteComponent } from 'app/main/components/modal-import-cliente/modal-import-cliente.component';
import { ModalAvalesComponent } from 'app/main/components/modal-avales/modal-avales.component';
import { PermissionService } from 'app/core/services/permission.service';

@Component({
  selector: 'app-clientes',
  templateUrl: './clientes.component.html',
  styleUrls: ['./clientes.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class ClientesComponent implements OnInit, OnDestroy {

  public contentHeader: object
  private _unsubscribeAll: Subject<any>;

  constructor(private api: ApiService, private toastr: ToastrService, public permissionService: PermissionService) {

    this.currentUserStore = JSON.parse(localStorage.getItem('currentUserStore'));

    this._unsubscribeAll = new Subject();
    this.getAllCustomers();

    this.api.Refreshrequired.subscribe(result => {
      this.getAllCustomers();
    });


  }

  @ViewChild(CompClientesComponent) compCustomers!: CompClientesComponent;
  @ViewChild(ModalViewclienteComponent) modalViewCliente!: ModalViewclienteComponent;
  @ViewChild(ModalImportClienteComponent) modalImportClienteComponent!: ModalImportClienteComponent;
  @ViewChild(ModalAvalesComponent) modalAval!: ModalAvalesComponent;

  public basicSelectedOption: number = 10;
  public ColumnMode = ColumnMode;
  columnsWithSearch: string[] = [];
  public toastStyle: object = {};
  customers: ClientesI[] = [];
  temp = [];
  loading: boolean = false;
  error: string | null = null;
  public currentUserStore: UsuariosI;


  updateFilter(event) {

    // get the value of the key pressed and make it lowercase
    let filter = event.target.value.toLowerCase();

    // assign filtered matches to the active datatable
    this.customers = this.temp.filter(item => {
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


  getAllCustomers() {
    this.loading = true;

    this.api.getAllCustomers([0, 1], [], ['cliente', 'operativo'])
      .pipe(
        takeUntil(this._unsubscribeAll),
        finalize(() => this.loading = false)
      )
      .subscribe({
        next: (respuesta) => {
          this.customers = respuesta;
          this.temp = this.customers;
          this.columnsWithSearch = Object.keys(this.temp[0]);
          this.error = null;
          this.toastrSuccess();
        },
        error: (err) => {
          this.toastrError();
          console.error('Error al obtener datos: ', err);
        }
      });
  }

  editCustomer(item: any) {
    this.compCustomers.LoadEditData(item);
  }


  viewCliente(item: any) {
    this.modalViewCliente.open(item);
  }

  aval(item: any){
    this.modalAval.LoadEditData(item);
  }


  deleteCustomer(item: number) {

    if (confirm("Deseas eliminar el registro seleccionado?")) {
      this.api.removeCustomer(item, this.currentUserStore.id_usuario)
        .pipe(takeUntil(this._unsubscribeAll))
        .subscribe({
          next: response => {
            console.log('Respuesta:', response);
            this.toastrSuccess();
            this.getAllCustomers();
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
            name: 'Clientes',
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
