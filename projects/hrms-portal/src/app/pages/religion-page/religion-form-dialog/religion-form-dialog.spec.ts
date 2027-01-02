import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReligionFormDialog } from './religion-form-dialog';

describe('ReligionFormDialog', () => {
  let component: ReligionFormDialog;
  let fixture: ComponentFixture<ReligionFormDialog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReligionFormDialog],
    }).compileComponents();

    fixture = TestBed.createComponent(ReligionFormDialog);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
