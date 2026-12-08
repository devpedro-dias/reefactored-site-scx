import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { MoedasService } from '../../services/moedas.service';
import { Moeda } from '../../interfaces/moeda';

type Estado = 'carregando' | 'pronto' | 'erro';

@Component({
  selector: 'app-cotacao',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, DecimalPipe, TranslateModule],
  templateUrl: './cotacao.component.html',
  styleUrl: './cotacao.component.scss',
})
export class CotacaoComponent implements OnInit {
  private readonly moedasService = inject(MoedasService);
  private readonly translate = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);

  readonly estado = signal<Estado>('carregando');
  readonly moedas = signal<Moeda[]>([]);
  readonly locale = signal(this.localeDe(this.translate.currentLang || this.translate.defaultLang));

  constructor() {
    this.translate.onLangChange
      .pipe(takeUntilDestroyed())
      .subscribe(({ lang }) => this.locale.set(this.localeDe(lang)));
  }

  ngOnInit(): void {
    this.moedasService
      .getCotacao()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ moedas }) => {
          this.moedas.set(moedas);
          this.estado.set(moedas.length ? 'pronto' : 'erro');
        },
        error: (erro) => {
          console.error('Erro ao obter a cotação PTAX:', erro);
          this.estado.set('erro');
        },
      });
  }

  /** O dia do boletim, não o de hoje: no fim de semana vale o da sexta. */
  dataDoBoletim(): string | null {
    return this.moedas()[0]?.data ?? null;
  }

  private localeDe(lang: string | undefined): string {
    return lang === 'en' ? 'en-US' : 'pt-BR';
  }
}
