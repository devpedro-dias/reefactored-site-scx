// Função da Vercel: arquivos em /api viram rotas automaticamente.
import { cotacaoResponse } from '../server/cotacao.mjs';

export function GET() {
  return cotacaoResponse();
}
