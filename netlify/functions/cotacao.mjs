// Exposta em /api/cotacao pelo redirect no netlify.toml.
import { cotacaoResponse } from '../../server/cotacao.mjs';

export default () => cotacaoResponse();
