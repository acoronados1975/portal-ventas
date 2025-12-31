import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClientesComponent } from './clientes.component';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { CoreCommonModule } from '@core/common.module';
import { RouterModule } from '@angular/router';
import { AuthGuard } from 'app/auth/helpers';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';
import { ContentHeaderModule } from 'app/layout/components/content-header/content-header.module';
import { NgxDatatableModule } from "@swimlane/ngx-datatable";
import { CardSnippetModule } from '@core/components/card-snippet/card-snippet.module';
import { NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
import { CoreTouchspinModule } from '@core/components/core-touchspin/core-touchspin.module';
import { CompClientesComponent } from 'app/main/components/clientes/comp-clientes/comp-clientes.component';
import { ModalViewclienteComponent } from 'app/main/components/modal-viewcliente/modal-viewcliente.component';
import { ModalImportClienteComponent } from 'app/main/components/modal-import-cliente/modal-import-cliente.component';
import { PermissionGuard } from 'app/core/services/permissionguard.service';
import { CoreDirectivesModule } from '@core/directives/directives';

const routes = [
  {
    path: 'clientes',
    canActivate: [AuthGuard, PermissionGuard],
    data: {route: 'clientes/clientes', animation: 'todo', permission: 'clientes_module' },
    component: ClientesComponent,
  }
];

@NgModule({
  declarations: [ClientesComponent, CompClientesComponent, ModalViewclienteComponent, ModalImportClienteComponent],
  imports: [RouterModule.forChild(routes), NgxDatatableModule, TranslateModule, NgbModule, CoreCommonModule, NgbModalModule, CoreTouchspinModule, CardSnippetModule,
    CommonModule, ContentHeaderModule, NgSelectModule, CoreDirectivesModule, FormsModule
  ],
  exports:[ClientesComponent]
})
export class ClientesModule { }
