// Repasse do feed de notícias do MDIC para o site.
//
// O gov.br não envia cabeçalhos CORS, então o navegador não pode ler o
// feed direto. Esta função roda no servidor (Netlify ou Vercel), busca o
// RSS e devolve o XML sem mexer nele — quem interpreta é o front.
//
// Cada tema é a versão RSS de uma busca do gov.br, como
// https://www.gov.br/mdic/@@search?SearchableText=MDIC, restrita ao tipo
// "Notícia" (collective.nitf.content). Sem o filtro vêm junto PDFs,
// extratos de notas técnicas e agendas.
//
// O mapa é fechado de propósito: o termo de busca nunca vem do
// visitante, senão a rota viraria um proxy aberto para o gov.br.
export const TEMAS = {
  geral: 'MDIC',
  comex: 'comércio exterior',
  exportacao: 'exportação',
  industria: 'indústria',
};

export function rssUrl(tema) {
  const params = new URLSearchParams({
    SearchableText: TEMAS[tema],
    sort_on: 'Date',
    portal_type: 'collective.nitf.content',
  });
  return `https://www.gov.br/mdic/search_rss?${params}`;
}

export async function noticiasResponse(request) {
  const tema = new URL(request.url).searchParams.get('tema') ?? 'geral';

  if (!Object.hasOwn(TEMAS, tema)) {
    return new Response('Tema desconhecido', { status: 400 });
  }

  try {
    const upstream = await fetch(rssUrl(tema), {
      signal: AbortSignal.timeout(15000),
    });

    if (!upstream.ok) {
      return new Response('Falha ao buscar o feed do MDIC', { status: 502 });
    }

    return new Response(await upstream.text(), {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        // O gov.br pede 7 dias de cache; aqui a CDN guarda por 1 hora e,
        // passado isso, serve o antigo enquanto revalida. Assim o MDIC
        // recebe poucas requisições e a notícia nova aparece no mesmo dia.
        'Cache-Control': 'public, max-age=600',
        'CDN-Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
        // A CDN do Netlify ignora a query na chave de cache; sem isto
        // todos os temas receberiam o feed do primeiro que fosse pedido.
        'Netlify-Vary': 'query=tema',
      },
    });
  } catch {
    return new Response('Falha ao buscar o feed do MDIC', { status: 504 });
  }
}
