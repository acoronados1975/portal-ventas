import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModalImageproductComponent } from './modal-imageproduct.component';

describe('ModalImageproductComponent', () => {
  let component: ModalImageproductComponent;
  let fixture: ComponentFixture<ModalImageproductComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ModalImageproductComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ModalImageproductComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
