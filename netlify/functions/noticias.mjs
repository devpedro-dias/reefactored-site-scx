// Exposta em /api/noticias pelo redirect no netlify.toml.
import { noticiasResponse } from '../../server/mdic-noticias.mjs';

export default (request) => noticiasResponse(request);
