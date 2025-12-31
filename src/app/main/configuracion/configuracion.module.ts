import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FullCalendarModule } from '@fullcalendar/angular';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import listPlugin from '@fullcalendar/list';
import { GoogleMapsModule } from '@angular/google-maps';
import timeGridPlugin from '@fullcalendar/timegrid';
import { UsuariosModule } from './usuarios/usuarios.module';
import { CategoriasModule } from './categorias/categorias.module';
import { PermisosModule } from './permisos/permisos.module';
import { RolesModule } from './roles/roles.module';
import { BrandModule } from './brand/brand.module';
import { RutasModule } from './rutas/rutas.module';
import { ParametrosModule } from './parametros/parametros.module';
import { CoordenadasModule } from './coordenadas/coordenadas.module';

const routes: Routes = [
  {
    path: 'usuarios',
    loadChildren: () => import('./usuarios/usuarios.module').then(m => m.UsuariosModule)
  },
  {
    path: 'brand',
    loadChildren: () => import('./brand/brand.module').then(m => m.BrandModule)
  },
    {
    path: 'rutas',
    loadChildren: () => import('./rutas/rutas.module').then(m => m.RutasModule)
  },
  {
    path: 'categorias',
    loadChildren: () => import('./categorias/categorias.module').then(m => m.CategoriasModule)
  },
  {
    path: 'permisos',
    loadChildren: () => import('./permisos/permisos.module').then(m => m.PermisosModule)
  },
  {
    path: 'roles',
    loadChildren: () => import('./roles/roles.module').then(m => m.RolesModule)
  },
  {
    path: 'parametros',
    loadChildren: () => import('./parametros/parametros.module').then(m => m.ParametrosModule)
  },
  {
    path: 'coordenadas',
    loadChildren: () => import('./coordenadas/coordenadas.module').then(m => m.CoordenadasModule)
  }
];

FullCalendarModule.registerPlugins([dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin]);

@NgModule({
  declarations: [],
  imports: [GoogleMapsModule,
    CommonModule, UsuariosModule, CategoriasModule, BrandModule, PermisosModule, ParametrosModule, RutasModule, CoordenadasModule, RolesModule, RouterModule.forChild(routes)
  ]
})
export class ConfiguracionModule { }