import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ShiftAssignmentDialog } from './shift-assignment-dialog';

describe('ShiftAssignmentDialog', () => {
  let component: ShiftAssignmentDialog;
  let fixture: ComponentFixture<ShiftAssignmentDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShiftAssignmentDialog],
    }).compileComponents();

    fixture = TestBed.createComponent(ShiftAssignmentDialog);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
