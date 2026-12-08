// Em desenvolvimento não há função serverless: o `ng serve` reescreve
// /api/noticias?tema=… direto para o RSS do gov.br. Os temas vêm do
// mesmo mapa usado em produção, então os dois lados não se desencontram.
import { TEMAS, rssUrl } from './server/mdic-noticias.mjs';
import { cotacaoResponse } from './server/cotacao.mjs';

export default {
  // A cotação precisa montar datas e resumir os boletins, coisa que um
  // rewrite não faz. O `bypass` roda a mesma função de produção e já
  // responde; devolver a URL com a resposta encerrada faz o Vite parar ali.
  '/api/cotacao': {
    target: 'https://olinda.bcb.gov.br',
    changeOrigin: true,
    bypass: async (req, res) => {
      const resposta = await cotacaoResponse();
      res.statusCode = resposta.status;
      res.setHeader('content-type', resposta.headers.get('content-type'));
      res.setHeader('cache-control', 'no-store');
      res.end(await resposta.text());
      return req.url;
    },
  },
  '/api/noticias': {
    target: 'https://www.gov.br',
    secure: true,
    changeOrigin: true,
    rewrite: (path) => {
      const tema = new URL(path, 'http://localhost').searchParams.get('tema') ?? 'geral';
      // Tema inválido cai numa rota que não existe e volta 404, como a
      // função de produção recusaria.
      if (!Object.hasOwn(TEMAS, tema)) return '/mdic/tema-desconhecido';
      const url = new URL(rssUrl(tema));
      return url.pathname + url.search;
    },
    // O gov.br manda 7 dias de cache. Em dev isso prende no navegador
    // qualquer resposta ruim (um feed vazio de um teste, por exemplo);
    // em produção quem define o cache é a função, não o gov.br.
    configure: (proxy) => {
      proxy.on('proxyRes', (res) => {
        res.headers['cache-control'] = 'no-store';
      });
    },
  },
};
