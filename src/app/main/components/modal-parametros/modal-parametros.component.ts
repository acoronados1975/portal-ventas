import { Component, ViewChild, OnInit, Input, ViewEncapsulation, ElementRef } from '@angular/core';
import { Validators, UntypedFormGroup, UntypedFormBuilder, } from '@angular/forms';
import { NgbModal, ModalDismissReasons, NgbDate, NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { ApiService } from 'app/servicios/api.service';
import { ToastrService } from 'ngx-toastr';


@Component({
  selector: 'app-modal-parametros',
  templateUrl: './modal-parametros.component.html',
  styleUrls: ['./modal-parametros.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class ModalParametrosComponent implements OnInit {

  @Input() modal_title;

  public ReactiveParametrosForm: UntypedFormGroup;
  public ReactiveParametrosFormSubmitted = false;
  public edit: boolean = false;
  public errormessage = '';
  public errorclass = '';
  public editdata: any;
  public id_parametro = 0;
  public employee: any;

  constructor(private modalService: NgbModal, private service: ApiService, private toastr: ToastrService, private formBuilder: UntypedFormBuilder) { }

  // getter for easy access to form fields
  get ReactiveBDForm() {
    return this.ReactiveParametrosForm.controls;
  }

  @ViewChild('content') modalBrand!: ElementRef;

  LoadEditData(item: any) {
    this.open();
    this.modal_title = "Actualizar parámetros";
    this.edit = true;
    this.id_parametro = item.id_parametro;

    this.ReactiveParametrosForm.setValue(
      {
        iva: item.iva,
        nombre_entidad: item.nombre_entidad,
        direccion_entidad: item.direccion_entidad,
        telefono_entidad: item.telefono_entidad,
        red_social1: item.red_social1,
        red_social2: item.red_social2,
        red_social3: item.red_social3
      });
  }



  Clearform() {
    this.ReactiveParametrosForm.reset();
    this.ReactiveParametrosFormSubmitted = false;
  }

  open() {
    this.Clearform();
    this.edit = false;
    this.modal_title = "Nuevo";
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
    const controls = this.ReactiveParametrosForm.controls;
    for (const name in controls) {
      if (controls[name].invalid) {
        invalid.push(name);
      }
    }
    return invalid;
  }

  ReactiveBDFormOnSubmit() {
    this.ReactiveParametrosFormSubmitted = true;

    if (this.ReactiveParametrosForm.invalid) {
      return;
    }


    if (this.edit) {
      this.service.updateParametro( this.ReactiveParametrosForm.value, this.id_parametro, this.employee.id_usuario)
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


  ngOnInit(): void {

    this.employee = JSON.parse(localStorage.getItem('currentUserStore'));

    // Reactive form initialization
    this.ReactiveParametrosForm = this.formBuilder.group(
      {
        iva: ['', Validators.required],
        nombre_entidad: ['', Validators.required],
        direccion_entidad: ['', Validators.required],
        telefono_entidad: ['', Validators.required],
        red_social1: ['', ''],
        red_social2: ['', ''],
        red_social3: ['', '']
      }
    );
  }


}

