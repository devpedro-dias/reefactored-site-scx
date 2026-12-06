import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { MoedasService } from './moedas.service';

describe('MoedasService', () => {
  let service: MoedasService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(MoedasService);
    http = TestBed.inject(HttpTestingController);
  });

  it('busca a PTAX pela rota do próprio site', () => {
    service.getCotacao().subscribe((c) => expect(c.moedas[0].venda).toBe(5.6934));
    http.expectOne('/api/cotacao').flush({
      fonte: 'BCB — PTAX',
      moedas: [{ moeda: 'USD', compra: 5.6928, venda: 5.6934, data: '2026-12-04', variacao: 1.55 }],
    });
    http.verify();
  });
});
