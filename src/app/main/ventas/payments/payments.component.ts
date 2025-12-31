import { Component, OnDestroy, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { ToastrService, GlobalConfig } from 'ngx-toastr';
import { ColumnMode, DatatableComponent, SelectionType } from '@swimlane/ngx-datatable';
import { PaymentsI, UsuariosI } from '../../models';
import { ApiService } from 'app/servicios/api.service';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { ModalPaymentComponent } from 'app/main/components/modal-payment/modal-payment.component';
import { PermissionService } from 'app/core/services/permission.service';
import { ModalCancelPagoComponent } from 'app/main/components/modal-cancel-pago/modal-cancel-pago.component';

@Component({
  selector: 'app-payments',
  templateUrl: './payments.component.html',
  styleUrls: ['./payments.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class PaymentsComponent implements OnInit, OnDestroy {

  public contentHeader: object
  private _unsubscribeAll: Subject<any>;

  constructor(private _service: ApiService, private toastr: ToastrService, public permissionService: PermissionService) {

    this.currentUserStore = JSON.parse(localStorage.getItem('currentUserStore'));
    this._unsubscribeAll = new Subject();
    this.getAllPayments();

    this._service.Refreshrequired.subscribe(result => {
      this.getAllPayments();
    });


  }
  

    @ViewChild(ModalPaymentComponent) modalPayments!: ModalPaymentComponent;
    @ViewChild(ModalCancelPagoComponent) modalCancel!: ModalCancelPagoComponent;

    public basicSelectedOption: number = 10;
    public ColumnMode = ColumnMode;
    columnsWithSearch: string[] = [];
    public toastStyle: object = {};
    payments: PaymentsI[] = [];
    temp = [];
    loading: boolean = false;
    error: string | null = null;
    public currentUserStore: UsuariosI;
  
  
    updateFilter(event) {
      // get the value of the key pressed and make it lowercase
      let filter = event.target.value.toLowerCase();
        // assign filtered matches to the active datatable
      this.payments = this.temp.filter(item => {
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
  
  
    getAllPayments() {
      this.loading = true;
  
      this._service.getAllPayments()
        .pipe(
          takeUntil(this._unsubscribeAll),
          finalize(() => this.loading = false)
        )
        .subscribe({
          next: (respuesta) => {
            this.payments = respuesta;

            this.temp = this.payments;
            (this.payments.length>0)?this.columnsWithSearch = Object.keys(this.temp[0]):'';
            this.error = null;
            this.toastrSuccess();
          },
          error: (err) => {
            this.toastrError();
            console.error('Error al obtener datos: ', err);
          }
        });
    }
  
    cancelPayment(item: any) {
      this.modalCancel.open(item);
    }


    deletePayment(item: number) {

      if (confirm("Deseas eliminar el registro seleccionado?")) {
        this._service.removePayment(item, this.currentUserStore.id_usuario)
        .pipe(takeUntil(this._unsubscribeAll))
        .subscribe({
          next: response => {
            console.log('Respuesta:', response);
            this.toastrSuccess();
            this.getAllPayments();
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
      headerTitle: 'Pagos / cobros',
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
            name: 'Pagos',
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

