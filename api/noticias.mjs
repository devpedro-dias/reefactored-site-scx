// Função da Vercel: arquivos em /api viram rotas automaticamente.
import { noticiasResponse } from '../server/mdic-noticias.mjs';

export function GET(request) {
  return noticiasResponse(request);
}
