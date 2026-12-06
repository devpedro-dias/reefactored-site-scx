import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { Cotacao } from '../interfaces/moeda';

/**
 * PTAX de fechamento do Banco Central. Vem por /api/cotacao — uma função
 * no deploy e o proxy do `ng serve` em desenvolvimento (server/cotacao.mjs).
 */
@Injectable({ providedIn: 'root' })
export class MoedasService {
  private readonly http = inject(HttpClient);

  getCotacao(): Observable<Cotacao> {
    return this.http.get<Cotacao>('/api/cotacao');
  }
}
