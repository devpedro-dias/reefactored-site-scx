// Cotação PTAX do Banco Central para o painel de câmbio da home.
//
// Por que PTAX e não um agregador de mercado (AwesomeAPI e afins): a PTAX
// é a taxa oficial do BCB e a referência do comércio exterior — contratos
// de câmbio, frete e seguro em moeda estrangeira. Um número de mercado
// muda a cada minuto e não bate com nada que o cliente vê na operação.
//
// Mostramos o último boletim de *fechamento*, que é a PTAX do dia. Ele sai
// por volta das 13h; antes disso o mais recente é o do dia útil anterior.
// Fim de semana e feriado não têm boletim, então a janela de busca recua
// alguns dias para sempre achar o último dia útil.
//
// A função busca no BCB e devolve um JSON enxuto, com cache na CDN: cada
// visitante não gera uma consulta ao Olinda, que costuma ser lento.

export const MOEDAS = ['USD', 'EUR'];

const JANELA_DIAS = 12;
const OLINDA =
  'https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/' +
  'CotacaoMoedaPeriodo(moeda=@moeda,dataInicial=@dataInicial,dataFinalCotacao=@dataFinalCotacao)';

/** Data de hoje em Brasília, como Date às 12h UTC (imune a fuso). */
function hojeEmBrasilia() {
  const iso = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
  return new Date(`${iso}T12:00:00Z`);
}

/** O Olinda quer MM-DD-AAAA, entre aspas simples. */
function dataOlinda(data) {
  const [ano, mes, dia] = data.toISOString().slice(0, 10).split('-');
  return `'${mes}-${dia}-${ano}'`;
}

export function ptaxUrl(moeda, hoje = hojeEmBrasilia()) {
  const inicio = new Date(hoje.getTime() - JANELA_DIAS * 86_400_000);
  const params = [
    `@moeda='${moeda}'`,
    `@dataInicial=${dataOlinda(inicio)}`,
    `@dataFinalCotacao=${dataOlinda(hoje)}`,
    '$format=json',
    '$select=cotacaoCompra,cotacaoVenda,dataHoraCotacao,tipoBoletim',
  ];
  return `${OLINDA}?${params.join('&')}`;
}

/**
 * Último fechamento e a variação sobre o fechamento anterior.
 * `boletins` vem do Olinda em ordem cronológica.
 */
export function ultimoFechamento(moeda, boletins) {
  const fechamentos = boletins.filter((b) => b.tipoBoletim === 'Fechamento');
  const atual = fechamentos.at(-1);
  if (!atual) return null;

  const anterior = fechamentos.at(-2);
  return {
    moeda,
    compra: atual.cotacaoCompra,
    venda: atual.cotacaoVenda,
    // "2026-12-04 13:09:23.81406" → "2026-12-04"
    data: atual.dataHoraCotacao.slice(0, 10),
    variacao: anterior
      ? Number((((atual.cotacaoVenda - anterior.cotacaoVenda) / anterior.cotacaoVenda) * 100).toFixed(2))
      : null,
  };
}

async function buscarMoeda(moeda) {
  const resposta = await fetch(ptaxUrl(moeda), {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(15000),
  });
  if (!resposta.ok) throw new Error(`BCB respondeu ${resposta.status} para ${moeda}`);
  const { value } = await resposta.json();
  return ultimoFechamento(moeda, value ?? []);
}

export async function cotacaoResponse() {
  const resultados = await Promise.allSettled(MOEDAS.map(buscarMoeda));
  const moedas = resultados
    .filter((r) => r.status === 'fulfilled' && r.value)
    .map((r) => r.value);

  if (moedas.length === 0) {
    return new Response(JSON.stringify({ erro: 'PTAX indisponível no Banco Central' }), {
      status: 502,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }

  return new Response(JSON.stringify({ fonte: 'BCB — PTAX', moedas }), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
      // A PTAX muda uma vez por dia útil. 30 min na CDN deixa o fechamento
      // novo no ar logo depois das 13h; se o BCB cair, o último bom segue
      // sendo servido por até um dia.
      'CDN-Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=86400, stale-if-error=86400',
    },
  });
}
