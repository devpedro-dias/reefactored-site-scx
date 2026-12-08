import {
  AfterViewInit,
  Component,
  DestroyRef,
  ElementRef,
  NgZone,
  ViewEncapsulation,
  inject,
} from '@angular/core';
import { DomSanitizer, Meta, Title } from '@angular/platform-browser';
import { NavigationStart, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';

import { PAGINA, TITULO, DESCRICAO } from '../../saltmere/pagina.js';
import { marcaRaiz, iniciaSaltmere } from '../../saltmere/inicia.js';
import { CotacaoComponent } from '../../components/cotacao/cotacao.component';
import { NoticiasComponent } from '../../components/noticias/noticias.component';
import { chegar, ligaLinks } from '../../travessia/travessia';

/**
 * Home sobre a template Saltmere (ProfitizeBuild): o mar em WebGL com a palavra
 * SCX que o cursor desfaz em espuma, o cockpit com os portos, as operações em
 * capítulos, os serviços e o rodapé com o mar de noite.
 *
 * O HTML é gerado por scripts/saltmere/gera-html.mjs a partir de
 * src/app/saltmere/config.js, e o movimento são os módulos da template, que
 * mexem direto no DOM, no <html> e no scroll da janela. Por isso:
 * - o HTML entra por innerHTML (é conteúdo estático nosso, gerado no build);
 * - o CSS (src/app/saltmere/saltmere.css, global) só vale com html.sm;
 * - sair da home recarrega a página: os módulos não têm "destroy", e uma
 *   navegação do router deixaria o mar, o Lenis e os ScrollTriggers vivos.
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
    <div class="sm-pagina" [innerHTML]="pagina"></div>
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

  readonly pagina = inject(DomSanitizer).bypassSecurityTrustHtml(PAGINA);

  constructor() {
    inject(Title).setTitle(TITULO);
    inject(Meta).updateTag({ name: 'description', content: DESCRICAO });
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
}
