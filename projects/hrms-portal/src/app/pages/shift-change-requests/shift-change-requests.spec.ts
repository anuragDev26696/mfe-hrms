import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ShiftChangeRequests } from './shift-change-requests';

describe('ShiftChangeRequests', () => {
  let component: ShiftChangeRequests;
  let fixture: ComponentFixture<ShiftChangeRequests>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShiftChangeRequests],
    }).compileComponents();

    fixture = TestBed.createComponent(ShiftChangeRequests);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
