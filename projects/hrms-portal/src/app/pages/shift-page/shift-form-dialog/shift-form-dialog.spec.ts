import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ShiftFormDialog } from './shift-form-dialog';

describe('ShiftFormDialog', () => {
  let component: ShiftFormDialog;
  let fixture: ComponentFixture<ShiftFormDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShiftFormDialog],
    }).compileComponents();

    fixture = TestBed.createComponent(ShiftFormDialog);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
