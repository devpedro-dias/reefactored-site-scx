import {
  AfterViewInit,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  NgZone,
  ViewEncapsulation,
  inject,
} from '@angular/core';
import { DomSanitizer, Meta, Title } from '@angular/platform-browser';
import { NavigationStart, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateService } from '@ngx-translate/core';
import { filter } from 'rxjs';

import { CotacaoComponent } from '../../components/cotacao/cotacao.component';
import { NoticiasComponent } from '../../components/noticias/noticias.component';
import { PAGINAS } from '../../saltmere/pagina.js';
import { marcaRaiz, iniciaSaltmere } from '../../saltmere/inicia.js';
import { chegar, ligaLinks } from '../../travessia/travessia';

type Lingua = 'pt' | 'en';

/**
 * Home sobre a template Saltmere (ProfitizeBuild): o mar em WebGL com a palavra
 * SCX que o cursor desfaz em espuma, o cockpit com os portos, as operações em
 * capítulos, os serviços, o catálogo da home antiga, a cotação e as notícias.
 *
 * O HTML é gerado por scripts/saltmere/gera-html.mjs a partir de
 * src/app/saltmere/config.js (e config.en.js), e o movimento são os módulos da
 * template, que mexem direto no DOM, no <html> e no scroll da janela. Por isso:
 * - o HTML entra por innerHTML (conteúdo estático nosso, gerado no build);
 * - o CSS (src/app/saltmere/saltmere.css, global) só vale com html.sm;
 * - sair da home, ou trocar a língua, recarrega a página: os módulos não têm
 *   "destroy", e o mar, o Lenis e os ScrollTriggers ficariam vivos.
 *
 * A cotação PTAX e as notícias do MDIC (da home antiga) são componentes
 * Angular: nascem no fim do template e, antes do movimento ligar, vão para os
 * lugares marcados com data-angular no HTML gerado (seção /06 "Em pauta").
 * Mover o nó no DOM não desliga o componente: o Angular continua atualizando.
 *
 * Os links para as páginas de serviço fazem a travessia (src/app/travessia):
 * o navio ou o avião da abertura cruza a tela na troca de página.
 */
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CotacaoComponent, NoticiasComponent],
  template: `
    <div class="sm-pagina" [innerHTML]="pagina" (click)="aoClicar($event)"></div>
    <div hidden>
      <div data-componente="cotacao"><app-cotacao /></div>
      <div data-componente="noticias"><app-noticias /></div>
    </div>
  `,
  encapsulation: ViewEncapsulation.None,
})
export class HomeComponent implements AfterViewInit {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly zone = inject(NgZone);

  readonly lingua: Lingua = linguaSalva();
  readonly pagina = inject(DomSanitizer).bypassSecurityTrustHtml(PAGINAS[this.lingua].html);

  constructor() {
    const dados = PAGINAS[this.lingua];
    inject(TranslateService).use(this.lingua);
    inject(Title).setTitle(dados.titulo);
    inject(Meta).updateTag({ name: 'description', content: dados.descricao });

    const raiz = document.documentElement;
    raiz.lang = this.lingua === 'en' ? 'en-US' : 'pt-BR';
    // a cotação e as notícias usam o tema do site: na home, sempre o escuro, sem gravar a escolha
    raiz.dataset['theme'] = 'dark';
    marcaRaiz();
    chegar();

    this.router.events
      .pipe(
        filter((e): e is NavigationStart => e instanceof NavigationStart),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((e) => {
        if (e.url.split('#')[0] !== '/') window.location.assign(e.url);
      });
  }

  ngAfterViewInit(): void {
    const raiz = this.host.nativeElement;
    raiz.querySelectorAll<HTMLElement>('[data-componente]').forEach((el) => {
      const lugar = raiz.querySelector(`[data-angular="${el.dataset['componente']}"]`);
      if (lugar) lugar.append(...Array.from(el.childNodes));
    });
    // fora da zona do Angular: o GSAP e o Lenis pedem um quadro (rAF) o tempo todo, e dentro da zona cada quadro
    // dispararia a detecção de mudanças da aplicação inteira
    this.zone.runOutsideAngular(() => iniciaSaltmere());
    this.destroyRef.onDestroy(ligaLinks(raiz));
  }

  /** O botão de idioma abre e fecha o menu das línguas (HTML da template, fora do Angular). */
  private abreIdiomas(abrir: boolean, focaBotao = false): void {
    const caixa = this.host.nativeElement.querySelector<HTMLElement>('.idioma-fixo');
    const botao = caixa?.querySelector<HTMLElement>('.idioma-btn');
    if (!caixa || !botao) return;
    caixa.classList.toggle('aberto', abrir);
    botao.setAttribute('aria-expanded', String(abrir));
    if (abrir) caixa.querySelector<HTMLElement>('[data-idioma][aria-current]')?.focus();
    else if (focaBotao) botao.focus();
  }

  /** fora do menu, um clique fecha; Esc fecha e devolve o foco ao botão */
  @HostListener('document:click', ['$event'])
  aoClicarFora(evento: MouseEvent): void {
    if (!(evento.target as HTMLElement).closest?.('.idioma-fixo')) this.abreIdiomas(false);
  }

  @HostListener('document:keydown.escape')
  aoEsc(): void {
    if (this.host.nativeElement.querySelector('.idioma-fixo.aberto')) this.abreIdiomas(false, true);
  }

  /** O botão e as línguas do menu de idioma (HTML da template, fora do Angular). */
  aoClicar(evento: MouseEvent): void {
    const el = evento.target as HTMLElement;
    if (el.closest('.idioma-btn')) {
      const aberto = !!el.closest('.idioma-fixo')?.classList.contains('aberto');
      this.abreIdiomas(!aberto);
      return;
    }
    const alvo = el.closest<HTMLElement>('[data-idioma]');
    if (!alvo) return;
    evento.preventDefault();
    const lingua = alvo.dataset['idioma'];
    if (lingua === this.lingua) { this.abreIdiomas(false, true); return; }
    try {
      localStorage.setItem('language', lingua ?? 'pt');
    } catch {
      /* sem armazenamento: fica na língua atual */
    }
    window.location.reload();
  }
}

function linguaSalva(): Lingua {
  try {
    return localStorage.getItem('language') === 'en' ? 'en' : 'pt';
  } catch {
    return 'pt';
  }
}
