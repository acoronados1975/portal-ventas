import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { NgApexchartsModule } from 'ng-apexcharts';
import { CoreCommonModule } from '@core/common.module';

import { ContentHeaderModule } from 'app/layout/components/content-header/content-header.module';
import { SampleComponent } from './sample.component';
import { HomeComponent } from './home.component';
import { NgxDatatableModule } from "@swimlane/ngx-datatable";

const routes = [
  {
    path: 'sample',
    component: SampleComponent,
    data: { animation: 'sample' }
  },
  {
    path: 'home',
    component: HomeComponent,
    data: { animation: 'home' },

  }
];

@NgModule({
  declarations: [SampleComponent, HomeComponent],
  imports: [RouterModule.forChild(routes), NgxDatatableModule, ContentHeaderModule, TranslateModule, CoreCommonModule, NgApexchartsModule],
  exports: [SampleComponent, HomeComponent],
  providers: [],
})
export class SampleModule {}
