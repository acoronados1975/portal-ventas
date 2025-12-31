import { Component, ViewChild, OnInit, Input, ElementRef, QueryList } from '@angular/core';
import { GoogleMap, MapInfoWindow, MapMarker } from '@angular/google-maps';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ApiService } from 'app/servicios/api.service';
import { ToastrService } from 'ngx-toastr';

export interface Colonia {
  colo_id: number;
  d_codigo: string;
  d_asenta: string;
  c_estado: string;
  c_mnpio: string;
}

export interface Ruta {
  id_ruta: number;
  nombre: string;
  descripcion: string;
  estatus: number;
  colonias: Colonia[];
}

@Component({
  selector: 'app-modal-maps',
  templateUrl: './modal-maps.component.html',
  styleUrls: ['./modal-maps.component.scss']
})
export class ModalMapsComponent implements OnInit {

  @Input() modal_title!: string;

  @ViewChild('content') modalBrand!: ElementRef;
  @ViewChild(GoogleMap, { static: false }) public map!: GoogleMap;
  @ViewChild(MapInfoWindow, { static: false }) infoWindow!: MapInfoWindow;
  @ViewChild(MapMarker) mapMarkers!: QueryList<MapMarker>;

  zoom = 12;
  center: google.maps.LatLngLiteral = { lat: 21.1219, lng: -101.6833 };
  markers: google.maps.LatLngLiteral[] = [];
  geocoder!: google.maps.Geocoder;
  selectedMarkerInfo: { position: google.maps.LatLngLiteral, title: string } | null = null;

  constructor(
    private modalService: NgbModal,
    private service: ApiService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.geocoder = new google.maps.Geocoder();

    // Centrar mapa en ubicación del usuario si se concede el permiso
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(position => {
        this.center = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
      });
    }
  }

  public LoadEditData(ruta: Ruta) {
    this.modal_title = `Viendo zonas de la ruta: ${ruta.nombre}`;
    this.plotMarkersFromRuta(ruta);
    this.open();
  }

  private plotMarkersFromRuta(ruta: Ruta) {
    this.markers = [];

    if (!ruta?.colonias?.length) {
      this.toastr.warning("El objeto de ruta no contiene colonias para mostrar.");
      return;
    }

    const bounds = new google.maps.LatLngBounds();
    const geocodePromises = ruta.colonias.map(colonia =>
      new Promise<{ location: google.maps.LatLng, title: string }>((resolve, reject) => {
        this.geocoder.geocode({ address: colonia.d_codigo }, (results, status) => {
          if (status === 'OK' && results[0]) {
            resolve({
              location: results[0].geometry.location,
              title: `${colonia.d_asenta} (${colonia.d_codigo})`
            });
          } else {
            reject(`No se pudo localizar CP ${colonia.d_codigo}: ${status}`);
          }
        });
      })
    );

    Promise.allSettled(geocodePromises)
      .then(results => {
        results.forEach(result => {
          if (result.status === "fulfilled") {
            const pos = {
              lat: result.value.location.lat(),
              lng: result.value.location.lng()
            };
            this.markers.push(pos);
            bounds.extend(pos);
          }
        });

        if (this.markers.length > 0) {
          this.map.fitBounds(bounds);
        }

        if (results.some(r => r.status === "rejected")) {
          this.toastr.warning('Algunos códigos postales no pudieron ser localizados.', 'Aviso');
        }
      });
  }

  openInfo(marker: MapMarker, index: number) {
    const position = this.markers[index];
    this.selectedMarkerInfo = {
      position,
      title: `Coordenadas`
    };
    this.infoWindow.open(marker);
  }

  open() {
    this.modalService.open(this.modalBrand, {
      ariaLabelledBy: 'modal-basic-title',
      centered: true,
      size: 'xl'
    });
  }
}
