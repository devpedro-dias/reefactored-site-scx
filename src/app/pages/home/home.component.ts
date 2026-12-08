import {
  AfterViewInit,
  Component,
  DestroyRef,
  ViewEncapsulation,
  inject,
} from '@angular/core';
import { DomSanitizer, Meta, Title } from '@angular/platform-browser';
import { NavigationStart, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';

import { PAGINA, TITULO, DESCRICAO } from '../../saltmere/pagina.js';
import { marcaRaiz, iniciaSaltmere } from '../../saltmere/inicia.js';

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
 */
@Component({
  selector: 'app-home',
  standalone: true,
  template: `<div class="sm-pagina" [innerHTML]="pagina"></div>`,
  encapsulation: ViewEncapsulation.None,
})
export class HomeComponent implements AfterViewInit {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly pagina = inject(DomSanitizer).bypassSecurityTrustHtml(PAGINA);

  constructor() {
    inject(Title).setTitle(TITULO);
    inject(Meta).updateTag({ name: 'description', content: DESCRICAO });
    marcaRaiz();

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
    iniciaSaltmere();
  }
}
