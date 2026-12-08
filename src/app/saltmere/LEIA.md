# Home SCX sobre a template Saltmere

Template Saltmere (ProfitizeBuild, licença para projetos próprios e de clientes; não publicar o prompt).
Original completo no repositório devpedro-dias/profitize-lib (prompts/landing-pages/saltmere).

- `config.js`: todos os textos e dados da home (marca, portos do cockpit, método, operações, serviços, rodapé).
  O que ainda falta confirmar está como `[preencher]`.
- `gl/` e `motion/`: os módulos de WebGL e de movimento da template, sem mudança (só o caminho das imagens).
- `pagina.js` e `saltmere.css`: **gerados**. Depois de mexer no `config.js` ou em `scripts/saltmere/`, rode:
  - `node scripts/saltmere/gera-html.mjs` (o HTML, a partir do config e de `scripts/saltmere/secoes/`)
  - `node scripts/saltmere/gera-css.mjs` (o CSS, a partir de `scripts/saltmere/estilo/`, preso a `html.sm`)
- `inicia.js`: liga tudo (o `main.js` da template + as classes de estado do `<html>`).
- Imagens em `src/assets/saltmere/img/` (mesmos nomes e proporções da template; ver "Material da pessoa" no guia).
- A equipe só aparece quando `EQUIPE.pessoas` tiver gente (e houver `img/equipe.webp` dos sócios).
- A home anterior continua em `/inicio-classico`, fora do menu.
