import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LeaveDetailPage } from './leave-detail-page';

describe('LeaveDetailPage', () => {
  let component: LeaveDetailPage;
  let fixture: ComponentFixture<LeaveDetailPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LeaveDetailPage],
    }).compileComponents();

    fixture = TestBed.createComponent(LeaveDetailPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
