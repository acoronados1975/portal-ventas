import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductosComponent } from './productos.component';
import { TranslateModule } from '@ngx-translate/core';
import { CoreCommonModule } from '@core/common.module';
import { RouterModule } from '@angular/router';
import { AuthGuard } from 'app/auth/helpers';
import { PermissionGuard } from 'app/core/services/permissionguard.service';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { ContentHeaderModule } from 'app/layout/components/content-header/content-header.module';
import { NgxDatatableModule } from "@swimlane/ngx-datatable";
import { CardSnippetModule } from '@core/components/card-snippet/card-snippet.module';
import { NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
import { CoreTouchspinModule } from '@core/components/core-touchspin/core-touchspin.module';
import { ModalProductosComponent } from 'app/main/components/modal-productos/modal-productos.component';
import { ModalViewproductComponent } from 'app/main/components/modal-viewproduct/modal-viewproduct.component';
import { ModalImageproductComponent } from 'app/main/components/modal-imageproduct/modal-imageproduct.component';


const routes = [
  {
    path: 'productos',
    canActivate: [AuthGuard, PermissionGuard],
    data: {route: 'productos/productos', 
    animation: 'todo', permission: 'productos_module' },
    component: ProductosComponent,
  }
];

@NgModule({
  declarations: [ProductosComponent, ModalProductosComponent, ModalViewproductComponent, ModalImageproductComponent],
  imports: [RouterModule.forChild(routes), NgxDatatableModule, NgbModule,TranslateModule, CoreCommonModule, NgbModalModule, CoreTouchspinModule, CardSnippetModule,
    CommonModule, ContentHeaderModule, NgSelectModule
  ],
  exports:[ProductosComponent]
})
export class ProductosModule { }