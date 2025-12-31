import { Component, ViewChild, OnInit, Input, ViewEncapsulation, ElementRef, AfterViewInit } from '@angular/core';
import { Validators, UntypedFormGroup, UntypedFormBuilder, } from '@angular/forms';
import { NgbModal, ModalDismissReasons, NgbDate } from '@ng-bootstrap/ng-bootstrap';
import Stepper from 'bs-stepper';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { ApiService } from 'app/servicios/api.service';
import { ToastrService } from 'ngx-toastr';


@Component({
  selector: 'app-modal-import-cliente',
  templateUrl: './modal-import-cliente.component.html',
  styleUrls: ['./modal-import-cliente.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class ModalImportClienteComponent implements OnInit { // Removed AfterViewInit from implements

  @Input() modal_title;

  public ReactiveBrandForm: UntypedFormGroup;
  public ReactiveBrandFormSubmitted = false;
  public edit: boolean = false;
  public errormessage = '';
  public errorclass = '';
  public editdata: any;
  public id_brand = 0;
  public employee: any;
  private horizontalWizardStepper: Stepper;
  selectedFile: File | null = null;

  // Removed @ViewChild('stepper1') as it won't work for elements inside ng-template opened by NgbModal
  @ViewChild('content') modalBrand!: ElementRef;


  constructor(private modalService: NgbModal, private service: ApiService, private toastr: ToastrService, private formBuilder: UntypedFormBuilder) { }


  // getter for easy access to form fields
  get ReactiveBDForm() {
    return this.ReactiveBrandForm.controls;
  }


  /**
  * Horizontal Wizard Stepper Next
  *
  * @param data
  */
  horizontalWizardStepperNext(data) {
    if (data.form.valid === true) {
      this.horizontalWizardStepper.next();
    }
  }
  /**
  * Horizontal Wizard Stepper Previous
  */
  horizontalWizardStepperPrevious() {
    this.horizontalWizardStepper.previous();
  }



  LoadEditData(item: any) {
    this.open();
    this.modal_title = "Actualizar datos de la marca.";
    this.edit = true;
    this.id_brand = item.id_brand;

    this.ReactiveBrandForm.setValue(
      {
        nombre: item.nombre,
        descripcion: item.descripcion
      });
  }



  Clearform() {
    this.ReactiveBrandForm.setValue(
      {
        nombre: '',
        descripcion: ''
      })
  }

  open() {
    this.Clearform();
    this.edit = false;
    this.modal_title = "Nueva marca";
    this.modalService.open(this.modalBrand, {
      ariaLabelledBy: 'modal-basic-title',
      centered: true,
      size: 'xl'
    }).result.then((result) => {
      // Modal closed
    }, (reason) => {
      // Modal dismissed
    });

    // Initialize Stepper AFTER the modal content is rendered in the DOM
    // Use setTimeout to ensure the DOM has updated after modal opens
    setTimeout(() => {
      const stepperDomElement = document.querySelector('#stepper1');
      if (stepperDomElement) {
        this.horizontalWizardStepper = new Stepper(stepperDomElement, {
          linear: false, // Or true, depending on your needs
          animation: true
        });
      } else {
        console.error('Stepper element with #stepper1 not found after modal opened!');
      }
    }, 0); // 0ms delay ensures it runs after current rendering cycle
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
    const controls = this.ReactiveBrandForm.controls;
    for (const name in controls) {
      if (controls[name].invalid) {
        invalid.push(name);
      }
    }
    return invalid;
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
      console.log('Archivo seleccionado:', this.selectedFile);
    }
  }

  ReactiveBDFormOnSubmit() {
    this.ReactiveBrandFormSubmitted = true;
    //console.log(this.findInvalidControls());
    // stop here if form is invalid
    if (this.ReactiveBrandForm.invalid) {
      return;
    }


    if (this.edit) {
      this.service.updateBrand(this.id_brand, this.ReactiveBrandForm.value, this.employee.id_usuario)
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
      this.service.createBrand(this.ReactiveBrandForm.value, this.employee.id_usuario)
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


  ngOnInit(): void {
    // Initialize employee and form in ngOnInit as they don't depend on the view
    this.employee = JSON.parse(localStorage.getItem('currentUserStore'));

    // Reactive form initialization
    this.ReactiveBrandForm = this.formBuilder.group(
      {
        nombre: ['', Validators.required],
        descripcion: ['', Validators.required]
      }
    );
  }



}