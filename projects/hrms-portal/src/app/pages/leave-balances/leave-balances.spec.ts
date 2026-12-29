import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LeaveBalances } from './leave-balances';

describe('LeaveBalances', () => {
  let component: LeaveBalances;
  let fixture: ComponentFixture<LeaveBalances>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LeaveBalances],
    }).compileComponents();

    fixture = TestBed.createComponent(LeaveBalances);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
