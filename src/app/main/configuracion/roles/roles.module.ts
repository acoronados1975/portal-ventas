
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RolesComponent } from './roles.component';
import { TranslateModule } from '@ngx-translate/core';
import { CoreCommonModule } from '@core/common.module';
import { RouterModule } from '@angular/router';
import { AuthGuard } from 'app/auth/helpers';
import { PermissionGuard } from 'app/core/services/permissionguard.service';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';
import { ContentHeaderModule } from 'app/layout/components/content-header/content-header.module';
import { NgxDatatableModule } from "@swimlane/ngx-datatable";
import { CardSnippetModule } from '@core/components/card-snippet/card-snippet.module';
import { NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
import { CoreTouchspinModule } from '@core/components/core-touchspin/core-touchspin.module';
import { ModalRolesComponent } from 'app/main/components/modal-roles/modal-roles.component';

const routes = [
  {
    path: 'roles',
    canActivate: [AuthGuard, PermissionGuard],
    data: {route: 'configuracion/roles', 
    animation: 'todo', permission: 'rol_module' },
    component: RolesComponent,
  }
];

@NgModule({
  declarations: [RolesComponent, ModalRolesComponent],
  imports: [RouterModule.forChild(routes), NgxDatatableModule, NgbModule, TranslateModule, CoreCommonModule, NgbModalModule, CoreTouchspinModule, CardSnippetModule,
    CommonModule, ContentHeaderModule, NgSelectModule
  ],
  exports:[RolesComponent]
})
export class RolesModule { }
