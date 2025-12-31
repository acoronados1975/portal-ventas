import { Component, ViewChild, OnInit, Input, ViewEncapsulation, ElementRef } from '@angular/core';
import { UntypedFormGroup } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ApiService } from 'app/servicios/api.service';
import { ToastrService } from 'ngx-toastr';
import { CurrencyPipe } from '@angular/common';
import { repeaterAnimation } from '../repeater.animation';

@Component({
  selector: 'app-modal-viewcliente',
  templateUrl: './modal-viewcliente.component.html',
  styleUrls: ['./modal-viewcliente.component.scss'],
  animations: [repeaterAnimation],
  encapsulation: ViewEncapsulation.None
})
export class ModalViewclienteComponent implements OnInit {

  @Input() modal_title;
  public ReactiveVentaForm: UntypedFormGroup;
  public ReactiveVentaFormSubmitted = false;
  public selectBasicLoading = false;
  public errormessage = '';
  public errorclass = '';
  public employee: any;
  public loading: boolean = false;
  public error: string | null = null;
  public message: boolean = true;
  public resultado: {
    nombre?: string;
    rfc?: string;
    curp?: string;
    phoneNumber?: string;
    whatsapp?: string | null;
    email?: string;
    domicilio?: string;
    numero_ext?: string;
    numero_int?: string;
    cp?: string;
    entidad_federativa?: string;
    municipio?: string;
    d_asenta?: string;
  } = {};

  constructor(private modalService: NgbModal, private service: ApiService, private toastr: ToastrService, private currencyPipe: CurrencyPipe) { }

  // getter for easy access to form fields
  get ReactiveBDForm() {
    return this.ReactiveVentaForm.controls;
  }

  @ViewChild('content') modalViewCliente!: ElementRef;

  open(item: any) {

    const cliente = item;

    this.resultado = {
      nombre: cliente.fullName,
      rfc: cliente.rfc,
      curp: cliente.curp ?? null,
      phoneNumber: cliente.phoneNumber ?? null,
      whatsapp: cliente.whatsapp ?? null,
      email: cliente.email,
      domicilio: cliente.domicilio,
      numero_ext: cliente.numero_ext,
      numero_int: cliente.numero_int,
      cp: cliente.cp,
      entidad_federativa: cliente.entidad?.entidad_federativa,
      municipio: cliente.municipio?.municipio,
      d_asenta: cliente.colonia?.d_asenta
    };

    this.modal_title = "Vista usuario";
    this.modalService.open(this.modalViewCliente, {
      ariaLabelledBy: 'modal-basic-title',
      centered: true,
      size: 'lg'
    }).result.then((result) => {
    }, (reason) => {
    });
  }

  ngOnInit(): void {
    this.employee = JSON.parse(localStorage.getItem('currentUserStore'));
  }


}

