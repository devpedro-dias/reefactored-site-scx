import {
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  afterRenderEffect,
  computed,
  inject,
  signal,
  untracked,
  viewChild,
  viewChildren,
} from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { DatePipe, isPlatformBrowser } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { catchError, map, of, switchMap, tap } from 'rxjs';

import { Noticia, Tema } from '../../interfaces/noticia';
import { NoticiasService } from '../../services/noticias.service';
import { RevealDirective } from '../../directives/reveal.directive';

interface Aba {
  id: Tema;
  /** Termo da busca no gov.br — o mesmo de TEMAS no servidor. */
  termo: string;
}

type Estado = 'carregando' | 'ok' | 'erro';

/** Tempo que cada notícia fica parada antes de o carrossel andar uma. */
const INTERVALO_MS = 5000;

@Component({
  selector: 'app-noticias',
  standalone: true,
  imports: [DatePipe, TranslateModule, RevealDirective],
  templateUrl: './noticias.component.html',
  styleUrl: './noticias.component.scss',
  // Girar o celular ou redimensionar muda quantos cards cabem por página.
  // só a largura conta: no iPhone a barra do Safari muda a altura a cada rolagem
  host: { '(window:resize)': 'aoRedimensionar()' },
})
export class NoticiasComponent {
  private readonly service = inject(NoticiasService);
  private readonly translate = inject(TranslateService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly noNavegador = isPlatformBrowser(inject(PLATFORM_ID));

  // Geral por último: os temas vêm primeiro, e ele fica como apanhado.
  readonly abas: Aba[] = [
    { id: 'comex', termo: 'comércio exterior' },
    { id: 'exportacao', termo: 'exportação' },
    { id: 'industria', termo: 'indústria' },
    { id: 'geral', termo: 'MDIC' },
  ];

  readonly aba = signal<Tema>(this.abas[0].id);
  readonly estado = signal<Estado>('carregando');
  readonly noticias = signal<Noticia[]>([]);

  /**
   * Se a primeira aba falha logo ao abrir a página, o gov.br provavelmente está
   * fora: a seção some em vez de mostrar um bloco quebrado na home.
   * Depois que algo carregou, uma falha fica restrita à aba.
   */
  readonly oculta = signal(false);
  private algoCarregou = false;

  /** A busca do gov.br da aba ativa, para quem quiser ler mais. */
  readonly maisUrl = computed(() => {
    const termo = this.abas.find((a) => a.id === this.aba())!.termo;
    return `https://www.gov.br/mdic/@@search?SearchableText=${encodeURIComponent(termo)}`;
  });

  /** As notícias são sempre em português; só a data segue o idioma. */
  readonly locale = toSignal(
    this.translate.onLangChange.pipe(map((e) => (e.lang === 'en' ? 'en-US' : 'pt-BR'))),
    { initialValue: this.translate.currentLang === 'en' ? 'en-US' : 'pt-BR' },
  );

  // ---------------------------------------------------------------
  //  Carrossel
  // ---------------------------------------------------------------

  private readonly trilha = viewChild<ElementRef<HTMLElement>>('trilha');
  private readonly botoesAba = viewChildren<ElementRef<HTMLButtonElement>>('botaoAba');

  readonly pagina = signal(0);
  readonly totalPaginas = signal(1);
  readonly paginas = computed(() => Array.from({ length: this.totalPaginas() }, (_, i) => i));

  /** Motivos de pausa somados: basta um ativo para o autoplay parar. */
  private readonly pausas = new Set<'hover' | 'foco'>();

  /**
   * Seta, bolinha ou arrasto adiam o próximo passo em vez de desligar o
   * autoplay: quem acabou de escolher uma notícia ganha um intervalo
   * inteiro para lê-la, e depois o carrossel segue sozinho.
   */
  private ultimaInteracao = 0;
  private readonly movimentoReduzido =
    this.noNavegador && matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor() {
    toObservable(this.aba)
      .pipe(
        tap(() => {
          this.estado.set('carregando');
          this.irPara(0, 'instant');
        }),
        switchMap((tema) =>
          this.service.getNoticias(tema).pipe(
            map((lista) => ({ tema, lista, erro: lista.length === 0 })),
            catchError((err) => {
              console.error(`Erro ao obter as notícias do MDIC (${tema}):`, err);
              this.service.esquecer(tema);
              return of({ tema, lista: [] as Noticia[], erro: true });
            }),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe(({ lista, erro }) => {
        this.noticias.set(lista);
        this.estado.set(erro ? 'erro' : 'ok');

        if (!erro) this.algoCarregou = true;
        else if (!this.algoCarregou) this.oculta.set(true);
      });

    // Recalcula as páginas depois que os cards da aba entram no DOM.
    // Só a lista dispara: se `pagina` fosse dependência, cada troca de
    // página faria um salto instantâneo por cima da animação.
    afterRenderEffect(() => {
      this.noticias();
      untracked(() => this.medir());
    });

    if (this.noNavegador && !this.movimentoReduzido) {
      const timer = setInterval(() => this.avancar(), INTERVALO_MS);
      this.destroyRef.onDestroy(() => clearInterval(timer));
    }
  }

  selecionar(tema: Tema): void {
    this.aba.set(tema);
  }

  /** ← → Home End entre as abas, como pede o padrão de tablist. */
  navegarAbas(evento: KeyboardEvent, indice: number): void {
    const ultimo = this.abas.length - 1;
    const destino = {
      ArrowRight: indice === ultimo ? 0 : indice + 1,
      ArrowLeft: indice === 0 ? ultimo : indice - 1,
      Home: 0,
      End: ultimo,
    }[evento.key];

    if (destino === undefined) return;
    evento.preventDefault();
    this.selecionar(this.abas[destino].id);
    this.botoesAba()[destino]?.nativeElement.focus();
  }

  anterior(): void {
    this.irPara(this.pagina() === 0 ? this.totalPaginas() - 1 : this.pagina() - 1);
  }

  proxima(): void {
    this.irPara((this.pagina() + 1) % this.totalPaginas());
  }

  irPara(pagina: number, comportamento: ScrollBehavior = 'smooth'): void {
    const trilha = this.trilha()?.nativeElement;
    if (!trilha) return;

    trilha.scrollTo({
      left: pagina * this.passo(trilha),
      behavior: this.movimentoReduzido ? 'instant' : comportamento,
    });
    this.pagina.set(pagina);
  }

  pausar(motivo: 'hover' | 'foco'): void {
    this.pausas.add(motivo);
  }

  /**
   * Só o foco de teclado pausa: um clique numa bolinha ou num card também
   * deixa o foco ali, e o autoplay ficaria parado até a pessoa clicar fora.
   */
  aoFocar(evento: FocusEvent): void {
    if ((evento.target as HTMLElement).matches(':focus-visible')) this.pausar('foco');
  }

  adiar(): void {
    this.ultimaInteracao = Date.now();
  }

  retomar(motivo: 'hover' | 'foco'): void {
    this.pausas.delete(motivo);
  }

  /** Mantém a bolinha certa acesa quando a pessoa arrasta a trilha. */
  aoRolar(): void {
    const trilha = this.trilha()?.nativeElement;
    if (!trilha) return;

    const fim = trilha.scrollLeft >= trilha.scrollWidth - trilha.clientWidth - 2;
    this.pagina.set(
      fim ? this.totalPaginas() - 1 : Math.round(trilha.scrollLeft / this.passo(trilha)),
    );
  }

  private larguraAntes = 0;
  aoRedimensionar(): void {
    if (window.innerWidth === this.larguraAntes) return;
    this.larguraAntes = window.innerWidth;
    this.medir();
  }

  medir(): void {
    const trilha = this.trilha()?.nativeElement;
    if (!trilha) return;

    const porPagina = this.cardsPorPagina(trilha);
    this.totalPaginas.set(Math.max(1, Math.ceil(this.noticias().length / porPagina)));
    // Com outra largura o deslocamento antigo cai no meio de um card.
    this.irPara(Math.min(this.pagina(), this.totalPaginas() - 1), 'instant');
  }

  /**
   * Anda uma notícia por vez (as setas e bolinhas pulam a página
   * inteira). Na última volta à primeira da mesma aba.
   */
  private avancar(): void {
    if (this.pausas.size || document.hidden || this.estado() !== 'ok') return;
    if (Date.now() - this.ultimaInteracao < INTERVALO_MS) return;

    const trilha = this.trilha()?.nativeElement;
    const card = trilha?.firstElementChild as HTMLElement | null;
    if (!trilha || !card) return;

    const maximo = trilha.scrollWidth - trilha.clientWidth;
    if (maximo <= 0) return;

    const gap = parseFloat(getComputedStyle(trilha).columnGap) || 0;
    const noFim = trilha.scrollLeft >= maximo - 2;
    trilha.scrollTo({
      left: noFim ? 0 : Math.min(trilha.scrollLeft + card.offsetWidth + gap, maximo),
      behavior: 'smooth',
    });
    // A bolinha acompanha pelo evento de scroll (aoRolar).
  }

  /**
   * Quantos cards cabem na janela: 3 no desktop, 2 no tablet, 1 no
   * celular (onde o próximo aparece cortado de propósito, para convidar
   * a arrastar). Lido do layout, não repetido aqui em breakpoints.
   */
  private cardsPorPagina(trilha: HTMLElement): number {
    const card = trilha.firstElementChild as HTMLElement | null;
    if (!card) return 1;
    const gap = parseFloat(getComputedStyle(trilha).columnGap) || 0;
    return Math.max(1, Math.floor((trilha.clientWidth + gap + 1) / (card.offsetWidth + gap)));
  }

  private passo(trilha: HTMLElement): number {
    const card = trilha.firstElementChild as HTMLElement | null;
    if (!card) return trilha.clientWidth;
    const gap = parseFloat(getComputedStyle(trilha).columnGap) || 0;
    return (card.offsetWidth + gap) * this.cardsPorPagina(trilha);
  }
}
