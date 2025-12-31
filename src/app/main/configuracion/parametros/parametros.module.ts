import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ParametrosComponent } from './parametros.component';
import { TranslateModule } from '@ngx-translate/core';
import { CoreCommonModule } from '@core/common.module';
import { RouterModule } from '@angular/router';
import { AuthGuard } from 'app/auth/helpers';
import { PermissionGuard } from 'app/core/services/permissionguard.service';
import { NgSelectModule } from '@ng-select/ng-select';
import { ContentHeaderModule } from 'app/layout/components/content-header/content-header.module';
import { NgxDatatableModule } from "@swimlane/ngx-datatable";
import { CardSnippetModule } from '@core/components/card-snippet/card-snippet.module';
import { NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
import { CoreTouchspinModule } from '@core/components/core-touchspin/core-touchspin.module';
import { ModalParametrosComponent } from 'app/main/components/modal-parametros/modal-parametros.component';

const routes = [
  {
    path: 'parametros',
    canActivate: [AuthGuard, PermissionGuard],
    data: {route: 'configuracion/parametros', 
    animation: 'todo', permission: 'parametros_module'  },
    component: ParametrosComponent,
  }
];

@NgModule({
  declarations: [ParametrosComponent, ModalParametrosComponent],
  imports: [RouterModule.forChild(routes), NgxDatatableModule, TranslateModule, CoreCommonModule, NgbModalModule, CoreTouchspinModule, CardSnippetModule,
    CommonModule, ContentHeaderModule, NgSelectModule
  ],
  exports:[ParametrosComponent]
})
export class ParametrosModule { }