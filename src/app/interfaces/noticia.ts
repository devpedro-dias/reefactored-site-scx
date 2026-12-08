export interface Noticia {
  titulo: string;
  resumo: string;
  link: string;
  data: Date | null;
  /** Primeira palavra-chave do gov.br, ex.: "LIVRE COMÉRCIO". */
  tema: string;
}

/** Espelha as chaves de TEMAS em server/mdic-noticias.mjs. */
export type Tema = 'geral' | 'comex' | 'exportacao' | 'industria';
