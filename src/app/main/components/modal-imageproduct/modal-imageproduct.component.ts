import { Component, ViewChild, OnInit, Input, ViewEncapsulation, ElementRef } from '@angular/core';
import { Validators, UntypedFormGroup, UntypedFormBuilder, FormGroup, FormArray, } from '@angular/forms';
import { NgbModal, ModalDismissReasons, NgbDate } from '@ng-bootstrap/ng-bootstrap';
import { FlatpickrOptions } from 'ng2-flatpickr';
import { ApiService } from 'app/servicios/api.service';
import { ToastrService } from 'ngx-toastr';
import { UsuariosI } from '../../models';


import {
  ColumnMode,
  DatatableComponent,
  SelectionType,
} from "@swimlane/ngx-datatable";
import { environment } from 'environments/environment';

@Component({
  selector: 'app-modal-imageproduct',
  templateUrl: './modal-imageproduct.component.html',
  styleUrls: ['./modal-imageproduct.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class ModalImageproductComponent implements OnInit {

  @Input() modal_title;

  public imagenesForm: UntypedFormGroup;
  public ReactiveProductFormSubmitted = false;
  public edit: boolean = false;
  public errormessage = '';
  public errorclass = '';
  public editdata: any;
  public id_producto = 0;
  public employee: any;
  public selectBasicLoading = false;
  public currentUserStore: UsuariosI;
  public images = [];
  public ColumnMode = ColumnMode;
  public SelectionType = SelectionType;

  public urlApi = environment.apiBack;

  constructor(private modalService: NgbModal, private service: ApiService, private toastr: ToastrService, private formBuilder: UntypedFormBuilder) {
    this.currentUserStore = JSON.parse(localStorage.getItem('currentUserStore'));
  }


  // getter for easy access to form fields
  get ReactiveIMAGESForm() {
    return this.imagenesForm.controls;
  }

  @ViewChild('content') modalBrand!: ElementRef;



  Clearform() {

    this.imagenesForm.reset();
    this.ReactiveProductFormSubmitted = false;

  }

  open(item) {
    this.Clearform();
    this.edit = false;
    this.id_producto = item;
    this.modal_title = "Nueva imagen";
    this.modalService.open(this.modalBrand, {
      ariaLabelledBy: 'modal-basic-title',
      centered: true,
      size: 'lg'
    }).result.then((result) => {
    }, (reason) => {
    });

    this.loadImages(item);

  }

  private loadImages(id_producto: number) {
    this.selectBasicLoading = true;
    this.service.getImagesProducs(id_producto, [1])
      .subscribe({
        next: (response) => {
          // Construimos la URL completa al backend y reemplazamos backslashes
          this.images = response.map(img => ({
            ...img,
            fullUrl: `${this.urlApi}/${img.url.replace(/\\/g, '/')}`
          }));
        },
        error: (err) => console.error(err)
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

  // En tu component.ts
  public formatUrl(url: string): string {
    return this.urlApi + '/' + url.replace(/\\/g, '/');
  }


  public findInvalidControls() {
    const invalid = [];
    const controls = this.imagenesForm.controls;
    for (const name in controls) {
      if (controls[name].invalid) {
        invalid.push(name);
      }
    }
    return invalid;
  }

  ReactiveImagesFormOnSubmit() {

    if (this.imagenesForm.valid) {
      const formValue = this.imagenesForm.value;

      // Filtrar solo las imágenes que tengan fileName o file definido
      const imagenesValidas = formValue.imagenes.filter(
        (img: any) => img.fileName?.trim() || img.file
      );

      // Validar que haya al menos una imagen válida
      if (imagenesValidas.length === 0) {
        this.toastrInfoMs('Debe adjuntar al menos una imagen válida');
        return; // No continuar con el envío
      }


      this.service.createProductImages(
        this.id_producto,
        this.employee.id_usuario,
        formValue.imagenes
      ).subscribe({
        next: response => {
          this.toastrInfoMs('Las imágenes se guardaron correctamente');
          this.modalService.dismissAll();
        },
        error: err => {
          console.error(err);
          this.toastrInfoMs('Error al guardar las imágenes');
        }
      });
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



  get imagenes(): FormArray {
    return this.imagenesForm.get('imagenes') as FormArray;
  }

  createImagen(): FormGroup {
    return this.formBuilder.group({
      url: [''],
      descripcion: [''],
      is_main: [false],
      estatus: [1],
      file: [null],
      fileName: [''],
      preview: [''],
      id_producto: [this.id_producto]
    });
  }

  addImagen(): void {
    if (this.imagenes.length < 10) {
      this.imagenes.push(this.createImagen());
    }
  }

  // Eliminar última imagen
  removeImagen(): void {
    if (this.imagenes.length > 1) {
      this.imagenes.removeAt(this.imagenes.length - 1);
    }
  }

  // Manejo de archivos
  onFileChange(event: any, index: number): void {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        this.imagenes.at(index).patchValue({
          file: file,
          fileName: file.name,
          preview: reader.result as string
        });
      };
      reader.readAsDataURL(file);
    }
  }


  deleteImage(id_pimage: number, index: number) {
    // Aquí puedes llamar a tu API para eliminar
    console.log('Eliminar imagen', id_pimage);


    if (confirm("Deseas eliminar el registro seleccionado?")) {
      this.service.removeImage(id_pimage, this.currentUserStore.id_usuario)
        .subscribe({
          next: response => {
            console.log('Respuesta:', response);
            this.toastrSuccess();
          },
          error: err => {
            console.log('Error:' + JSON.stringify(err));
          }
        });

    }


    // Si quieres quitarla de la tabla sin recargar
    this.images.splice(index, 1);
    this.images = [...this.images]; // refresca la tabla
  }



  ngOnInit(): void {

    this.employee = JSON.parse(localStorage.getItem('currentUserStore'));

    // Reactive form initialization
    this.imagenesForm = this.formBuilder.group(
      {
        imagenes: this.formBuilder.array([this.createImagen()])
      }
    );
  }


}

