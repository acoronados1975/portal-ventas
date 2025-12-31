import { Component, ViewChild, OnInit, Input, ViewEncapsulation, ElementRef } from '@angular/core';
import { Validators, UntypedFormGroup, UntypedFormBuilder, } from '@angular/forms';
import { NgbModal, ModalDismissReasons, NgbDate, NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { ApiService } from 'app/servicios/api.service';
import { ToastrService } from 'ngx-toastr';
import { PermissionService } from 'app/core/services/permission.service';

@Component({
  selector: 'app-modal-routes',
  templateUrl: './modal-routes.component.html',
  styleUrls: ['./modal-routes.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class ModalRoutesComponent implements OnInit {

  @Input() modal_title;

  public ReactiveRutaForm: UntypedFormGroup;
  public ReactiveRutaFormSubmitted = false;
  public edit: boolean = false;
  public errormessage = '';
  public errorclass = '';
  public editdata: any;
  public id_ruta = 0;
  public employee: any;
  public isSelectVisible: boolean = false;
  public selectBasicLoading = false;
  public estados = [];
  public municipios: any;
  public colonias: any;
  public efe_key: string;
  public catalog_key: string;

  constructor(private modalService: NgbModal, private service: ApiService, private toastr: ToastrService, private formBuilder: UntypedFormBuilder, public permissionService: PermissionService) { }


  // getter for easy access to form fields
  get ReactiveBDForm() {
    return this.ReactiveRutaForm.controls;
  }

  @ViewChild('content') modalBrand!: ElementRef;



LoadEditData(item: any) {
  this.open();
  this.modal_title = "Actualizar datos de la ruta.";
  this.edit = true;
  this.id_ruta = item.id_ruta;

  this.loadMunicipios(item.efe_key).then(() => {
    const selectedMunicipio = this.municipios.find(m => m.cmun_id === item.cmun_id);

    this.ReactiveRutaForm.patchValue({
      nombre: item.nombre,
      descripcion: item.descripcion,
      cest_id: item.cest_id,
      cmun_id: selectedMunicipio ?? ''
    });

    if (selectedMunicipio) {
      this.catalog_key = selectedMunicipio.catalog_key;
      this.efe_key = selectedMunicipio.efe_key;
      this.loadColonias(selectedMunicipio, item.colonias); // ← selecciona checkboxes aquí
    }
  });
}





  Clearform() {

    this.colonias=[];
    this.municipios=[];
    this.ReactiveRutaForm.reset();
    this.ReactiveRutaFormSubmitted = false;

  }

  open() {
    this.Clearform();
    this.edit = false;
    this.modal_title = "Nueva ruta";
    this.modalService.open(this.modalBrand, {
      ariaLabelledBy: 'modal-basic-title',
      centered: true,
      size: 'lg'
    }).result.then((result) => {
    }, (reason) => {
    });
  }

  public customDateOptions: FlatpickrOptions = {
    altFormat: 'j-m-Y',
    altInput: true
  };

  isDisabled = (date: NgbDate, current: { month: number; year: number }) => date.month !== current.month;

  // Correcto
  toastrSuccess() {
    this.toastr.success('El registro se ha guardado correctamente.', 'Correcto!', {

      closeButton: true
    });
  }

  toastrSuccessMs(ms: string) {
    this.toastr.success(ms, 'Correcto!', {

      closeButton: true
    });
  }

  // Correcto
  toastrInfoMs(ms: string) {
    this.toastr.info(ms, 'Correcto!', {

      closeButton: true
    });
  }

  // Warning
  toastrWarning() {
    this.toastr.warning('Ha ocurrido un error en la solictud!.', 'Warning!', {

      closeButton: true
    });
  }

  public findInvalidControls() {
    const invalid = [];
    const controls = this.ReactiveRutaForm.controls;
    for (const name in controls) {
      if (controls[name].invalid) {
        invalid.push(name);
      }
    }
    return invalid;
  }

  ReactiveBDFormOnSubmit() {
    this.ReactiveRutaFormSubmitted = true;
    if (this.ReactiveRutaForm.invalid) {
      return;
    }

    const selectedColonias = this.colonias
      .filter((_, i) => this.ReactiveRutaForm.value.colonias[i])
      .map(c => c.colo_id);

    const payload = {
      ...this.ReactiveRutaForm.value,
      colonias: selectedColonias
    };

    if (this.edit) {
      this.service.updateRuta(this.id_ruta, payload, this.employee.id_usuario, this.catalog_key, this.efe_key)
        .subscribe({
          next: response => {
            this.toastrInfoMs('El registro: ' + response.nombre + ' se actualizó correctamente');
            this.modalService.dismissAll();
          }, error: error => {
            console.log('Error:' + JSON.stringify(error));
          }
        }
        );
    } else {
      this.service.createRuta(payload, this.employee.id_usuario, this.catalog_key, this.efe_key)
        .subscribe({
          next: response => {
            this.toastrInfoMs('El registro: ' + response.nombre + ' se agregó correctamente');
            this.modalService.dismissAll();
          }, error: error => {
            console.log('Error:' + JSON.stringify(error));
          }
        }
        );
    }
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }


  private loadEstados() {
    this.selectBasicLoading = true;
    this.service.getEstados().subscribe(data => {
      this.estados = data;
      this.selectBasicLoading = false;
    });
  }

 public loadMunicipios(id: string): Promise<void> {
  this.selectBasicLoading = true;
  return new Promise((resolve) => {
    this.service.getMunicipiosbyClave(id).subscribe(data => {
      this.municipios = data;
      this.selectBasicLoading = false;
      resolve();
    });
  });
}

  private loadColonias(catalog: any, selectedColonias: any[] = []) {
    this.selectBasicLoading = true;
     this.service.getColoniasbyClave(catalog.efe_key, catalog.catalog_key).subscribe(data => {
    this.colonias = data;
    this.setColoniasCheckboxes(selectedColonias); // ← aquí se marcan
    this.selectBasicLoading = false;
  });
  }

  private loadColoniasId(estado: string, municipio: string) {
    this.selectBasicLoading = true;
    this.service.getColoniasbyId(estado, municipio).subscribe(data => {
      this.colonias = data;
      this.selectBasicLoading = false;
    });
  }

  onSelect($event) {

    if ($event != null || $event != undefined) {
      this.ReactiveRutaForm.get('cmun_id').reset();
      this.loadMunicipios($event.catalog_key.trim());
    }
  }


  onSelectCol(selectedCmunId: any) {
    this.catalog_key = selectedCmunId.catalog_key;
    this.efe_key = selectedCmunId.efe_key;


    if (selectedCmunId != null || selectedCmunId != undefined) {

      this.loadColonias(selectedCmunId);
    }
  }


private setColoniasCheckboxes(selectedColonias: any[] = []) {
  const coloniaArray = this.formBuilder.array([]);

  for (const col of this.colonias) {
    const selected = selectedColonias.some(sel => sel.colo_id === col.colo_id);
    coloniaArray.push(this.formBuilder.control(selected)); // true si coincide con los seleccionados
  }

  this.ReactiveRutaForm.setControl('colonias', coloniaArray);
}



  ngOnInit(): void {

    this.loadEstados();
    this.employee = JSON.parse(localStorage.getItem('currentUserStore'));

    // Reactive form initialization
    this.ReactiveRutaForm = this.formBuilder.group(
      {
        nombre: ['', Validators.required],
        descripcion: ['', Validators.required],
        cest_id: ['', [Validators.required]],
        cmun_id: ['', [Validators.required]],
        colonias: this.formBuilder.array([])
      }
    );
  }


}
