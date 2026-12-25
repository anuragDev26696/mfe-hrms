import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OptionGroup } from './option-group';

describe('OptionGroup', () => {
  let component: OptionGroup;
  let fixture: ComponentFixture<OptionGroup>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OptionGroup],
    }).compileComponents();

    fixture = TestBed.createComponent(OptionGroup);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
