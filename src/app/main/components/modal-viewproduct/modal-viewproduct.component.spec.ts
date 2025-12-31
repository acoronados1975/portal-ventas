import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModalViewproductComponent } from './modal-viewproduct.component';

describe('ModalViewproductComponent', () => {
  let component: ModalViewproductComponent;
  let fixture: ComponentFixture<ModalViewproductComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ModalViewproductComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ModalViewproductComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
