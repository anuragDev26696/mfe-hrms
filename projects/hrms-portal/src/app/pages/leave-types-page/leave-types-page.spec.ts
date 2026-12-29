import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LeaveTypesPage } from './leave-types-page';

describe('LeaveTypesPage', () => {
  let component: LeaveTypesPage;
  let fixture: ComponentFixture<LeaveTypesPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LeaveTypesPage],
    }).compileComponents();

    fixture = TestBed.createComponent(LeaveTypesPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
