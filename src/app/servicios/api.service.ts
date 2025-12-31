import { HttpClient, HttpParams, HttpResponse, HttpHeaders } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, Subject, of } from "rxjs";
import { environment } from "environments/environment";
import { CreateVentaConceptoI, CoordenadaCampo, cancelPagosDiferidosI, cancelVentaI, ventasSinPagos, ProductosPorAgotarse, cancelPaymentI, UpdateParametroI, Aval, ReporteVentasSemanal, createPagosDiferidosI, deletePaymentI, UpdateRolI, VistaReporteGeneralVentasInterface, deleteUsuarioI, CreateUsuario, createRolI, createPaymentI, UserI, ComparativaSemanal, ComparativaDiferidosPaymentsl, PronosticoCobranzaSemanal, ResumenVentasSemanal, UsuariosI, CuentasI, ParametrosI, createCuentaI, createVentaI, deleteCuentaI, updateCuentaI, ClientesI, UpdateCliente, ProductosI, VentaI, PaymentsI, CategoriasI, BrandsI, PermisosI, RolesI, createBrandsI, updateBrandsI, deleteBrandsI, createCategoriaI, updateCategoriaI, deleteCategoriaI, UpdateProductoI, deleteProductosI, createProductosI, RutasI, createRutaI, deleteRutaI, updateRutaI, UpdateUsuario } from '../main/models';
import { retry, tap, retryWhen, mergeMap, delay, take } from "rxjs/operators";


interface ChatOptions {
  forceMode?: 'rag' | 'sql' | 'qa';
}

@Injectable({
  providedIn: "root",
})
export class ApiService {

  private _refreshrequired = new Subject<void>();
  get Refreshrequired() {
    return this._refreshrequired;
  }

  constructor(private http: HttpClient) { }

  getAllUsers(estatus: number[], roles: number[], perfil: string[]): Observable<UsuariosI[]> {

    let params = new HttpParams();

    estatus.forEach(e => {
      params = params.append('estatus', e.toString());
    });

    roles.forEach(r => {
      params = params.append('roles', r.toString());
    });

    perfil.forEach(p => {
      params = params.append('perfil', p);
    });

    let direccion = environment.apiBack + "/usuarios/getall";
    return this.http
      .get<UsuariosI[]>(direccion, { params })
      .pipe(retry(1));
  }


  getFilterUsers(estatus: number[]): Observable<UsuariosI[]> {
    let params = new HttpParams();
    estatus.forEach(e => {
      params = params.append('estatus', e.toString());
    });

    let direccion = environment.apiBack + "/usuarios/getfilter";
    return this.http
      .get<UsuariosI[]>(direccion, { params })
      .pipe(retry(1));
  }


  getUserId(id_usuario: number, estatus: number[]): Observable<UsuariosI[]> {
    let params = new HttpParams();
    estatus.forEach(e => {
      params = params.append('estatus', e.toString());
    });

    let direccion = environment.apiBack + "/usuarios/id/" + id_usuario;
    return this.http
      .get<UsuariosI[]>(direccion, { params })
      .pipe(retry(1));
  }


  getUsersRoles(estatus: number[], roles: number[]): Observable<UsuariosI[]> {
    const params = estatus.reduce((acc, e) => acc.append('estatus', e.toString()), new HttpParams());
    const fullParams = roles.reduce((acc, r) => acc.append('roles', r.toString()), params);
    const direccion = environment.apiBack + "/usuarios/getusersfilter";
    return this.http.get<UsuariosI[]>(direccion, { params: fullParams }).pipe(retry(1));

  }

  updateCustomer(id_usuario: number, cliente: UpdateCliente, id_usuarioupdate: number): Observable<UpdateCliente> {


    const body = {
      nombre: cliente.nombre,
      primer_apellido: cliente.apellido_paterno,
      segundo_apellido: cliente.apellido_materno,
      rfc: cliente.rfc,
      curp: cliente.curp,
      email: cliente.email,
      domicilio: cliente.domicilio,
      numero_ext: cliente.numero_ext,
      numero_int: cliente.numero_int,
      colo_id: cliente.colo_id,
      cest_id: cliente.cest_id,
      cmun_id: cliente.cmun_id,
      cp: cliente.cp != null ? cliente.cp.toString() : null,
      telefono: cliente.telefono,
      whatsapp: cliente.whatsapp.replace(/\s/g, ""),
      perfil: 'cliente',
      id_rol: null,
      id_estatus: cliente.id_estatus,
    };
    cliente.update_by = id_usuarioupdate;

    let direccion = environment.apiBack + "/usuarios/update/" + id_usuario;
    return this.http.patch<UpdateCliente>(direccion, body).pipe(
      tap(() => {
        this._refreshrequired.next();
      }));
  }



  updateAval(id_aval: number, aval: any, id_usuarioUpdate: number): Observable<any> {
    const body = {
      nombre: aval.nombre,
      primer_apellido: aval.primer_apellido,
      segundo_apellido: aval.segundo_apellido,
      telefono: aval.telefono,
      direccion: aval.direccion,
      relacion: aval.relacion,
      update_by: id_usuarioUpdate,
      estatus: aval.estatus,
      clienteIdUsuario: aval.id_usuario  // relación con el cliente seleccionado
    };

    const direccion = environment.apiBack + "/avales/update/" + id_aval;
    return this.http.patch<any>(direccion, body).pipe(
      tap(() => {
        this._refreshrequired.next();
      })
    );
  }



  updateProfile(id_usuario: number, formData: FormData): Observable<any> {
    const direccion = `${environment.apiBack}/usuarios/profile/${id_usuario}`;

    return this.http.patch<any>(direccion, formData).pipe(
      tap(() => {
        this._refreshrequired.next();
      })
    );
  }


  createCustomer(
    cliente: ClientesI,
    id: number
  ): Observable<ClientesI> {
    const body = {
      nombre: cliente.nombre,
      primer_apellido: cliente.primer_apellido,
      segundo_apellido: cliente.segundo_apellido,
      rfc: cliente.rfc,
      curp: cliente.curp,
      email: cliente.email,
      domicilio: cliente.domicilio,
      numero_ext: cliente.numero_ext,
      numero_int: cliente.numero_int,
      colo_id: cliente.colo_id,
      cest_id: cliente.cest_id,
      cmun_id: cliente.cmun_id,
      cp: cliente.cp.toString(),
      telefono: cliente.telefono,
      whatsapp: cliente.whatsapp.replace(/\s/g, ""),
      estatus: 1,
      created_by: id,
      perfil: 'cliente'
    };

    console.log(body);

    let direccion = environment.apiBack + "/usuarios/create/";
    return this.http.post<ClientesI>(direccion, body)
      .pipe(
        tap(() => {
          this._refreshrequired.next();
        })
      );
  }


  createAval(aval: any, id: number): Observable<any> {
    const body = {
      nombre: aval.nombre,
      primer_apellido: aval.primer_apellido,
      segundo_apellido: `${aval.segundo_apellido ?? ''}`.trim(),
      telefono: aval.telefono,
      direccion: aval.direccion,
      relacion: aval.relacion,
      estatus: 1,
      created_by: id,
      clienteIdUsuario: aval.id_usuario
    };

    const direccion = environment.apiBack + "/avales/create/";
    return this.http.post<any>(direccion, body).pipe(
      tap(() => {
        this._refreshrequired.next();
      })
    );
  }


  getMunicipiosbyClave(clave: any) {
    let direccion = environment.apiBack + "/cmunicipios/allkey/" + clave;
    return this.http.get(direccion);
  }

  getColoniasbyClave(efe_key: string, catalog_key: string) {
    let direccion = environment.apiBack + "/ccolonias/allkey/" + efe_key + '/' + catalog_key;
    return this.http.get(direccion);
  }

  getColoniasbyId(estado: string, municipio: string) {
    let direccion = environment.apiBack + "/ccolonias/coloniasid/" + estado + "/" + municipio;
    return this.http.get(direccion);
  }

  getEstados(): Observable<any[]> {
    let direccion = environment.apiBack + "/cestadosrepublica/all";

    return this.http
      .get<any[]>(direccion)
      .pipe(retry(1));
  }

  getColoniasCp(cp: string) {
    let direccion = environment.apiBack + "/ccolonias/getcoloniascp/" + cp;
    return this.http.get(direccion);
  }


  getAllCustomers(estatus: number[], roles: number[], perfil: string[]): Observable<ClientesI[]> {
    let params = new HttpParams();

    estatus.forEach(e => {
      params = params.append('estatus', e.toString());
    });

    roles.forEach(r => {
      params = params.append('roles', r.toString());
    });

    perfil.forEach(p => {
      params = params.append('perfil', p);
    });

    let direccion = environment.apiBack + "/usuarios/getall";
    return this.http
      .get<ClientesI[]>(direccion, { params })
      .pipe(retry(1));
  }


  removeCustomer(id_usuario: number, id): any {

    const body = { delete_by: id, id_estatus: 0 };
    let direccion = environment.apiBack + "/usuarios/delete/" + id_usuario;
    return this.http.patch<deleteUsuarioI>(direccion, body);


  }



  removeAval(id_aval: number, id): any {

    const body = { delete_by: id, estatus: 0 };
    let direccion = environment.apiBack + "/avales/delete/" + id_aval;
    return this.http.patch<deleteUsuarioI>(direccion, body);


  }

  removeRol(id_rol: number, id_usuario): any {
    const body = { delete_by: id_usuario, estatus: 0 };
    let direccion = environment.apiBack + "/roles/delete/" + id_rol;
    return this.http.patch<RolesI>(direccion, body);
  }


  verificaEmail(correo: string): Observable<any> {
    let direccion = environment.apiBack + "/usuarios/verificacorreo/" + correo;
    return this.http.get(direccion);
  }

  verificaRFC(rfc: string, id_usuario: number): Observable<any> {
    let direccion =
      environment.apiBack + "/usuarios/verificarfc/" + rfc + "/" + id_usuario;
    return this.http.get(direccion);
  }

  verificaCURP(curp: string, id_usuario: number): Observable<any> {
    let direccion =
      environment.apiBack + "/usuarios/verificacurp/" + curp + "/" + id_usuario;
    return this.http.get(direccion);
  }



  ///---Productos---///
  getAllProducts(estatus: number[]): Observable<ProductosI[]> {
    let params = new HttpParams();
    estatus.forEach(e => {
      params = params.append('estatus', e.toString());
    });

    let direccion = environment.apiBack + "/productos/getall";
    return this.http
      .get<ProductosI[]>(direccion, { params })
      .pipe(retry(1));
  }

  createProducto(
    producto: createProductosI,
    items: any,
    id: number
  ): Observable<createProductosI> {

    const body = {
      nombre_producto: producto.nombre_producto,
      descripcion_producto: producto.descripcion_producto,
      id_categoria: 1,
      id_brand: 1,
      cantidad_por_unidad: producto.cantidad_por_unidad,
      precio_unitario: producto.precio_unitario,
      stock: producto.stock,
      unidades_orden: producto.unidades_orden,
      stock_minimo: producto.stock_minimo,
      estatus: 1,
      created_by: id,
      productAttribute: items
    };


    let direccion = environment.apiBack + "/productos/create/";
    return this.http.post<createProductosI>(direccion, body)
      .pipe(
        tap(() => {
          this._refreshrequired.next();
        })
      );
  }


  createProductImages(
    id_producto: number,
    created_by: number,
    imagenes: any[]
  ): Observable<any> {
    const formData = new FormData();

    // info general
    formData.append('id_producto', id_producto.toString());
    formData.append('created_by', created_by.toString());

    // recorremos todas las imágenes
    imagenes.forEach((img, index) => {
      if (img.file) {
        formData.append(`files`, img.file, img.fileName); // archivos
      }
      formData.append(`imagenes[${index}][descripcion]`, img.descripcion || '');
      formData.append(`imagenes[${index}][is_main]`, img.is_main ? 'true' : 'false');
      formData.append(`imagenes[${index}][estatus]`, img.estatus.toString());
    });

    const url = `${environment.apiBack}/product-images/create`;

    return this.http.post(url, formData)
      .pipe(
        tap(() => {
          this._refreshrequired.next();
        })
      );
  }





  updateProducto(
    id_producto: number,
    producto: UpdateProductoI,
    items: any,
    id: number
  ): Observable<UpdateProductoI> {
    const body = {
      nombre_producto: producto.nombre_producto,
      descripcion_producto: producto.descripcion_producto,
      id_categoria: 1,
      id_brand: 1,
      cantidad_por_unidad: producto.cantidad_por_unidad,
      precio_unitario: producto.precio_unitario,
      stock: producto.stock,
      unidades_orden: producto.unidades_orden,
      stock_minimo: producto.stock_minimo,
      update_by: id,
      productAttribute: items
    };

    let direccion = environment.apiBack + "/productos/update/" + id_producto;
    return this.http.patch<UpdateProductoI>(direccion, body).pipe(
      tap(() => {
        this._refreshrequired.next();
      })
    );
  }

  removeProducto(id_producto: number, id: number): any {
    const body = { delete_by: id, estatus: 0 };
    let direccion = environment.apiBack + "/productos/delete/" + id_producto;
    return this.http.patch<deleteBrandsI>(direccion, body);
  }



  removeImage(id_pimage: number, id: number): any {
    const body = { delete_by: id, estatus: 0 };
    let direccion = environment.apiBack + "/product-images/delete/" + id_pimage;
    return this.http.patch<deleteBrandsI>(direccion, body);
  }

  ///---Ventas---///
  getAllVentas(): Observable<VentaI[]> {
    let direccion = environment.apiBack + "/ventas/getall";
    return this.http
      .get<VentaI[]>(direccion)
      .pipe(retry(1));
  }


  createVenta(
    venta: createVentaI,
    items: any,
    id: number,
    iva: any
  ): Observable<createVentaI> {

    const body = {

      fecha: venta.fecha,
      id_usuario: venta.id_usuario,
      id_vendedor: venta.id_vendedor,
      id_cuenta: venta.id_cuenta,
      direccion_envio: venta.direccion_envio,
      iva: iva,
      estatus: 1,
      created_by: id,
      ventaDetalle: items
    };

    let direccion = environment.apiBack + "/ventas/create/";
    return this.http.post<createVentaI>(direccion, body)
      .pipe(
        tap(() => {
          this._refreshrequired.next();
        })
      );
  }


  createVentaConcepto(
    concepto: CreateVentaConceptoI,
    id: number,
    id_venta: number
  ): Observable<any> {

    const body = {
      id_venta: id_venta,
      tipo: concepto.tipo,
      monto: concepto.monto,
      concepto_date: concepto.concepto_date,
      descripcion: concepto.descripcion ?? null, // opcional
      created_by: id
    };

    let direccion = environment.apiBack + "/ventas/createconcepto/";
    return this.http.post<any>(direccion, body)
      .pipe(
        tap(() => {
          this._refreshrequired.next();
        })
      );
  }


  getResumenVentasSemanal(): Observable<ResumenVentasSemanal[]> {
    let direccion = environment.apiBack + "/ventas/semanal";
    return this.http
      .get<ResumenVentasSemanal[]>(direccion)
      .pipe(retry(1));
  }


  getPronosticoCobranzaSemanal(): Observable<PronosticoCobranzaSemanal[]> {
    let direccion = environment.apiBack + "/pagos-diferidos/pronosticosemanal";
    return this.http
      .get<PronosticoCobranzaSemanal[]>(direccion)
      .pipe(retry(1));
  }

  getComparativaSemanal(): Observable<ComparativaSemanal[]> {
    let direccion = environment.apiBack + "/pagos-diferidos/comparativasemanal";
    return this.http
      .get<ComparativaSemanal[]>(direccion)
      .pipe(retry(1));
  }

  getComparativaDiferidosPayments(): Observable<ComparativaDiferidosPaymentsl[]> {
    let direccion = environment.apiBack + "/pagos-diferidos/comparativadiferidospagos";
    return this.http
      .get<ComparativaDiferidosPaymentsl[]>(direccion)
      .pipe(retry(1));
  }


  getVistaGeneralVentas(): Observable<VistaReporteGeneralVentasInterface[]> {
    let direccion = environment.apiBack + "/ventas/vistageneral";
    return this.http
      .get<VistaReporteGeneralVentasInterface[]>(direccion)
      .pipe(retry(1));
  }


  getVentasSem(): Observable<ReporteVentasSemanal[]> {
    let direccion = environment.apiBack + "/ventas/ventasultimassem";
    return this.http
      .get<ReporteVentasSemanal[]>(direccion)
      .pipe(retry(1));
  }

  ///---Payments---///
  getAllPayments(): Observable<PaymentsI[]> {
    let direccion = environment.apiBack + "/payments/getall";
    return this.http
      .get<PaymentsI[]>(direccion)
      .pipe(retry(1));
  }


  ///---Configuración---///
  getAllCategorias(estatus: number[]): Observable<CategoriasI[]> {

    let params = new HttpParams();
    estatus.forEach(e => {
      params = params.append('estatus', e.toString());
    });

    let direccion = environment.apiBack + "/categorias/getall/";
    return this.http
      .get<CategoriasI[]>(direccion, { params })
      .pipe(retry(1));
  }

  createCategoria(
    categoria: createCategoriaI,
    id: number
  ): Observable<createCategoriaI> {
    const body = {
      nombre_categoria: categoria.nombre_categoria,
      descripcion_categoria: categoria.descripcion_categoria,
      estatus: 1,
      created_by: id,
    };

    let direccion = environment.apiBack + "/categorias/create/";
    return this.http.post<createCategoriaI>(direccion, body)
      .pipe(
        tap(() => {
          this._refreshrequired.next();
        })
      );
  }

  updateCategoria(
    id_categoria: number,
    categoria: updateCategoriaI,
    id: number
  ): Observable<updateCategoriaI> {
    const body = {
      nombre_categoria: categoria.nombre_categoria,
      descripcion_categoria: categoria.descripcion_categoria,
      update_by: id,
    };

    let direccion = environment.apiBack + "/categorias/update" + id_categoria;
    return this.http.patch<updateCategoriaI>(direccion, body).pipe(
      tap(() => {
        this._refreshrequired.next();
      })
    );
  }

  removeCategoria(id_categoria: number, id: number): any {
    const body = { delete_by: id, estatus: 0 };
    let direccion = environment.apiBack + "/categorias/delete" + id_categoria;
    return this.http.patch<deleteCategoriaI>(direccion, body);
  }


  getAllBrands(estatus: number[]): Observable<BrandsI[]> {

    let params = new HttpParams();
    estatus.forEach(e => {
      params = params.append('estatus', e.toString());
    });

    let direccion = environment.apiBack + "/brands/getall";
    return this.http
      .get<BrandsI[]>(direccion, { params })
      .pipe(retry(1));
  }

  createBrand(
    brand: createBrandsI,
    id: number
  ): Observable<createBrandsI> {
    const body = {
      nombre: brand.nombre,
      descripcion: brand.descripcion,
      estatus: 1,
      created_by: id,
    };

    let direccion = environment.apiBack + "/brands/create/";
    return this.http.post<createBrandsI>(direccion, body)
      .pipe(
        tap(() => {
          this._refreshrequired.next();
        })
      );
  }


  updateBrand(
    id_brand: number,
    brand: updateBrandsI,
    id: number
  ): Observable<updateBrandsI> {
    const body = {
      nombre: brand.nombre,
      descripcion: brand.descripcion,
      update_by: id,
    };

    let direccion = environment.apiBack + "/brands/update" + id_brand;
    return this.http.patch<updateBrandsI>(direccion, body).pipe(
      tap(() => {
        this._refreshrequired.next();
      })
    );
  }

  removeBrand(id_brand: number, id: number): any {
    const body = { delete_by: id, estatus: 0 };
    let direccion = environment.apiBack + "/brands/delete" + id_brand;
    return this.http.patch<deleteBrandsI>(direccion, body);
  }

  getAllRoles(): Observable<RolesI[]> {
    let direccion = environment.apiBack + "/roles/getall";
    return this.http
      .get<RolesI[]>(direccion)
      .pipe(retry(1));
  }

  createRol(rol: createRolI, id: number): Observable<createRolI> {
    const body = {
      nombre_rol: rol.nombre_rol,
      descripcion: rol.descripcion,
      permisos: rol.permisos, // ahora es array
      estatus: rol.estatus,
      created_by: id
    };

    let direccion = `${environment.apiBack}/roles/create/`;
    return this.http.post<createRolI>(direccion, body).pipe(
      tap(() => {
        this._refreshrequired.next();
      })
    );
  }

  updateRol(id_rol: number, rol: UpdateRolI, id: number): Observable<UpdateRolI> {
    const body = {
      nombre_rol: rol.nombre_rol,
      descripcion: rol.descripcion,
      permisos: rol.permisos, // array
      update_by: id
    };

    let direccion = `${environment.apiBack}/roles/update/${id_rol}`;
    return this.http.patch<UpdateRolI>(direccion, body).pipe(
      tap(() => {
        this._refreshrequired.next();
      })
    );
  }



  getAllPermisos(): Observable<PermisosI[]> {
    let direccion = environment.apiBack + "/permisos/getall";
    return this.http
      .get<PermisosI[]>(direccion)
      .pipe(retry(1));
  }



  getAllRutas(estatus: number[]): Observable<RutasI[]> {

    let params = new HttpParams();
    estatus.forEach(e => {
      params = params.append('estatus', e.toString());
    });

    let direccion = environment.apiBack + "/routes/getall";
    return this.http
      .get<RutasI[]>(direccion, { params })
      .pipe(retry(1));
  }

  createRuta(
    ruta: createRutaI,
    id: number,
    catalog_key: string, efe_key: string
  ): Observable<createRutaI> {

    const body = {
      nombre: ruta.nombre,
      descripcion: ruta.descripcion,
      cest_id: ruta.cest_id,
      cmun_id: ruta.cmun_id['cmun_id'],
      estatus: 1,
      created_by: id,
      colonias: ruta.colonias,
      catalog_key: catalog_key,
      efe_key: efe_key
    };

    let direccion = environment.apiBack + "/routes/create/";

    return this.http.post<createRutaI>(direccion, body)
      .pipe(
        tap(() => {
          this._refreshrequired.next();
        })
      );
  }


  updateRuta(
    id_ruta: number,
    ruta: updateRutaI,
    id: number, catalog_key: string, efe_key: string
  ): Observable<updateRutaI> {
    const body = {
      nombre: ruta.nombre,
      descripcion: ruta.descripcion,
      cest_id: ruta.cest_id,
      cmun_id: ruta.cmun_id['cmun_id'],
      update_by: id,
      colonias: ruta.colonias,
      catalog_key: catalog_key,
      efe_key: efe_key
    };

    let direccion = environment.apiBack + "/routes/update" + id_ruta;
    return this.http.patch<updateRutaI>(direccion, body).pipe(
      tap(() => {
        this._refreshrequired.next();
      })
    );
  }

  removeRuta(id_ruta: number, id: number): any {
    const body = { delete_by: id, estatus: 0 };
    let direccion = environment.apiBack + "/routes/delete" + id_ruta;
    return this.http.patch<deleteRutaI>(direccion, body);
  }


  getAllCuentas(estatus: number[]): Observable<CuentasI[]> {

    let params = new HttpParams();
    estatus.forEach(e => {
      params = params.append('estatus', e.toString());
    });

    let direccion = environment.apiBack + "/cuentas/getall";
    return this.http
      .get<CuentasI[]>(direccion, { params })
      .pipe(retry(1));
  }

  getAllCuentasVentas(estatus: number[]): Observable<any[]> {

    let params = new HttpParams();
    estatus.forEach(e => {
      params = params.append('estatus', e.toString());
    });

    let direccion = environment.apiBack + "/cuentas/getcuentasventas";
    return this.http
      .get<CuentasI[]>(direccion, { params })
      .pipe(retry(1));
  }

  createCuenta(
    cuenta: createCuentaI,
    id: number
  ): Observable<createCuentaI> {
    const body = {
      folio: cuenta.folio,
      numero_cuenta: cuenta.numero_cuenta,
      clienteIdUsuario: cuenta.clienteIdUsuario,
      limite_credito: cuenta.limite_credito,
      estatus: 1,
      created_by: id,
    };

    let direccion = environment.apiBack + "/cuentas/create/";
    return this.http.post<createCuentaI>(direccion, body)
      .pipe(
        tap(() => {
          this._refreshrequired.next();
        })
      );
  }


  updateCuenta(
    id_cuenta: number,
    cuenta: updateCuentaI,
    id: number
  ): Observable<updateCuentaI> {
    const body = {
      folio: cuenta.folio,
      numero_cuenta: cuenta.numero_cuenta,
      clienteIdUsuario: cuenta.clienteIdUsuario,
      limite_credito: cuenta.limite_credito,
      update_by: id,
    };

    let direccion = environment.apiBack + "/cuentas/update" + id_cuenta;
    return this.http.patch<updateCuentaI>(direccion, body).pipe(
      tap(() => {
        this._refreshrequired.next();
      })
    );
  }

  removeCuenta(id_cuenta: number, id: number): any {
    const body = { delete_by: id, estatus: 0 };
    let direccion = environment.apiBack + "/cuentas/delete" + id_cuenta;
    return this.http.patch<deleteCuentaI>(direccion, body);
  }


  verificaFolio(folio: string): Observable<any> {
    let direccion = environment.apiBack + "/cuentas/verificafolio/" + folio;
    return this.http
      .get<any>(direccion)
      .pipe(retry(1));
  }


  verificaCuenta(cuenta: string): Observable<any> {
    let direccion = environment.apiBack + "/cuentas/verificacuenta/" + cuenta;
    return this.http
      .get<any>(direccion)
      .pipe(retry(1));
  }


  getCuentasCliente(id_usuario: number, estatus: number[]): Observable<any> {

    let params = new HttpParams();
    estatus.forEach(e => {
      params = params.append('estatus', e.toString());
    });

    let direccion = environment.apiBack + "/cuentas/cliente/" + id_usuario;
    return this.http
      .get<any>(direccion, { params })
      .pipe(retry(1));
  }

  cuentasCliente(id_usuario: number, estatus: number[]): Observable<any> {

    let params = new HttpParams();
    estatus.forEach(e => {
      params = params.append('estatus', e.toString());
    });

    let direccion = environment.apiBack + "/ventas/getventascliente/" + id_usuario;
    return this.http
      .get<any>(direccion, { params })
      .pipe(retry(1));
  }


  cuentasClientePagosDiferidos(id_cuenta: number, estatus: number[]): Observable<any> {
    let params = new HttpParams();
    estatus.forEach(e => {
      params = params.append('estatus', e.toString());
    });

    let direccion = environment.apiBack + "/cuentas/pagosdiferidos/" + id_cuenta;
    return this.http
      .get<any>(direccion, { params })
      .pipe(retry(1));
  }


  PagosDiferidos(id_venta: number): Observable<any> {
    let direccion = environment.apiBack + "/pagos-diferidos/pagosdiferidos/" + id_venta;
    return this.http
      .get<any>(direccion)
      .pipe(retry(1));
  }


  getPayments(id_venta: number): Observable<any> {
    let direccion = environment.apiBack + "/payments/pagos/" + id_venta;
    return this.http
      .get<any>(direccion)
      .pipe(retry(1));
  }

  cancelPayment(
    id_pay: number,
    payment: cancelPaymentI,
    id: number
  ): Observable<cancelPaymentI> {
    const body = {
      motivo: payment.motivo,
      estatus: 2,
      delete_by: id,
    };

    let direccion = environment.apiBack + "/payments/cancel/" + id_pay;
    return this.http.patch<cancelPaymentI>(direccion, body).pipe(
      tap(() => {
        this._refreshrequired.next();
      })
    );
  }



  cancelVenta(
    id_venta: number,
    venta: cancelVentaI,
    id: number
  ): Observable<cancelVentaI> {
    const body = {
      motivo: venta.motivo,
      estatus: 2,
      delete_by: id,
    };

    let direccion = environment.apiBack + "/ventas/cancel/" + id_venta;
    return this.http.patch<cancelVentaI>(direccion, body).pipe(
      tap(() => {
        this._refreshrequired.next();
      })
    );
  }

  getVentaDetalle(id_venta: number): Observable<any> {
    let direccion = environment.apiBack + "/ventas/getventaid/" + id_venta;
    return this.http
      .get<any>(direccion)
      .pipe(retry(1));
  }

  getConceptosVenta(id_venta: number): Observable<any> {
    let direccion = environment.apiBack + "/ventas/getconceptosvta/" + id_venta;
    return this.http
      .get<any>(direccion)
      .pipe(retry(1));
  }

  getImagesProducs(id_producto: number, estatus: number[]): Observable<any> {

    let params = new HttpParams();
    estatus.forEach(e => {
      params = params.append('estatus', e.toString());
    });

    let direccion = environment.apiBack + "/product-images/getall/" + id_producto;
    return this.http
      .get<any>(direccion, { params })
      .pipe(retry(1));
  }


  getProductosAgotarse(): Observable<ProductosPorAgotarse[]> {
    let direccion = environment.apiBack + "/productos/stock";
    return this.http
      .get<ProductosPorAgotarse[]>(direccion)
      .pipe(retry(1));
  }


  getVentasSinPago(): Observable<ventasSinPagos[]> {
    let direccion = environment.apiBack + "/ventas/ventasnopagos";
    return this.http
      .get<ventasSinPagos[]>(direccion)
      .pipe(retry(1));
  }


  getParametros(estatus: number[]): Observable<ParametrosI[]> {

    let params = new HttpParams();
    estatus.forEach(e => {
      params = params.append('estatus', e.toString());
    });

    let direccion = environment.apiBack + "/parametros/getactivo";
    return this.http
      .get<ParametrosI[]>(direccion, { params })
      .pipe(retry(1));
  }


  getParamActive(): Observable<ParametrosI> {

    let direccion = environment.apiBack + "/parametros/findoneactive";
    return this.http
      .get<ParametrosI>(direccion)
      .pipe(retry(1));
  }


  getListadoParametros(estatus: number[]): Observable<ParametrosI[]> {

    let params = new HttpParams();
    estatus.forEach(e => {
      params = params.append('estatus', e.toString());
    });

    let direccion = environment.apiBack + "/parametros/getlistado";
    return this.http
      .get<ParametrosI[]>(direccion, { params })
      .pipe(retry(1));
  }

  removePayment(id_pay: number, id: number): any {
    const body = { delete_by: id, estatus: 0 };
    let direccion = environment.apiBack + "/payments/delete/" + id_pay;
    return this.http.patch<deletePaymentI>(direccion, body);
  }

  //--Pagos diferidos--//

  createPagosDiferidos(
    pagos: createPagosDiferidosI[]
  ): Observable<createPagosDiferidosI> {

    const body = pagos.map(pago => ({
      id_venta: pago.id_venta,
      fecha_pago: pago.fecha_pago,
      tipo_pago: pago.tipo_pago,
      monto_abono: pago.monto_abono,
      fecha_primer_pago: pago.fecha_primer_pago,
      monto_pago: pago.monto_pago,
      pagado: pago.pagado,
      fecha_preferente: pago.fecha_preferente,
      dia_preferido: pago.dia_preferido,
      created_by: pago.created_by
    }));

    let direccion = environment.apiBack + "/pagos-diferidos/create/";
    return this.http.post<createPagosDiferidosI>(direccion, body)
      .pipe(
        tap(() => {
          this._refreshrequired.next();
        })
      );
  }


  getMetodosPago(estatus: number[]): Observable<ParametrosI[]> {

    let params = new HttpParams();
    estatus.forEach(e => {
      params = params.append('estatus', e.toString());
    });

    let direccion = environment.apiBack + "/payment-methods/methods";
    return this.http
      .get<ParametrosI[]>(direccion, { params })
      .pipe(retry(1));
  }


  createPayment(payment: createPaymentI): Observable<createPaymentI> {
    let direccion = environment.apiBack + "/payments/create/";

    return this.http.post<createPaymentI>(direccion, payment)
      .pipe(
        tap(() => {
          this._refreshrequired.next();
        })
      );
  }



  createUser(
    user: UserI,
    id: number
  ): Observable<CreateUsuario> {
    const body = {
      nombre: user.nombre,
      primer_apellido: user.apellido_paterno,
      segundo_apellido: user.apellido_materno,
      email: user.email,
      phoneNumber: user.telefono,
      whatsapp: user.whatsapp.replace(/\s/g, ""),
      estatus: 1,
      created_by: id,
      perfil: 'operativo',
      id_rol: user.id_rol,
      password: user.password
    };

    let direccion = environment.apiBack + "/usuarios/createoperativo/";
    return this.http.post<CreateUsuario>(direccion, body)
      .pipe(
        tap(() => {
          this._refreshrequired.next();
        })
      );
  }

  updateUser(
    id_usuario: number,         // ID del usuario a actualizar
    usuario: UpdateUsuario,  // Datos a actualizar
    id_user: number       // ID del usuario que hace la actualización
  ): Observable<UpdateUsuario> {

    const body = {
      nombre: usuario.nombre,
      primer_apellido: usuario.apellido_paterno,
      segundo_apellido: usuario.apellido_materno,
      email: usuario.email,
      telefono: usuario.telefono,
      whatsapp: usuario.whatsapp.replace(/\s/g, ""),
      update_by: id_user,
      perfil: 'operativo',
      id_estatus: usuario.id_estatus,
      id_rol: usuario.id_rol,
      password: usuario.password
    };

    // Validación de id_user
    if (!id_usuario || isNaN(Number(id_usuario))) {
      console.error('ID de usuario inválido:', id_usuario);
      throw new Error('ID de usuario inválido');
    }

    // Endpoint de la API (concatenamos el id_user al final)
    const direccion = `${environment.apiBack}/usuarios/updateoperativo/${id_usuario}`;

    // Hacemos el PATCH
    return this.http.patch<UpdateUsuario>(direccion, body).pipe(
      tap(() => {
        this._refreshrequired.next();
      })
    );
  }


  removeUsuario(id_usuario: number, id: number): any {
    const body = { delete_by: id, id_estatus: 0 };
    let direccion = environment.apiBack + "/usuarios/delete/" + id_usuario;
    return this.http.patch<deleteUsuarioI>(direccion, body);
  }


  getAllAvales(estatus: number[]): Observable<Aval[]> {

    let params = new HttpParams();

    estatus.forEach(e => {
      params = params.append('estatus', e.toString());
    });


    let direccion = environment.apiBack + "/avales/getavales";
    return this.http
      .get<Aval[]>(direccion, { params })
      .pipe(retry(1));
  }

  updateVentaConcepto(
    concepto: CreateVentaConceptoI,
    id_concepto: number,
    id: number,
    id_venta: number
  ): Observable<any> {

    const body = {
      id_venta: id_venta,
      tipo: concepto.tipo,
      monto: concepto.monto,
      concepto_date: concepto.concepto_date,
      descripcion: concepto.descripcion ?? null,
      updated_by: id
    };

    const direccion = environment.apiBack + "/ventas/updateconcepto/" + id_concepto;

    return this.http.patch<any>(direccion, body)
      .pipe(
        tap(() => {
          this._refreshrequired.next();
        })
      );
  }


  deleteConcepto(id_concepto: number, id_usuario: number): Observable<any> {
    const body = { updated_by: id_usuario };
    const direccion = environment.apiBack + "/ventas/deleteconcepto/" + id_concepto;
    return this.http.patch<any>(direccion, body);
  }



  updateParametro(
    parametro: UpdateParametroI,
    id_parametro: number,
    id_user: number
  ): Observable<any> {

    const body = {
      iva: parametro.iva,
      nombre_entidad: parametro.nombre_entidad,
      direccion_entidad: parametro.direccion_entidad,
      telefono_entidad: parametro.telefono_entidad,
      red_social1: parametro.red_social1,
      red_social2: parametro.red_social2,
      red_social3: parametro.red_social3,
      update_by: id_user
    };

    const direccion = environment.apiBack + "/parametros/update/" + id_parametro;

    return this.http.patch<any>(direccion, body).pipe(
      tap(() => {
        this._refreshrequired.next();
      })
    );
  }

  getCoordenadas(): Observable<CoordenadaCampo[]> {

    let direccion = environment.apiBack + "/coordenadas/getcoordenadas";
    return this.http
      .get<CoordenadaCampo[]>(direccion)
      .pipe(retry(1));
  }

  updateCoordenada(id: number, payload: Partial<CoordenadaCampo>) {
    let direccion = environment.apiBack + "/coordenadas/update/" + id;
    return this.http.patch(direccion, payload);
  }

  cancelPagosDiferidos(
    id_venta: number,
    pagos: cancelVentaI,
    id: number
  ): Observable<cancelPagosDiferidosI> {
    const body = {
      motivo: pagos.motivo,
      estatus: 2,
      delete_by: id,
    };

    let direccion = environment.apiBack + "/pagos-diferidos/cancelpagos/" + id_venta;
    return this.http.patch<cancelVentaI>(direccion, body).pipe(
      tap(() => {
        this._refreshrequired.next();
      })
    );
  }


  sendMessage(message: string, options?: any): Observable<any> {

    const body = { message, options };
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
      // 'Authorization': `Bearer ${token}` // si usas JWT
    });


    const direccion = environment.apiBack + "/ai/chat";


    return this.http.post<any>(direccion, body, { headers }).pipe(
      retryWhen(errors =>
        errors.pipe(
          mergeMap((err, i) => {
            const attempt = i + 1;
            if (attempt > 3) throw err;
            return of(err).pipe(delay(1000 * attempt));
          })
        )
      )
    );
  }


}