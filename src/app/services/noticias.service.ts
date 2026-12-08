import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, shareReplay } from 'rxjs';

import { Noticia, Tema } from '../interfaces/noticia';

/** Até três páginas de três cards no carrossel. */
const LIMITE = 9;

/**
 * Notícias do MDIC por tema. O RSS do gov.br chega por /api/noticias —
 * uma função no deploy e o proxy do `ng serve` em desenvolvimento —,
 * porque o gov.br não libera CORS para o navegador ler o feed direto.
 */
@Injectable({ providedIn: 'root' })
export class NoticiasService {
  private readonly http = inject(HttpClient);

  /** Voltar a uma aba já aberta não busca o feed de novo. */
  private readonly cache = new Map<Tema, Observable<Noticia[]>>();

  getNoticias(tema: Tema): Observable<Noticia[]> {
    let feed = this.cache.get(tema);

    if (!feed) {
      feed = this.http
        .get('/api/noticias', { params: { tema }, responseType: 'text' })
        .pipe(
          map((xml) => parseFeed(xml).slice(0, LIMITE)),
          shareReplay(1),
        );
      this.cache.set(tema, feed);
    }

    return feed;
  }

  /** Após um erro a aba pode tentar de novo em vez de repetir a falha guardada. */
  esquecer(tema: Tema): void {
    this.cache.delete(tema);
  }
}

/** O feed é RSS 1.0 (RDF): cada notícia é um <item> no nível da raiz. */
function parseFeed(xml: string): Noticia[] {
  const doc = new DOMParser().parseFromString(xml, 'application/xml');

  return Array.from(doc.getElementsByTagName('item')).map((item) => ({
    titulo: texto(item, 'title'),
    resumo: texto(item, 'description'),
    link: texto(item, 'link'),
    data: parseData(texto(item, 'dc:date')),
    tema: item.getElementsByTagName('dc:subject')[0]?.textContent?.trim() ?? '',
  }));
}

function texto(item: Element, tag: string): string {
  return item.getElementsByTagName(tag)[0]?.textContent?.trim() ?? '';
}

/**
 * O gov.br escreve "2026/09/24 14:06:00 GMT-3", que o Date não entende
 * de forma confiável em todos os navegadores; vira ISO antes.
 */
function parseData(valor: string): Date | null {
  const m = valor.match(/^(\d{4})\/(\d{2})\/(\d{2}) (\d{2}:\d{2}:\d{2}) GMT([+-])(\d{1,2})$/);
  if (!m) return null;

  const [, ano, mes, dia, hora, sinal, fuso] = m;
  const data = new Date(`${ano}-${mes}-${dia}T${hora}${sinal}${fuso.padStart(2, '0')}:00`);
  return isNaN(data.getTime()) ? null : data;
}
