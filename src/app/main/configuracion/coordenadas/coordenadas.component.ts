import { Component, OnDestroy, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { ColumnMode, DatatableComponent, SelectionType } from '@swimlane/ngx-datatable';
import { ApiService } from 'app/servicios/api.service';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { PermissionService } from 'app/core/services/permission.service';
import { CoordenadaCampo, UsuariosI } from '../../models';

@Component({
  selector: 'app-coordenadas',
  templateUrl: './coordenadas.component.html',
  styleUrls: ['./coordenadas.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class CoordenadasComponent implements OnInit {

  public contentHeader: object
  private _unsubscribeAll: Subject<any>;
  editing: { [key: string]: boolean } = {};


  constructor(private _service: ApiService, private toastr: ToastrService, public permissionService: PermissionService) {

    this.currentUserStore = JSON.parse(localStorage.getItem('currentUserStore'));
    this._unsubscribeAll = new Subject();
    this.getCoordenadas();

    this._service.Refreshrequired.subscribe(result => {
      this.getCoordenadas();
    });
  }


  public basicSelectedOption: number = 10;
  public ColumnMode = ColumnMode;
  public columnsWithSearch: string[] = [];
  public toastStyle: object = {};
  public coordenadas: CoordenadaCampo[] = [];
  public temp = [];
  public loading: boolean = false;
  public error: string | null = null;
  public currentUserStore: UsuariosI;

  updateFilter(event) {
    // get the value of the key pressed and make it lowercase
    let filter = event.target.value.toLowerCase();
    // assign filtered matches to the active datatable
    this.coordenadas = this.temp.filter(item => {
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


  getCoordenadas() {
    this.loading = true;

    this._service.getCoordenadas()
      .pipe(
        takeUntil(this._unsubscribeAll),
        finalize(() => this.loading = false)
      )
      .subscribe({
        next: (respuesta) => {
          this.coordenadas = respuesta;
          this.temp = this.coordenadas;
          (this.coordenadas.length > 0) ? this.columnsWithSearch = Object.keys(this.temp[0]) : '';
          this.error = null;
          this.toastrSuccess();
        },
        error: (err) => {
          this.toastrError();
          console.error('Error al obtener datos: ', err);
        }
      });
  }

  editBrand(item: any) {

  }


  updateValue(event: any, cell: string, rowIndex: number) {
    const newValue = event.target.value;
    this.editing[rowIndex + '-' + cell] = false;

    // valor anterior
    const oldValue = this.coordenadas[rowIndex][cell];

    // actualizar en el array local
    this.coordenadas[rowIndex][cell] = newValue;
    this.coordenadas = [...this.coordenadas]; // refrescar la tabla

    // payload minimal (solo el campo cambiado)
    const payload = {
      [cell]: newValue
    };

    const id = this.coordenadas[rowIndex].id;

    console.log('Enviando actualización:', { id, payload });

    // llamada a API
    this._service.updateCoordenada(id, payload).subscribe({
      next: (res) => {
        console.log('Campo actualizado correctamente', res);
        this.toastr.success(`Se actualizó ${cell} correctamente`);
      },
      error: (err) => {
        console.error('Error al actualizar campo', err);
        this.toastr.error('Error al actualizar el campo');

        // revertir valor si falla
        this.coordenadas[rowIndex][cell] = oldValue;
        this.coordenadas = [...this.coordenadas];
      }
    });
  }


  ngOnInit(): void {
    this.contentHeader = {
      headerTitle: 'Coordenadas',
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
            name: 'Coordenadas',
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
