import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TranslateModule } from '@ngx-translate/core';

import { CotacaoComponent } from './cotacao.component';

describe('CotacaoComponent', () => {
  let fixture: ComponentFixture<CotacaoComponent>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CotacaoComponent, TranslateModule.forRoot()],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(CotacaoComponent);
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  it('mostra a venda e a data do boletim, não a de hoje', () => {
    http.expectOne('/api/cotacao').flush({
      fonte: 'BCB — PTAX',
      moedas: [{ moeda: 'USD', compra: 5.6928, venda: 5.6934, data: '2026-12-04', variacao: 1.55 }],
    });
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.rate__value')?.textContent).toContain('5,6934');
    expect(el.querySelector('time')?.getAttribute('datetime')).toBe('2026-12-04');
  });

  it('sai do esqueleto quando a API falha', () => {
    http.expectOne('/api/cotacao').flush('erro', { status: 502, statusText: 'Bad Gateway' });
    fixture.detectChanges();

    expect(fixture.componentInstance.estado()).toBe('erro');
    expect(fixture.nativeElement.querySelector('.rate--loading')).toBeNull();
  });
});
