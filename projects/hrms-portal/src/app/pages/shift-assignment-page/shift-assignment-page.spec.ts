import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ShiftAssignmentPage } from './shift-assignment-page';

describe('ShiftAssignmentPage', () => {
  let component: ShiftAssignmentPage;
  let fixture: ComponentFixture<ShiftAssignmentPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShiftAssignmentPage],
    }).compileComponents();

    fixture = TestBed.createComponent(ShiftAssignmentPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
