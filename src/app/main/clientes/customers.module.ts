import { NgModule } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FullCalendarModule } from '@fullcalendar/angular';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import listPlugin from '@fullcalendar/list';
import timeGridPlugin from '@fullcalendar/timegrid';
import { ClientesModule } from './clientes/clientes.module';
import { CuentasClienteModule } from './cuentas-cliente/cuentas-cliente.module';
import { AvalesModule } from './avales/avales.module';

const routes: Routes = [
  {
    path: 'clientes',
    loadChildren: () => import('./clientes/clientes.module').then(m => m.ClientesModule)
  },
  {
    path: 'cuentas',
    loadChildren: () => import('./cuentas-cliente/cuentas-cliente.module').then(m => m.CuentasClienteModule)
  },
  {
    path: 'avales',
    loadChildren: () => import('./avales/avales.module').then(m => m.AvalesModule)
  },
];

FullCalendarModule.registerPlugins([dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin]);

@NgModule({
  declarations: [ 
  ],
  imports: [
    CommonModule, ClientesModule, CuentasClienteModule, AvalesModule,RouterModule.forChild(routes)
  ],
   providers:[CurrencyPipe]
})
export class CustomersModule { }