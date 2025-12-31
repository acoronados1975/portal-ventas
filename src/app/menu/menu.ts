import { CoreMenu } from '@core/types'

export const menu: CoreMenu[] = [
  {
    id: 'home',
    title: 'Inicio',
    translate: 'MENU.HOME',
    type: 'item',
    icon: 'home',
    url: 'home'
  },
  {
    id: 'venta',
    type: 'section',
    title: 'Ventas',
    role: ['Admin'],
    icon: 'dollar-sign',
    children: [
      {
        id: 'ventas',
        title: 'Ventas',
        type: 'item',
        icon: 'shopping-cart',
        url: 'ventas/pedidos'
      },
      {
        id: 'payments',
        title: 'Pagos',
        type: 'item',
        icon: 'dollar-sign',
        url: 'ventas/payments'
      }
    ]
  },
  {
    id: 'cliente',
    type: 'section',
    title: 'Clientes',

    role: ['Admin'],
    icon: 'users',
    children: [
      {
        id: 'clientes',
        title: 'Clientes',
        type: 'item',
        icon: 'user',
        url: 'customers/clientes'
      },
      {
        id: 'cuentas',
        title: 'Cuentas',
        type: 'item',
        icon: 'book',
        url: 'customers/cuentas'
      },
      {
        id: 'avales',
        title: 'Avales',
        type: 'item',
        icon: 'user-check',
        url: 'customers/avales'
      }
    ]
  },
  {
    id: 'producto',
    type: 'section',
    title: 'Productos',

    role: ['Admin'],
    icon: 'box',
    children: [
      {
        id: 'productos',
        title: 'Productos',
        type: 'item',
        icon: 'grid',
        url: 'products/productos'
      }
    ]
  },
  {
    id: 'config',
    type: 'section',
    title: 'Configuracion',

    role: ['Admin'],
    icon: 'settings',
    children: [
      {
        id: 'usuarios',
        title: 'Usuarios',
        type: 'item',
        icon: 'user-plus',
        url: 'configuracion/usuarios'
      },
      {
        id: 'brand',
        title: 'Marca',
        type: 'item',
        icon: 'bookmark',
        url: 'configuracion/brand'
      },
      {
        id: 'categorias',
        title: 'Categorias',
        type: 'item',
        icon: 'layers',
        url: 'configuracion/categorias'
      },
      {
        id: 'rutas',
        title: 'Rutas',
        type: 'item',
        icon: 'map',
        url: 'configuracion/rutas'
      },
      {
        id: 'roles',
        title: 'Roles',
        type: 'item',
        icon: 'list',
        url: 'configuracion/roles'
      },
      {
        id: 'parametros',
        title: 'Parámetros',
        type: 'item',
        icon: 'lock',
        url: 'configuracion/parametros'
      },
      {
        id: 'coordenadas',
        title: 'Coordenadas tarjeta',
        type: 'item',
        icon: 'crosshair',
        url: 'configuracion/coordenadas'
      }
    ]
  }
]
