
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { CoreCommonModule } from '@core/common.module';
import { RouterModule } from '@angular/router';
import { AuthGuard } from 'app/auth/helpers';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { ContentHeaderModule } from 'app/layout/components/content-header/content-header.module';
import { NgxDatatableModule } from "@swimlane/ngx-datatable";
import { CardSnippetModule } from '@core/components/card-snippet/card-snippet.module';
import { NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
import { CoreTouchspinModule } from '@core/components/core-touchspin/core-touchspin.module';
import { CoordenadasComponent } from './coordenadas.component';
import { PermissionGuard } from 'app/core/services/permissionguard.service';

const routes = [
  {
    path: 'coordenadas',
    canActivate: [AuthGuard, PermissionGuard],
    data: {
      route: 'configuracion/coordenadas',
      animation: 'todo',
      permission: 'marcas_module'
    },
    component: CoordenadasComponent,
  }
];

@NgModule({
  declarations: [CoordenadasComponent],
  imports: [RouterModule.forChild(routes), NgxDatatableModule, NgbModule, TranslateModule, CoreCommonModule, NgbModalModule, CoreTouchspinModule, CardSnippetModule,
    CommonModule, ContentHeaderModule, NgSelectModule
  ],
  exports: [CoordenadasComponent]
})
export class CoordenadasModule { }
