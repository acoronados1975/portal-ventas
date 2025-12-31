import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core'
import { ColumnMode } from '@swimlane/ngx-datatable';
import { ApiService } from 'app/servicios/api.service';
import { ToastrService } from 'ngx-toastr';
import { ReporteVentasSemanal, ProductosPorAgotarse, ventasSinPagos, ResumenVentasSemanal, PronosticoCobranzaSemanal, ComparativaSemanal, ComparativaDiferidosPaymentsl, VistaReporteGeneralVentasInterface } from '../models';
import {
  ApexAxisChartSeries,
  ApexChart,
  ApexXAxis,
  ApexTitleSubtitle,
  ApexDataLabels,
  ApexPlotOptions, ApexGrid, ApexStroke, ApexMarkers, ApexYAxis, ApexTooltip
} from 'ng-apexcharts';
import { takeUntil, finalize } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { colors } from './colors.const';
import { ExcelService } from './excel.service';
import { ExcelServiceGrid } from './excelgrid.service';
import { ExcelServiceVentas } from './excelventas.serice';
import { UsuariosI } from '../models';
import { PermissionService } from 'app/core/services/permission.service';

export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  title: ApexTitleSubtitle;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  colors?: string[];
};

export type ChartOptionsPronostico = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  dataLabels: ApexDataLabels;
  grid: ApexGrid;
  stroke: ApexStroke;
  title: ApexTitleSubtitle;
  colors?: string[];
};

export type ChartOptionsComparative = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  dataLabels: ApexDataLabels;
  stroke: ApexStroke;
  markers: ApexMarkers;
  title: ApexTitleSubtitle;
  yaxis: ApexYAxis;
  tooltip: ApexTooltip;
};

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class HomeComponent implements OnInit {
  @ViewChild('statisticsBarChartRef') statisticsBarChartRef: any;

  public ColumnMode = ColumnMode;
  public basicSelectedOption: number = 10;
  public statisticsBar;
  private $barColor = '#f3f3f3';
  public contentHeader: object
  public data: any;
  public isMenuToggled = false;
  public chartOptions;
  public chartOptionsPronostico;
  public ChartOptionsComparative
  public resumenSemanal: ResumenVentasSemanal[] = [];
  public pronosticoSemanal: PronosticoCobranzaSemanal[] = [];
  public comparativaSemanal: ComparativaSemanal[] = [];
  public comparativaDiferidosPayments: ComparativaDiferidosPaymentsl[] = [];
  public vistageneralventas: VistaReporteGeneralVentasInterface[] = [];
  public reporteVentasSemanal: ReporteVentasSemanal[] = [];
  public reporteStock: ProductosPorAgotarse[] = [];
  public vtaSinPagos: ventasSinPagos[] = [];
  private _unsubscribeAll: Subject<any>;
  loading: boolean = false;
  error: string | null = null;
  public currentUserStore: UsuariosI;
  public nombresPermisos = [];
  public tableroVisible: boolean = true;
  public resumenSemanalTransformado: { SEMANA: string; NO_DE_VENTAS: string; MONTO: string }[] = [];
  public pronosticoSemanalTransformado: { rango_semana: string; total_semana: string }[] = [];
  columnsWithSearch: string[] = [
    'id_venta',
    'numero_cuenta',
    'folio',
    'nombre_cliente',
    'total_venta_calculado',
    'monto_que_debio_pagar_a_la_fecha',
    'pagos_realizados_total',
    'saldo',
    'pagos_hoy',
    'pagos_hace_1_dia',
    'pagos_hace_2_dias',
    'pagos_hace_3_dias',
    'pagos_hace_4_dias',
    'pagos_hace_5_dias',
    'pagos_hace_6_dias',
    'pagos_hace_7_dias',
    'pagos_hace_8_dias',
    'pagos_hace_9_dias'
  ];

  columnsWithSearchGrid: string[] = [
    'cliente',
    'diferencia',
    'idventa',
    'monto_que_debio_realizar',
    'pagos_hechos'
  ];


  columnsWithSearchGridStock: string[] = [
  'nombre_producto',
  'descripcion_producto',
  'cantidad_por_unidad',
  'precio_unitario',
  'stock',
  'unidades_orden',
  'stock_minimo',
  'brand_nombre',
  'cantidad_a_ordenar'
];


  columnsWithSearchGridSinPagos: string[] = [
  'id_venta',
  'fecha',
  'numero_cuenta',
  'folio',
  'nombre_cliente',
  'total_venta_calculado'
];


  public temp: VistaReporteGeneralVentasInterface[] = [];
  public tempgrid: ComparativaDiferidosPaymentsl[] = [];
  public tempSem: ReporteVentasSemanal[] = [];
  public tempStock: ProductosPorAgotarse[] = [];
  public tempSinPago: ventasSinPagos[] = [];

  colors = {
    solid: {
      primary: '#7367F0',
      secondary: '#82868b',
      success: '#28C76F',
      info: '#00cfe8',
      warning: '#FF9F43',
      danger: '#EA5455',
      dark: '#4b4b4b',
      black: '#000',
      white: '#fff',
      body: '#f8f8f8'
    },
    light: {
      primary: '#7367F01a',
      secondary: '#82868b1a',
      success: '#28C76F1a',
      info: '#00cfe81a',
      warning: '#FF9F431a',
      danger: '#EA54551a',
      dark: '#4b4b4b1a'
    }
  }

  constructor(
    private _service: ApiService,
    private toastr: ToastrService,
    private excelService: ExcelService,
    private excelServiceGrid: ExcelServiceGrid,
    private excelSericeSem: ExcelServiceVentas,
    public permissionService: PermissionService) {

    this.currentUserStore = JSON.parse(localStorage.getItem('currentUserStore'));

    this._unsubscribeAll = new Subject();

    this.chartOptions = {
      series: [
        {
          name: 'Ventas',
          data: []
        }
      ],
      chart: {
        type: 'bar',
        height: 350
      },
      colors: [colors.solid.danger, colors.solid.dark, colors.solid.info, colors.solid.success],
      plotOptions: {
        bar: {
          horizontal: false
        }
      },
      dataLabels: {
        enabled: false
      },
      xaxis: {
        categories: []
      },
      title: {
        text: 'Ventas Semanales'
      },

    };

    this.chartOptionsPronostico = {
      series: [
        {
          name: "Desktops",
          data: []
        }
      ],
      chart: {
        height: 350,
        type: "line",
        zoom: {
          enabled: false
        }
      },
      dataLabels: {
        enabled: false
      },
      stroke: {
        curve: "straight"
      },
      title: {
        text: "Pronóstico de cobranza",
        align: "left"
      },
      grid: {
        row: {
          colors: ["#f3f3f3", "transparent"], // takes an array which will be repeated on columns
          opacity: 0.5
        }
      },
      xaxis: {
        categories: []
      }
    };


  }



  // Success
  toastrSuccess(msn: string) {
    this.toastr.success('👋 ' + msn, 'Correcto!', {
      toastClass: 'toast ngx-toastr',
      closeButton: true
    });
  }

  // Info
  toastrInfo() {
    this.toastr.info('👋 Chupa chups biscuit brownie gummi sugar plum caramels.', 'Info!', {
      toastClass: 'toast ngx-toastr',
      closeButton: true
    });
  }

  // Warning
  toastrWarning() {
    this.toastr.warning('👋 Icing cake pudding carrot cake jujubes tiramisu chocolate cake.', 'Warning!', {
      toastClass: 'toast ngx-toastr',
      closeButton: true
    });
  }

  // Error
  toastrError() {
    this.toastr.error('👋 Hubo un problema al cargar los datos.', 'Danger!', {
      toastClass: 'toast ngx-toastr',
      closeButton: true
    });
  }

  generateExcel(): void {

    this.excelService.generateExcel(this.vistageneralventas, 'Reporte_cobranza_10dias');
  }

  generateExcelGrid(): void {

    this.excelServiceGrid.generateExcel(this.comparativaDiferidosPayments, 'Reporte_cobranza');
  }

  generateExcelSem(): void {

    this.excelSericeSem.generateExcel(this.reporteVentasSemanal, 'Reporte_ventas');
  }


  getResumen() {
    this.loading = true;

    this._service.getResumenVentasSemanal()
      .pipe(
        takeUntil(this._unsubscribeAll),
        finalize(() => this.loading = false)
      )
      .subscribe({
        next: (respuesta) => {
          this.resumenSemanal = respuesta;
          this.resumenSemanalTransformado = this.transformarResumenVentas(this.resumenSemanal);
          this.actualizarChartOptions();

          this.error = null;
          //this.toastrSuccess('Reporte ventas realizadas ');
        },
        error: (err) => {
          this.toastrError();
          console.error('Error al obtener datos: ', err);
        }
      });
  }


  getPronosticoCobranza() {
    this.loading = true;

    this._service.getPronosticoCobranzaSemanal()
      .pipe(
        takeUntil(this._unsubscribeAll),
        finalize(() => this.loading = false)
      )
      .subscribe({
        next: (respuesta) => {
          this.pronosticoSemanal = respuesta;
          this.pronosticoSemanalTransformado = this.transformarMesesRangoSemana(this.pronosticoSemanal);
          this.actualizarPronosticoChartOptions();
          this.error = null;
          //this.toastrSuccess('Pronóstico de cobranza durante las próximas 5 semanas');
        },
        error: (err) => {
          this.toastrError();
          console.error('Error al obtener datos: ', err);
        }
      });
  }


  getComparativaSemanal() {
    this.loading = true;
    this._service.getComparativaSemanal()
      .pipe(
        takeUntil(this._unsubscribeAll),
        finalize(() => this.loading = false)
      )
      .subscribe({
        next: (respuesta) => {
          this.comparativaSemanal = respuesta;
          this.loadChart(this.comparativaSemanal);

          this.error = null;
          //this.toastrSuccess('Comparativa Pronóstico de cobranza vs Pagos recibidos');
        },
        error: (err) => {
          this.toastrError();
          console.error('Error al obtener datos: ', err);
        }
      });
  }


  getComparativaDiferidosPagos() {
    this.loading = true;
    this._service.getComparativaDiferidosPayments()
      .pipe(
        takeUntil(this._unsubscribeAll),
        finalize(() => this.loading = false)
      )
      .subscribe({
        next: (respuesta) => {
          this.comparativaDiferidosPayments = respuesta;
          this.tempgrid = [...respuesta];
          this.error = null;
          //this.toastrSuccess('Comparativa pagos diferidos vs pagos realizados');
        },
        error: (err) => {
          this.toastrError();
          console.error('Error al obtener datos: ', err);
        }
      });
  }


  getVistaGeneralVentas() {
    this.loading = true;
    this._service.getVistaGeneralVentas()
      .pipe(
        takeUntil(this._unsubscribeAll),
        finalize(() => this.loading = false)
      )
      .subscribe({
        next: (respuesta) => {
          this.vistageneralventas = respuesta;
          this.temp = [...respuesta];
          this.error = null;
          //this.toastrSuccess('Reporte vista general ventas');
        },
        error: (err) => {
          this.toastrError();
          console.error('Error al obtener datos: ', err);
        }
      });
  }


  getVentasUltSem() {
    this.loading = true;
    this._service.getVentasSem()
      .pipe(
        takeUntil(this._unsubscribeAll),
        finalize(() => this.loading = false)
      )
      .subscribe({
        next: (respuesta) => {
          this.reporteVentasSemanal = respuesta;
          this.tempSem = [...respuesta];
          this.error = null;
          //this.toastrSuccess('Reporte ventas semanal');
        },
        error: (err) => {
          this.toastrError();
          console.error('Error al obtener datos: ', err);
        }
      });
  }


  getStock() {
    this.loading = true;
    this._service.getProductosAgotarse()
      .pipe(
        takeUntil(this._unsubscribeAll),
        finalize(() => this.loading = false)
      )
      .subscribe({
        next: (respuesta) => {
          this.reporteStock = respuesta;
          this.tempStock = [...respuesta];
          this.error = null;
          //this.toastrSuccess('Reporte stock de productos obtenidos correctamente');
        },
        error: (err) => {
          this.toastrError();
          console.error('Error al obtener datos: ', err);
        }
      });
  }


   getVentasSinPago() {
    this.loading = true;
    this._service.getVentasSinPago()
      .pipe(
        takeUntil(this._unsubscribeAll),
        finalize(() => this.loading = false)
      )
      .subscribe({
        next: (respuesta) => {
          this.vtaSinPagos = respuesta;
          this.tempSinPago = [...respuesta];
          this.error = null;
          //this.toastrSuccess('Reporte stock de productos obtenidos correctamente');
        },
        error: (err) => {
          this.toastrError();
          console.error('Error al obtener datos: ', err);
        }
      });
  }


  loadChart(data: any[]): void {
    const categorias = data.map(item => item.semana_label);
    const pagosEsperados = data.map(item => parseFloat(item.pago_esperado));
    const pagosRecibidos = data.map(item => parseFloat(item.monto_recibido));

    this.ChartOptionsComparative = {
      series: [
        {
          name: 'Pagos Esperados',
          type: 'column',
          data: pagosEsperados
        },
        {
          name: 'Pagos Recibidos',
          type: 'line',
          data: pagosRecibidos
        }
      ],
      chart: {
        height: 400,
        type: 'line'
      },
      dataLabels: {
        enabled: true
      },
      stroke: {
        width: [0, 4]
      },
      markers: {
        size: 6
      },
      xaxis: {
        categories: categorias,
        title: {
          text: 'Semanas'
        }
      },
      yaxis: {
        title: {
          text: 'Monto ($)'
        }
      },
      tooltip: {
        shared: true,
        intersect: false
      },
      title: {
        text: 'Comparativa semanal de pagos'
      }
    };
  }



  actualizarChartOptions(): void {
    // Usa `resumenSemanalTransformado` para obtener los valores y categorías
    const dataValues: number[] = this.resumenSemanalTransformado.map(item => parseFloat(item.MONTO));
    const categories: string[] = this.resumenSemanalTransformado.map(item => item.SEMANA);

    const barColors: string[] = [
      this.colors.solid.danger,
      this.colors.solid.primary,
      this.colors.solid.success,
      this.colors.solid.info,
    ];

    this.chartOptions = {
      ...this.chartOptions,
      series: [
        {
          name: 'Ventas',
          data: dataValues
        }
      ],
      xaxis: {
        categories: categories
      },
      colors: [colors.solid.danger, colors.solid.dark, colors.solid.info, colors.solid.success],
    };
  }


  actualizarPronosticoChartOptions(): void {
    const dataValues: number[] = this.pronosticoSemanalTransformado.map(item => parseFloat(item.total_semana));
    const categories: string[] = this.pronosticoSemanalTransformado.map(item => item.rango_semana);

    const lineColors: string[] = [
      this.colors.solid.success
    ];

    this.chartOptionsPronostico = {
      ...this.chartOptionsPronostico,
      series: [
        {
          name: 'Pronostico',
          data: dataValues
        }
      ],
      xaxis: {
        categories: categories,
      },
      colors: lineColors
    };
  }


  transformarResumenVentas(data: ResumenVentasSemanal[]): { SEMANA: string; NO_DE_VENTAS: string; MONTO: string }[] {
    // Mapeo de meses en inglés a español
    const mesesEnEspanol: { [key: string]: string } = {
      january: 'ENERO',
      february: 'FEBRERO',
      march: 'MARZO',
      april: 'ABRIL',
      may: 'MAYO',
      june: 'JUNIO',
      july: 'JULIO',
      august: 'AGOSTO',
      september: 'SEPTIEMBRE',
      october: 'OCTUBRE',
      november: 'NOVIEMBRE',
      december: 'DICIEMBRE',
    };

    return data.map((item) => {
      let semanaTransformada = item.semana.trim(); // Eliminar espacios en blanco al inicio/fin

      // Reemplazar el mes en inglés por el español en mayúsculas
      for (const enMes in mesesEnEspanol) {
        const esMes = mesesEnEspanol[enMes];
        // Usar una expresión regular con 'gi' para búsqueda global e insensible a mayúsculas/minúsculas
        const regex = new RegExp(`de ${enMes}`, 'gi');
        semanaTransformada = semanaTransformada.replace(regex, `DE ${esMes}`);
      }

      // Convertir toda la cadena a mayúsculas
      semanaTransformada = semanaTransformada.toUpperCase();

      return {
        SEMANA: semanaTransformada,
        NO_DE_VENTAS: String(item.noDeVentas), // Asegurarse de que sea string si el tipo original es number
        MONTO: String(item.monto), // Asegurarse de que sea string si el tipo original es number
      };
    });
  }


  transformarMesesRangoSemana(data: PronosticoCobranzaSemanal[]): PronosticoCobranzaSemanal[] {
    // Mapeo de meses en inglés a español, usando minúsculas para la búsqueda.
    const mesesEnEspanol: { [key: string]: string } = {
      january: 'enero',
      february: 'febrero',
      march: 'marzo',
      april: 'abril',
      may: 'mayo',
      june: 'junio',
      july: 'julio',
      august: 'agosto',
      september: 'septiembre',
      october: 'octubre',
      november: 'noviembre',
      december: 'diciembre',
    };

    return data.map((item) => {
      // Si el item o rango_semana no es válido, lo retornamos tal cual o con un valor predeterminado.
      if (!item || typeof item.rango_semana !== 'string') {
        console.warn('Advertencia: Objeto de semana inválido o rango_semana no es un string:', item);
        return { ...item, rango_semana: item?.rango_semana || 'N/A' };
      }

      let rangoTransformado = item.rango_semana;

      // Iteramos sobre el mapeo para buscar y reemplazar los meses.
      for (const mesIngles in mesesEnEspanol) {
        const mesEspanol = mesesEnEspanol[mesIngles];
        // Creamos una expresión regular para buscar el mes completo, insensible a mayúsculas/minúsculas.
        const regex = new RegExp(`\\b${mesIngles}\\b`, 'gi');
        rangoTransformado = rangoTransformado.replace(regex, mesEspanol);
      }

      // Retornamos un nuevo objeto con el rango_semana transformado.
      return {
        ...item, // Mantiene todas las demás propiedades originales.
        rango_semana: rangoTransformado,
      };
    });
  }

  updateFilter(event: any) {
    const filter = event.target.value.toLowerCase();

    // Filtra sobre la copia original de los datos (this.temp)
    this.vistageneralventas = this.temp.filter(item => {
      // Si el filtro está vacío, muestra todos los elementos
      if (!filter) {
        return true;
      }

      // Itera sobre las columnas que queremos buscar
      for (let i = 0; i < this.columnsWithSearch.length; i++) {
        const colName = this.columnsWithSearch[i];
        const colValue = item[colName]; // Accede a la propiedad usando el nombre de la columna

        // Asegúrate de que colValue no sea null/undefined antes de llamar a toString()
        if (colValue !== null && colValue !== undefined) {
          if (colValue.toString().toLowerCase().includes(filter)) {
            return true; // Si encuentra una coincidencia en cualquier columna, incluye el ítem
          }
        }
      }
      return false; // Si no encuentra ninguna coincidencia en ninguna columna, excluye el ítem
    });
  }



  updateFilterGrid(event: any) {
    const filter = event.target.value.toLowerCase();

    // Filtra sobre la copia original de los datos (this.temp)
    this.comparativaDiferidosPayments = this.tempgrid.filter(item => {
      // Si el filtro está vacío, muestra todos los elementos
      if (!filter) {
        return true;
      }

      // Itera sobre las columnas que queremos buscar
      for (let i = 0; i < this.columnsWithSearchGrid.length; i++) {
        const colName = this.columnsWithSearchGrid[i];
        const colValue = item[colName]; // Accede a la propiedad usando el nombre de la columna

        // Asegúrate de que colValue no sea null/undefined antes de llamar a toString()
        if (colValue !== null && colValue !== undefined) {
          if (colValue.toString().toLowerCase().includes(filter)) {
            return true; // Si encuentra una coincidencia en cualquier columna, incluye el ítem
          }
        }
      }
      return false; // Si no encuentra ninguna coincidencia en ninguna columna, excluye el ítem
    });
  }


  updateFilterSem(event: any) {
    const filter = event.target.value.toLowerCase();

    // Filtra sobre la copia original de los datos (this.temp)
    this.reporteVentasSemanal = this.tempSem.filter(item => {
      // Si el filtro está vacío, muestra todos los elementos
      if (!filter) {
        return true;
      }

      // Itera sobre las columnas que queremos buscar
      for (let i = 0; i < this.columnsWithSearchGrid.length; i++) {
        const colName = this.columnsWithSearchGrid[i];
        const colValue = item[colName]; // Accede a la propiedad usando el nombre de la columna

        // Asegúrate de que colValue no sea null/undefined antes de llamar a toString()
        if (colValue !== null && colValue !== undefined) {
          if (colValue.toString().toLowerCase().includes(filter)) {
            return true; // Si encuentra una coincidencia en cualquier columna, incluye el ítem
          }
        }
      }
      return false; // Si no encuentra ninguna coincidencia en ninguna columna, excluye el ítem
    });
  }


  updateFilterStock(event: any) {

    const filter = event.target.value.toLowerCase();
    // Filtra sobre la copia original de los datos (this.temp)
    this.reporteStock = this.tempStock.filter(item => {
      // Si el filtro está vacío, muestra todos los elementos
      if (!filter) {
        return true;
      }

      // Itera sobre las columnas que queremos buscar
      for (let i = 0; i < this.columnsWithSearchGridStock.length; i++) {
        const colName = this.columnsWithSearchGridStock[i];
        const colValue = item[colName]; // Accede a la propiedad usando el nombre de la columna

        // Asegúrate de que colValue no sea null/undefined antes de llamar a toString()
        if (colValue !== null && colValue !== undefined) {
          if (colValue.toString().toLowerCase().includes(filter)) {
            return true; // Si encuentra una coincidencia en cualquier columna, incluye el ítem
          }
        }
      }
      return false; // Si no encuentra ninguna coincidencia en ninguna columna, excluye el ítem
    });
  }



  updateFilterVentasSinPagos(event: any) {

    const filter = event.target.value.toLowerCase();
    // Filtra sobre la copia original de los datos (this.temp)
    this.vtaSinPagos = this.tempSinPago.filter(item => {
      // Si el filtro está vacío, muestra todos los elementos
      if (!filter) {
        return true;
      }

      // Itera sobre las columnas que queremos buscar
      for (let i = 0; i < this.columnsWithSearchGridSinPagos.length; i++) {
        const colName = this.columnsWithSearchGridSinPagos[i];
        const colValue = item[colName]; // Accede a la propiedad usando el nombre de la columna

        // Asegúrate de que colValue no sea null/undefined antes de llamar a toString()
        if (colValue !== null && colValue !== undefined) {
          if (colValue.toString().toLowerCase().includes(filter)) {
            return true; // Si encuentra una coincidencia en cualquier columna, incluye el ítem
          }
        }
      }
      return false; // Si no encuentra ninguna coincidencia en ninguna columna, excluye el ítem
    });
  }


  // Lifecycle Hooks
  // -----------------------------------------------------------------------------------------------------

  /**
   * On init
   */
  ngOnInit() {

    this.getResumen();
    this.getPronosticoCobranza();
    this.getComparativaSemanal();
    this.getComparativaDiferidosPagos();
    this.getVistaGeneralVentas();
    this.getVentasUltSem();
    this.getStock();
    this.getVentasSinPago();

    this.contentHeader = {
      headerTitle: 'Inicio',
      actionButton: true,
      breadcrumb: {
        type: '',
        links: [
          {
            name: 'Inicio',
            isLink: true,
            link: '/'
          },
          {
            name: 'Tablero',
            isLink: false
          }
        ]
      }
    }
  }

}