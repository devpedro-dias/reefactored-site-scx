import {
  AfterViewInit,
  Component,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  HostListener,
  Input,
  computed,
  inject,
  signal,
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

import { ServicePageConfig } from './service-layout.model';
import { chegar, ligaLinks } from '../../travessia/travessia';
import { MARCA, RODAPE } from '../../saltmere/config.js';

/** A foto de abertura de cada serviço: as mesmas das operações da home (assets/saltmere/img/cases/). */
const FOTOS: Record<string, { src: string; foco: string }> = {
  freteMaritimo: { src: 'assets/saltmere/img/cases/roterda.webp', foco: '58% 50%' },
  freteAereo: { src: 'assets/saltmere/img/cases/miami.webp', foco: '55% 50%' },
  transporteRodoviario: { src: 'assets/saltmere/img/cases/santiago.webp', foco: '50% 50%' },
  desembaracoAduaneiro: { src: 'assets/saltmere/img/cases/xangai.webp', foco: '60% 50%' },
  seguroCarga: { src: 'assets/saltmere/img/cases/pecem.webp', foco: '50% 50%' },
  contato: { src: 'assets/saltmere/img/tela/proa.webp', foco: '50% 45%' },
};

/** Os cinco serviços, na ordem da home, para a lista "Outros serviços". */
const SERVICOS = [
  { key: 'freteMaritimo', path: '/frete-maritimo', navKey: 'navigation.freteMaritimo' },
  { key: 'freteAereo', path: '/frete-aereo', navKey: 'navigation.freteAereo' },
  { key: 'transporteRodoviario', path: '/transporte-rodoviario', navKey: 'navigation.transporteRodoviario' },
  { key: 'desembaracoAduaneiro', path: '/desembaraco-aduaneiro', navKey: 'navigation.desembaracoAduaneiro' },
  { key: 'seguroCarga', path: '/seguro-carga', navKey: 'navigation.seguroCarga' },
];

/**
 * As páginas de serviço no visual da home nova (Saltmere): a foto do serviço
 * em tela cheia com o nome gigante, a visão geral em texto grande, a lista do
 * que oferecemos em réguas, os outros serviços e o contato no mar de noite.
 *
 * Usa os tokens e as peças da Saltmere (src/app/saltmere/saltmere.css, que só
 * valem com html.sm) e a travessia (o navio/avião da abertura) nos links para
 * a home e para os outros serviços.
 */
@Component({
  selector: 'app-service-layout',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './service-layout.component.html',
  styleUrl: './service-layout.component.scss',
})
export class ServiceLayoutComponent implements AfterViewInit {
  private readonly html = inject(DOCUMENT).documentElement;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly configSignal = signal<ServicePageConfig | null>(null);

  readonly marca = MARCA;
  /** as colunas do rodapé (as mesmas da home): órgãos oficiais, redes e contato direto */
  readonly rodape = RODAPE;
  readonly servicos = SERVICOS;
  readonly ano = new Date().getFullYear();
  readonly tel = 'tel:' + MARCA.telefone.replace(/[^+\d]/g, '');

  @Input({ required: true })
  set config(value: ServicePageConfig) {
    this.configSignal.set(value);
  }

  get cfg(): ServicePageConfig {
    return this.configSignal()!;
  }

  constructor() {
    this.html.classList.add('sm');
    // a página abre já coberta pelo mar se veio de uma travessia
    chegar();
    this.destroyRef.onDestroy(() => this.html.classList.remove('sm'));
  }

  /** PT / EN na barra de cima: a escolha fica no navegador e vale para o site todo (a home lê a mesma chave) */
  readonly lingua = (() => { try { return localStorage.getItem('language') === 'en' ? 'en' : 'pt'; } catch { return 'pt'; } })();
  readonly linguas: [string, string][] = [['pt', 'pt-BR'], ['en', 'en-US']];
  readonly rotuloIdioma = this.lingua === 'en' ? 'Language' : 'Idioma';
  readonly idiomasAbertos = signal(false);

  alternaIdiomas(): void {
    this.idiomasAbertos.update((v) => !v);
  }

  /** fora do menu, um clique fecha; Esc também */
  @HostListener('document:click', ['$event'])
  aoClicarFora(evento: MouseEvent): void {
    if (!(evento.target as HTMLElement).closest?.('.idioma-fixo')) this.idiomasAbertos.set(false);
  }

  @HostListener('document:keydown.escape')
  aoEsc(): void {
    this.idiomasAbertos.set(false);
  }

  trocaIdioma(evento: Event, lingua: string): void {
    evento.preventDefault();
    if (lingua === this.lingua) { this.idiomasAbertos.set(false); return; }
    try { localStorage.setItem('language', lingua); } catch { /* sem armazenamento */ }
    window.location.reload();
  }

  /** a página já desceu além da abertura (o botão de voltar ao topo aparece) */
  readonly rolou = signal(false);

  @HostListener('window:scroll')
  aoRolar(): void {
    this.rolou.set(window.scrollY > window.innerHeight * 0.6);
  }

  voltaAoTopo(): void {
    const suave = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: suave ? 'smooth' : 'auto' });
  }

  ngAfterViewInit(): void {
    window.scrollTo(0, 0);
    const desliga = ligaLinks(this.host.nativeElement);
    this.destroyRef.onDestroy(desliga);
  }

  readonly foto = computed(() => FOTOS[this.configSignal()?.key ?? ''] ?? FOTOS['freteMaritimo']);
  readonly outros = computed(() => SERVICOS.filter((s) => s.key !== this.configSignal()?.key));

  /** O título grande e o rótulo do /01 (o contato traz os dele). */
  readonly titulo = computed(() => this.configSignal()?.tituloKey ?? `${this.base()}.title`);
  readonly rotulo = computed(() => this.configSignal()?.rotuloKey ?? 'services.label');

  /** Raiz das chaves i18n desta página. */
  readonly base = computed(() => `services.${this.configSignal()?.key}`);

  /** ['…description1', '…description2', …] conforme a contagem configurada. */
  readonly descriptionKeys = computed(() => {
    const config = this.configSignal();
    if (!config) return [];
    return Array.from(
      { length: config.descriptionCount },
      (_, index) => `${this.base()}.description${index + 1}`,
    );
  });

  /** Os números das seções: o suporte e a lista só existem em algumas páginas. */
  readonly numeros = computed(() => {
    const c = this.configSignal();
    let n = 2;
    const prox = () => `/${String(++n).padStart(2, '0')}`;
    if (c?.contato) return { suporte: '', lista: '', outros: prox(), contato: '' };
    return {
      suporte: c?.support ? prox() : '',
      lista: c?.items?.length ? prox() : '',
      outros: prox(),
      contato: prox(),
    };
  });

  itemKey(item: string, field: 'title' | 'description'): string {
    return `${this.base()}.${item}.${field}`;
  }

  fullKey(suffix: string): string {
    return `${this.base()}.${suffix}`;
  }

  indexLabel(index: number): string {
    return String(index + 1).padStart(2, '0');
  }
}
