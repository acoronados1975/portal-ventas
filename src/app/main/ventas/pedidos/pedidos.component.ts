import { Component, OnDestroy, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { ToastrService, GlobalConfig } from 'ngx-toastr';
import { ColumnMode, DatatableComponent, SelectionType } from '@swimlane/ngx-datatable';
import { VentaI, UsuariosI } from '../../models';
import { ApiService } from 'app/servicios/api.service';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { ModalVentasComponent } from 'app/main/components/modal-ventas/modal-ventas.component';
import { ModalViewventaComponent } from 'app/main/components/modal-viewventa/modal-viewventa.component';
import { ModalPagosdiferidosComponent } from 'app/main/components/modal-pagosdiferidos/modal-pagosdiferidos.component';
import { ModalTarjetaComponent } from 'app/main/components/modal-tarjeta/modal-tarjeta.component';
import { ModalConceptoComponent } from 'app/main/components/modal-concepto/modal-concepto.component';
import { PermissionService } from 'app/core/services/permission.service';
import { ModalCancelVentaComponent } from 'app/main/components/modal-cancel-venta/modal-cancel-venta.component';
import { ModalCancelarDiferidosComponent } from 'app/main/components/modal-cancelar-diferidos/modal-cancelar-diferidos.component';

@Component({
  selector: 'app-pedidos',
  templateUrl: './pedidos.component.html',
  styleUrls: ['./pedidos.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class PedidosComponent implements OnInit, OnDestroy {

  public contentHeader: object
  private _unsubscribeAll: Subject<any>;

  constructor(private _service: ApiService, private toastr: ToastrService, public permissionService: PermissionService) {

    this.currentUserStore = JSON.parse(localStorage.getItem('currentUserStore'));
    this._unsubscribeAll = new Subject();
    this.getAllPedidos();

    this._service.Refreshrequired.subscribe(result => {
      this.getAllPedidos();
    });
  }


  @ViewChild(ModalVentasComponent) modalVenta!: ModalVentasComponent;
  @ViewChild(ModalViewventaComponent) modalViewVenta!: ModalViewventaComponent;
  @ViewChild(ModalPagosdiferidosComponent) modalDiferidos!: ModalPagosdiferidosComponent;
  @ViewChild(ModalTarjetaComponent) modalTarjeta!: ModalTarjetaComponent;
  @ViewChild(ModalConceptoComponent) modalConcepto!: ModalConceptoComponent;
  @ViewChild(ModalCancelVentaComponent) modalCancel!: ModalCancelVentaComponent;
  @ViewChild(ModalCancelarDiferidosComponent) modalCancelarDiferido!: ModalCancelarDiferidosComponent;

  public basicSelectedOption: number = 10;
  public ColumnMode = ColumnMode;
  columnsWithSearch: string[] = [];
  public toastStyle: object = {};
  ventas: VentaI[] = [];
  temp = [];
  loading: boolean = false;
  error: string | null = null;
  public currentUserStore: UsuariosI;


  updateFilter(event) {
    const filter = event.target.value.toLowerCase();

    this.ventas = this.temp.filter(item => {
      const flatString = this.flattenObject(item).toLowerCase();
      return flatString.includes(filter);
    });
  }

  /**
   * Esta función convierte TODO el objeto en un solo string plano
   * incluyendo objetos y arrays
   */
  flattenObject(obj: any): string {
    let result = '';

    function recurse(value: any) {
      if (value === null || value === undefined) {
        return;
      }
      if (typeof value === 'object') {
        for (const key in value) {
          if (value.hasOwnProperty(key)) {
            recurse(value[key]);
          }
        }
      } else {
        result += ' ' + value.toString();
      }
    }

    recurse(obj);

    return result;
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


  getAllPedidos() {
    this.loading = true;

    this._service.getAllVentas()
      .pipe(
        takeUntil(this._unsubscribeAll),
        finalize(() => this.loading = false)
      )
      .subscribe({
        next: (respuesta) => {
          this.ventas = respuesta;

          this.temp = this.ventas;
          (this.ventas.length > 0) ? this.columnsWithSearch = Object.keys(this.temp[0]) : '';
          this.error = null;
          this.toastrSuccess();
        },
        error: (err) => {
          this.toastrError();
          console.error('Error al obtener datos: ', err);
        }
      });
  }

  view(item: any) {
    this.modalViewVenta.open(item);
  }

  concepto(item: any) {

    this.modalConcepto.open(item);
  }

  diferir(item: any) {
    this.modalDiferidos.open(item);
  }


  card(item: any) {
    this.modalTarjeta.open(item);
  }

  cancelVenta(item: any) {
    this.modalCancel.open(item);
  }


  cancelDiferido(item: any) {
    this.modalCancelarDiferido.open(item);
  }

  ngOnInit(): void {
    this.contentHeader = {
      headerTitle: 'Ventas',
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
            name: 'Ventas',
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

