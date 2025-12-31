import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PedidosComponent } from './pedidos.component';
import { TranslateModule } from '@ngx-translate/core';
import { CoreCommonModule } from '@core/common.module';
import { RouterModule } from '@angular/router';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { AuthGuard } from 'app/auth/helpers';
import { PermissionGuard } from 'app/core/services/permissionguard.service';
import { NgSelectModule } from '@ng-select/ng-select';
import { ContentHeaderModule } from 'app/layout/components/content-header/content-header.module';
import { NgxDatatableModule } from "@swimlane/ngx-datatable";
import { CardSnippetModule } from '@core/components/card-snippet/card-snippet.module';
import { NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
import { CoreTouchspinModule } from '@core/components/core-touchspin/core-touchspin.module';
import { ModalVentasComponent } from 'app/main/components/modal-ventas/modal-ventas.component';
import { ModalViewventaComponent } from 'app/main/components/modal-viewventa/modal-viewventa.component';
import { ModalPagosdiferidosComponent } from 'app/main/components/modal-pagosdiferidos/modal-pagosdiferidos.component';
import { ModalTarjetaComponent } from 'app/main/components/modal-tarjeta/modal-tarjeta.component';
import { ModalConceptoComponent } from 'app/main/components/modal-concepto/modal-concepto.component';
import { ModalCancelVentaComponent } from 'app/main/components/modal-cancel-venta/modal-cancel-venta.component';
import { ModalCancelarDiferidosComponent } from 'app/main/components/modal-cancelar-diferidos/modal-cancelar-diferidos.component';

const routes = [
  {
    path: 'pedidos',
    canActivate: [AuthGuard, PermissionGuard],
    data: {route: 'ventas/pedidos', animation: 'todo', permission: 'ventas_module' },
    component: PedidosComponent,
  }
];

@NgModule({
  declarations: [PedidosComponent, ModalVentasComponent, ModalViewventaComponent, ModalPagosdiferidosComponent, ModalTarjetaComponent, ModalConceptoComponent, ModalCancelVentaComponent, ModalCancelarDiferidosComponent],
  imports: [RouterModule.forChild(routes), NgxDatatableModule, NgbModule,TranslateModule, CoreCommonModule, NgbModalModule, CoreTouchspinModule, CardSnippetModule,
    CommonModule, ContentHeaderModule, NgSelectModule
  ],
  exports:[PedidosComponent]
})
export class PedidosModule { }
