// Em desenvolvimento não há função serverless: o `ng serve` reescreve
// /api/noticias?tema=… direto para o RSS do gov.br. Os temas vêm do
// mesmo mapa usado em produção, então os dois lados não se desencontram.
import { TEMAS, rssUrl } from './server/mdic-noticias.mjs';

export default {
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
