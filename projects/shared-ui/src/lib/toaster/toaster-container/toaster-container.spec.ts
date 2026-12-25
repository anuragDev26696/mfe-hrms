import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToasterContainer } from './toaster-container';

describe('ToasterContainer', () => {
  let component: ToasterContainer;
  let fixture: ComponentFixture<ToasterContainer>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ToasterContainer],
    }).compileComponents();

    fixture = TestBed.createComponent(ToasterContainer);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
