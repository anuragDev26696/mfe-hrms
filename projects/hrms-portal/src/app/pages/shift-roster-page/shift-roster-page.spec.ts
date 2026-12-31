import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ShiftRosterPage } from './shift-roster-page';

describe('ShiftRosterPage', () => {
  let component: ShiftRosterPage;
  let fixture: ComponentFixture<ShiftRosterPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShiftRosterPage],
    }).compileComponents();

    fixture = TestBed.createComponent(ShiftRosterPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
