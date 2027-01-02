import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HolidayFormDialog } from './holiday-form-dialog';

describe('HolidayFormDialog', () => {
  let component: HolidayFormDialog;
  let fixture: ComponentFixture<HolidayFormDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HolidayFormDialog],
    }).compileComponents();

    fixture = TestBed.createComponent(HolidayFormDialog);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
