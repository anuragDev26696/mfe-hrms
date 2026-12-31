import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ShiftChangeReview } from './shift-change-review';

describe('ShiftChangeReview', () => {
  let component: ShiftChangeReview;
  let fixture: ComponentFixture<ShiftChangeReview>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShiftChangeReview],
    }).compileComponents();

    fixture = TestBed.createComponent(ShiftChangeReview);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
