import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UsuariosComponent } from './usuarios.component';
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
import { CompUsuarioComponent } from 'app/main/components/usuarios/comp-usuario/comp-usuario.component';

const routes = [
  {
    path: 'usuarios',
    canActivate: [AuthGuard, PermissionGuard],
    data: {route: 'usuarios/usuarios', animation: 'todo', permission: 'usuarios_module' },
    component: UsuariosComponent,
  }
];

@NgModule({
  declarations: [UsuariosComponent, CompUsuarioComponent],
  imports: [RouterModule.forChild(routes), NgxDatatableModule, TranslateModule, CoreCommonModule, NgbModalModule, CoreTouchspinModule, CardSnippetModule,
    CommonModule, ContentHeaderModule, NgSelectModule
  ],
  exports:[UsuariosComponent]
})
export class UsuariosModule { }
