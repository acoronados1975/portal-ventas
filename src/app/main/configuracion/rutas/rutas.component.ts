
import { Component, OnDestroy, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { ColumnMode, DatatableComponent, SelectionType } from '@swimlane/ngx-datatable';
import { RutasI, UsuariosI } from '../../models';
import { ApiService } from 'app/servicios/api.service';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { ModalRoutesComponent } from 'app/main/components/modal-routes/modal-routes.component';
import { ModalMapsComponent } from 'app/main/components/modal-maps/modal-maps.component';
import { PermissionService } from 'app/core/services/permission.service';

@Component({
  selector: 'app-rutas',
  templateUrl: './rutas.component.html',
  styleUrls: ['./rutas.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class RutasComponent implements OnInit, OnDestroy {

  public contentHeader: object
  private _unsubscribeAll: Subject<any>;

  constructor(private _service: ApiService, private toastr: ToastrService, public permissionService: PermissionService) {

    this.currentUserStore = JSON.parse(localStorage.getItem('currentUserStore'));
    this._unsubscribeAll = new Subject();
    this.getAllRutas();

    this._service.Refreshrequired.subscribe(result => {
      this.getAllRutas();
    });
  }

  @ViewChild(ModalRoutesComponent) modalRuta!: ModalRoutesComponent;
  @ViewChild(ModalMapsComponent) modalMaps!: ModalMapsComponent;

  public basicSelectedOption: number = 10;
  public ColumnMode = ColumnMode;
  public columnsWithSearch: string[] = [];
  public toastStyle: object = {};
  public rutas: RutasI[] = [];
  public temp = [];
  public loading: boolean = false;
  public error: string | null = null;
  public currentUserStore: UsuariosI;

updateFilter(event) {
  const filter = event.target.value.toLowerCase();

  this.rutas = this.temp.filter(item => {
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

  toastrSuccessMs(ms: string) {
    this.toastr.success(ms, 'Correcto!', {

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


  getAllRutas() {
    this.loading = true;

    this._service.getAllRutas([0,1])
      .pipe(
        takeUntil(this._unsubscribeAll),
        finalize(() => this.loading = false)
      )
      .subscribe({
        next: (respuesta) => {
          this.rutas = respuesta;
          this.temp = this.rutas;
          (this.rutas.length > 0) ? this.columnsWithSearch = Object.keys(this.temp[0]) : '';
          this.error = null;
          this.toastrSuccess();
        },
        error: (err) => {
          this.toastrError();
          console.error('Error al obtener datos: ', err);
        }
      });
  }

  editRuta(item: any) {
    this.modalRuta.LoadEditData(item);
  }

  verMapa(item: any) {
    this.modalMaps.LoadEditData(item);
  }


  deleteRuta(item: number) {

    if (confirm("Deseas eliminar el registro seleccionado?")) {
      this._service.removeRuta(item, this.currentUserStore.id_usuario)
        .pipe(takeUntil(this._unsubscribeAll))
        .subscribe({
          next: response => {
            this.toastrSuccessMs('Registro "' + response.nombre + '" desactivado correctamente!');
            this.getAllRutas();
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
      headerTitle: 'Rutas',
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
            name: 'Rutas',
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



