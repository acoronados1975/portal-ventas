import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PaymentsComponent } from './payments.component';
import { TranslateModule } from '@ngx-translate/core';
import { CoreCommonModule } from '@core/common.module';
import { RouterModule } from '@angular/router';
import { AuthGuard } from 'app/auth/helpers';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { PermissionGuard } from 'app/core/services/permissionguard.service';
import { NgSelectModule } from '@ng-select/ng-select';
import { ContentHeaderModule } from 'app/layout/components/content-header/content-header.module';
import { NgxDatatableModule } from "@swimlane/ngx-datatable";
import { CardSnippetModule } from '@core/components/card-snippet/card-snippet.module';
import { NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
import { CoreTouchspinModule } from '@core/components/core-touchspin/core-touchspin.module';
import { ModalPaymentComponent } from 'app/main/components/modal-payment/modal-payment.component';
import { ModalCancelPagoComponent } from 'app/main/components/modal-cancel-pago/modal-cancel-pago.component';

const routes = [
  {
    path: 'payments',
    canActivate: [AuthGuard, PermissionGuard],
    data: {route: 'ventas/payments', 
    animation: 'todo', permission: 'pagos_module' },
    component: PaymentsComponent,
  }
];

@NgModule({
  declarations: [PaymentsComponent, ModalPaymentComponent, ModalCancelPagoComponent],
  imports: [RouterModule.forChild(routes), NgxDatatableModule, NgbModule, TranslateModule, CoreCommonModule, NgbModalModule, CoreTouchspinModule, CardSnippetModule,
    CommonModule, ContentHeaderModule, NgSelectModule
  ],
  exports:[PaymentsComponent]
})
export class PaymentsModule { }