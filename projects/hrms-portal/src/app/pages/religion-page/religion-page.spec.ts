import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReligionPage } from './religion-page';

describe('ReligionPage', () => {
  let component: ReligionPage;
  let fixture: ComponentFixture<ReligionPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReligionPage],
    }).compileComponents();

    fixture = TestBed.createComponent(ReligionPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
