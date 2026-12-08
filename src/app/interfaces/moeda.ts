/** Uma moeda no boletim PTAX de fechamento, como /api/cotacao devolve. */
export interface Moeda {
  /** Código ISO: USD, EUR. */
  moeda: string;
  compra: number;
  venda: number;
  /** Dia útil do boletim, AAAA-MM-DD. */
  data: string;
  /** Variação da venda sobre o fechamento anterior, em %. */
  variacao: number | null;
}

export interface Cotacao {
  fonte: string;
  moedas: Moeda[];
}
