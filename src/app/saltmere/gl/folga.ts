/** O fôlego do aparelho: quantos pixels cada desenho pode pintar sem travar a rolagem.
    `densidade` dá o ponto de partida; `Ritmo` mede os quadros de verdade: abre leve, sobe a nitidez em quem acompanha e corta em quem não. */
type Aparelho = Navigator & { deviceMemory?: number };

const memoria = typeof navigator === 'undefined' ? undefined : (navigator as Aparelho).deviceMemory;
/* fora do navegador (geração das páginas) não há tela para medir */
export const toque = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
/** Celular de entrada. O Safari não conta a memória, então nele quem decide é o `Ritmo`. */
export const modesto = toque && memoria !== undefined && (memoria <= 4 || navigator.hardwareConcurrency <= 4);

/** Pixels do desenho para cada pixel de CSS. `teto` é o do computador; no toque ele é menor, porque a tela tem 3x e ninguém nota. */
export const densidade = (teto = 2): number => Math.min(devicePixelRatio || 1, teto, toque ? (modesto ? 1.25 : 1.5) : teto);

const meio = (v: readonly number[], p: number): number => v[Math.floor((v.length - 1) * p)] ?? 0;
/** Os primeiros segundos: é quando a pessoa já quer rolar e a página ainda está chegando. */
const ABERTURA = 4000;

/** Chame `conta(agora)` uma vez por quadro. O desenho abre no degrau mais leve e, com quadros bons, chega à nitidez
    inteira em menos de meio segundo; se atrasar, desce. Depois da abertura ele mede com mais calma.
    Se cortar pixels não adiantou, a demora vem de outro lugar (outro programa usando a placa): a nitidez volta inteira.
    `cansou` fica verdadeiro quando nem o degrau mais leve basta: pare o que só enfeita, ou desenhe só quando `vez` deixar. */
export class Ritmo {
  escala: number;
  cansou = false;
  private inicio = 0;
  private antes = 0;
  private vaos: number[] = [];
  private soma = 0;
  /** Quadros seguidos de mais de um quarto de segundo: um é pausa ou troca de aba, dois é aparelho sufocado. */
  private trancos = 0;
  private degrau: number;
  /** Tempo de quadro na nitidez inteira, para saber se o corte ajudou. */
  private inteiro = 0;
  /** Medidas boas seguidas, e quantas são precisas para subir um degrau. */
  private boas = 0;
  private precisa = 1;
  /** Medidas a ignorar depois de concluir que a demora não vem dos pixels. */
  private folga = 0;
  private descanso = 40;
  /** Depois de cansar, quando tentar de novo. */
  private tenta = 0;
  private espera = 6000;
  private altura = -1;
  private mexeu = 0;
  private pintou = 0;

  private readonly aoMudar: () => void;
  private readonly degraus: readonly number[];

  constructor(aoMudar: () => void = () => {}, degraus: readonly number[] = [1, 0.85, 0.7]) {
    this.aoMudar = aoMudar;
    this.degraus = degraus;
    this.degrau = degraus.length - 1;
    this.escala = degraus[this.degrau]!;
  }

  /** Dá para desenhar neste quadro? Sempre, a não ser no aparelho que cansou: aí só com a página parada, e de vez em quando. */
  vez(agora: number): boolean {
    if (!this.cansou || agora === this.pintou) return true;
    if (scrollY !== this.altura) { this.altura = scrollY; this.mexeu = agora; }
    if (agora - this.mexeu < 200 || agora - this.pintou < 1000) return false;
    this.pintou = agora;
    return true;
  }

  conta(agora: number): void {
    const vao = agora - this.antes;
    this.antes = agora;
    this.inicio ||= agora;
    if (vao <= 0) return;
    if (this.cansou) {
      if (agora < this.tenta) return;
      this.cansou = false;
      this.limpa();
      this.aoMudar();
      return;
    }
    if (vao > 250) {
      this.limpa();
      if (++this.trancos >= 2) this.falta(vao, agora);
      return;
    }
    this.trancos = 0;
    this.vaos.push(vao);
    this.soma += vao;
    const quantos = agora - this.inicio < ABERTURA ? 10 : 45;
    if (this.vaos.length < quantos && !(this.vaos.length > 3 && this.soma > 600)) return;
    const v = this.vaos.sort((a, b) => a - b);
    const normal = meio(v, 0.5);
    // 30 quadros cravados é o modo de pouca bateria do iPhone: cortar pixel ali não ajuda
    const travadoEm30 = Math.abs(normal - 33.3) < 1.5 && meio(v, 0.9) - meio(v, 0.1) < 4;
    this.limpa();
    if (normal < 21 || (travadoEm30 && this.precisa === 1)) this.sobra();
    else if (!travadoEm30) this.falta(normal, agora);
  }

  private limpa(): void {
    this.vaos = [];
    this.soma = 0;
  }

  private sobra(): void {
    this.folga = 0;
    this.boas++;
    if (this.degrau === 0 || this.boas < this.precisa) return;
    this.vai(this.degrau - 1);
  }

  private falta(normal: number, agora: number): void {
    const ultimo = this.degrau === this.degraus.length - 1;
    // muito além do que um corte de pixels resolve: vai direto ao mais leve e, se já estava nele, descansa
    if (normal > (ultimo ? 55 : 90)) {
      this.precisa = Math.max(this.precisa, 6);
      if (ultimo) this.cansa(agora);
      else this.vai(this.degraus.length - 1);
      return;
    }
    // subiu e logo atrasou: este aparelho precisa do degrau de baixo
    this.precisa = this.boas < 3 ? Math.min(Math.max(6, this.precisa * 2), 200) : Math.max(6, this.precisa);
    this.boas = 0;
    if (this.folga > 0) { this.folga--; return; }
    if (this.degrau === 0) this.inteiro = normal;
    if (!ultimo) this.vai(this.degrau + 1);
    else if (!this.inteiro) {
      // nunca esteve inteira: passada a abertura, experimenta, para saber se o corte ajuda mesmo
      if (agora - this.inicio > ABERTURA) this.vai(0);
    } else if (normal > this.inteiro * 0.9) {
      this.folga = this.descanso;
      this.descanso = Math.min(this.descanso * 2, 640);
      this.vai(0);
    } else if (normal > 45) this.cansa(agora);
  }

  private cansa(agora: number): void {
    this.cansou = true;
    this.trancos = 0;
    this.tenta = agora + this.espera;
    this.espera = Math.min(this.espera * 2, 60000);
    this.aoMudar();
  }

  private vai(degrau: number): void {
    this.degrau = degrau;
    this.escala = this.degraus[degrau]!;
    this.boas = 0;
    this.trancos = 0;
    this.aoMudar();
  }
}
