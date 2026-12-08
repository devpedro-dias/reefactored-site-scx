import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HomeClassicaComponent } from './home-classica.component';

describe('HomeClassicaComponent', () => {
  let component: HomeClassicaComponent;
  let fixture: ComponentFixture<HomeClassicaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeClassicaComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(HomeClassicaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
