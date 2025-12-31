import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AvalesComponent } from './avales.component';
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
import { ModalAvalesComponent } from 'app/main/components/modal-avales/modal-avales.component';
import { CoreDirectivesModule } from '@core/directives/directives';
import { PermissionGuard } from 'app/core/services/permissionguard.service';

const routes = [
  {
    path: 'avales',
    canActivate: [AuthGuard, PermissionGuard],
    data: { route: 'clientes/avales', animation: 'todo', permission: 'avales_module' },
    component: AvalesComponent,
  }
];

@NgModule({
  declarations: [AvalesComponent, ModalAvalesComponent],
  imports: [RouterModule.forChild(routes), NgxDatatableModule, TranslateModule, NgbModule, CoreCommonModule, NgbModalModule, CoreTouchspinModule, CardSnippetModule,
    CommonModule, ContentHeaderModule, NgSelectModule, CoreDirectivesModule, FormsModule
  ],
  exports: [AvalesComponent]
})
export class AvalesModule { }
