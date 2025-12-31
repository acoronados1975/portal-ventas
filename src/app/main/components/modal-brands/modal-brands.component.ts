import { Component, ViewChild, OnInit, Input, ViewEncapsulation, ElementRef } from '@angular/core';
import { Observable } from 'rxjs';
import { Validators, UntypedFormGroup, UntypedFormBuilder, } from '@angular/forms';
import { NgbModal, ModalDismissReasons, NgbDate, NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { ApiService } from 'app/servicios/api.service';
import { ToastrService } from 'ngx-toastr';
import { PermissionService } from 'app/core/services/permission.service';

@Component({
  selector: 'app-modal-brands',
  templateUrl: './modal-brands.component.html',
  styleUrls: ['./modal-brands.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class ModalBrandsComponent implements OnInit {

  @Input() modal_title;

  public ReactiveBrandForm: UntypedFormGroup;
  public ReactiveBrandFormSubmitted = false;
  public edit: boolean = false;
  public errormessage = '';
  public errorclass = '';
  public editdata: any;
  public id_brand = 0;
  public employee: any;

  constructor(private modalService: NgbModal, private service: ApiService, private toastr: ToastrService, private formBuilder: UntypedFormBuilder, public permissionService: PermissionService) { }


  // getter for easy access to form fields
  get ReactiveBDForm() {
    return this.ReactiveBrandForm.controls;
  }

  @ViewChild('content') modalBrand!: ElementRef;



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
    this.ReactiveBrandForm.reset();
    this.ReactiveBrandFormSubmitted = false;
  }

  open() {
    this.Clearform();
    this.edit = false;
    this.modal_title = "Nueva marca";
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
    const controls = this.ReactiveBrandForm.controls;
    for (const name in controls) {
      if (controls[name].invalid) {
        invalid.push(name);
      }
    }
    return invalid;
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
