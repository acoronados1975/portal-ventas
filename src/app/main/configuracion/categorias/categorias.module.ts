import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CategoriasComponent } from './categorias.component';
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
import { ModalCategoriasComponent } from 'app/main/components/modal-categorias/modal-categorias.component';


const routes = [
  {
    path: 'categorias',
    canActivate: [AuthGuard, PermissionGuard],
    data: {route: 'configuracion/categorias', 
    animation: 'todo', permission: 'categorias_module' },
    component: CategoriasComponent,
  }
];

@NgModule({
  declarations: [CategoriasComponent, ModalCategoriasComponent],
  imports: [RouterModule.forChild(routes), NgxDatatableModule, NgbModule,TranslateModule, CoreCommonModule, NgbModalModule, CoreTouchspinModule, CardSnippetModule,
    CommonModule, ContentHeaderModule, NgSelectModule
  ],
  exports:[CategoriasComponent]
})
export class CategoriasModule { }
