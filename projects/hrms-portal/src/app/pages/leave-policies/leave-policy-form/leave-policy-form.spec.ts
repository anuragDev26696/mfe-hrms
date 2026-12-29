import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LeavePolicyForm } from './leave-policy-form';

describe('LeavePolicyForm', () => {
  let component: LeavePolicyForm;
  let fixture: ComponentFixture<LeavePolicyForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LeavePolicyForm],
    }).compileComponents();

    fixture = TestBed.createComponent(LeavePolicyForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
