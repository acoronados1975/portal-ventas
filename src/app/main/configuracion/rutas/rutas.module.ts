import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RutasComponent } from './rutas.component';
import { TranslateModule } from '@ngx-translate/core';
import { CoreCommonModule } from '@core/common.module';
import { RouterModule } from '@angular/router';
import { GoogleMapsModule } from '@angular/google-maps';
import { AuthGuard } from 'app/auth/helpers';
import { PermissionGuard } from 'app/core/services/permissionguard.service';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { ContentHeaderModule } from 'app/layout/components/content-header/content-header.module';
import { NgxDatatableModule } from "@swimlane/ngx-datatable";
import { CardSnippetModule } from '@core/components/card-snippet/card-snippet.module';
import { NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
import { CoreTouchspinModule } from '@core/components/core-touchspin/core-touchspin.module';
import { ModalRoutesComponent } from 'app/main/components/modal-routes/modal-routes.component';
import { ModalMapsComponent } from 'app/main/components/modal-maps/modal-maps.component';

const routes = [
  {
    path: 'rutas',
    canActivate: [AuthGuard, PermissionGuard],
    data: {route: 'configuracion/rutas', 
    animation: 'todo', permission: 'rutas_module' },
    component: RutasComponent,
  }
];

@NgModule({
  declarations: [RutasComponent, ModalRoutesComponent, ModalMapsComponent],
  imports: [RouterModule.forChild(routes), NgxDatatableModule, NgbModule, TranslateModule, CoreCommonModule, NgbModalModule, CoreTouchspinModule, CardSnippetModule,
    CommonModule, ContentHeaderModule, NgSelectModule, GoogleMapsModule
  ],
  exports:[RutasComponent]
})
export class RutasModule { }
