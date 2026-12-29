import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MyLeaveBalancePage } from './my-leave-balance-page';

describe('MyLeaveBalancePage', () => {
  let component: MyLeaveBalancePage;
  let fixture: ComponentFixture<MyLeaveBalancePage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyLeaveBalancePage],
    }).compileComponents();

    fixture = TestBed.createComponent(MyLeaveBalancePage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
