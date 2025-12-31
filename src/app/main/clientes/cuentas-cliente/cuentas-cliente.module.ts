import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CuentasClienteComponent } from './cuentas-cliente.component';
import { TranslateModule } from '@ngx-translate/core';
import { CoreCommonModule } from '@core/common.module';
import { RouterModule } from '@angular/router';
import { AuthGuard } from 'app/auth/helpers';
import { PermissionGuard } from 'app/core/services/permissionguard.service';
import { CoreDirectivesModule } from '@core/directives/directives';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { ContentHeaderModule } from 'app/layout/components/content-header/content-header.module';
import { NgxDatatableModule } from "@swimlane/ngx-datatable";
import { CardSnippetModule } from '@core/components/card-snippet/card-snippet.module';
import { NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
import { CoreTouchspinModule } from '@core/components/core-touchspin/core-touchspin.module';
import { ModalCuentasClienteComponent } from 'app/main/components/modal-cuentas-cliente/modal-cuentas-cliente.component';

const routes = [
  {
    path: 'cuentas',
    canActivate: [AuthGuard, PermissionGuard],
    data: {route: 'clientes/cuentas-cliente', 
    animation: 'todo', permission: 'cuentas_module' },
    component: CuentasClienteComponent,
  }
];

@NgModule({
  declarations: [CuentasClienteComponent, ModalCuentasClienteComponent],
  imports: [RouterModule.forChild(routes), NgxDatatableModule, CoreDirectivesModule,NgbModule, TranslateModule, CoreCommonModule, NgbModalModule, CoreTouchspinModule, CardSnippetModule,
    CommonModule, ContentHeaderModule, NgSelectModule
  ],
  exports:[CuentasClienteComponent]
})
export class CuentasClienteModule { }