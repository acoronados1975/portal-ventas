import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { ToastrService, GlobalConfig } from 'ngx-toastr';
import { ColumnMode, DatatableComponent, SelectionType } from '@swimlane/ngx-datatable';
import { UsuariosI } from '../../models';
import { ApiService } from 'app/servicios/api.service';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { CompUsuarioComponent } from 'app/main/components/usuarios/comp-usuario/comp-usuario.component';
import { PermissionService } from 'app/core/services/permission.service';

@Component({
  selector: 'app-usuarios',
  templateUrl: './usuarios.component.html',
  styleUrls: ['./usuarios.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class UsuariosComponent implements OnInit {

  public contentHeader: object
  private _unsubscribeAll: Subject<any>;

  constructor(private api: ApiService, private toastr: ToastrService, public permissionService: PermissionService) {

    this.currentUserStore = JSON.parse(localStorage.getItem('currentUserStore'));

    this._unsubscribeAll = new Subject();
    this.getAllUsers();

    this.api.Refreshrequired.subscribe(result => {
      this.getAllUsers();
    });


  }

  @ViewChild(CompUsuarioComponent) compUsers!: CompUsuarioComponent;

  public basicSelectedOption: number = 10;
  public ColumnMode = ColumnMode;
  public columnsWithSearch: string[] = [];
  public toastStyle: object = {};
  public usuarios: UsuariosI[] = [];
  public temp = [];
  public loading: boolean = false;
  public error: string | null = null;
  public currentUserStore: UsuariosI;


  updateFilter(event) {
    const filter = event.target.value.toLowerCase();

    this.usuarios = this.temp.filter(item => {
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



  editCustomer(item: any) {
    this.compUsers.LoadEditData(item);
  }

  deleteCustomer(item: number) {

    if (confirm("Deseas eliminar el registro seleccionado?")) {
      this.api.removeUsuario(item, this.currentUserStore.id_usuario)
        .pipe(takeUntil(this._unsubscribeAll))
        .subscribe({         
          next: response => {
            console.log('Respuesta:', response);
            this.toastrSuccess();
            this.getAllUsers();
          },
          error: err => {
            console.log('Error:' + JSON.stringify(err));
            this.toastrError();

          }
        });

    }

  }

  getAllUsers() {
    this.loading = true;

    this.api.getAllUsers([0, 1], [], ['operativo'])
      .pipe(
        takeUntil(this._unsubscribeAll),
        finalize(() => this.loading = false)
      )
      .subscribe({
        next: (respuesta) => {
          this.usuarios = respuesta;
          this.temp = this.usuarios;
          this.error = null;
          this.toastrSuccess();
        },
        error: (err) => {
          this.toastrError();
          console.error('Error al obtener datos', err);
        }
      });
  }

  editUser(item: any) {
    this.compUsers.LoadEditData(item);
  }


  ngOnInit(): void {

    this.contentHeader = {
      headerTitle: 'Usuarios',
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
            name: 'Usuarios',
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
