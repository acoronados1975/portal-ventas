import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModalAvalesComponent } from './modal-avales.component';

describe('ModalAvalesComponent', () => {
  let component: ModalAvalesComponent;
  let fixture: ComponentFixture<ModalAvalesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ModalAvalesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ModalAvalesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
