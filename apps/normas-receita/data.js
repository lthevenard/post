// ============================================================================
// Normas Receita — Data loading & aggregation (pure functions)
// ============================================================================
//
// Replicates the dplyr pipelines of the original Shiny dashboard
// (lthevenard/dashboard_prod_normativa_da_receita, R/mod_*.R).
// All aggregations are per calendar year of publication; a year range filter
// only selects which years enter each chart.

/** Act types, in the order used by data/receita.json (`atos.tipo`). */
export const TIPOS = ["portarias", "instrucoes", "resolucoes", "outros"];

/** Content-analysis themes (columns of `atos`). */
export const TEMAS = ["dever", "pena", "prazo"];

let cache = null;

/**
 * Loads and decodes data/receita.json once.
 * @returns {Promise<object>}
 */
export async function loadData() {
  if (!cache) {
    cache = fetch(new URL("./data/receita.json", import.meta.url))
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status} ao carregar os dados`);
        return r.json();
      })
      .then(decode)
      .catch((err) => {
        cache = null;
        throw err;
      });
  }
  return cache;
}

/**
 * Converts the compact JSON into typed arrays.
 * @param {object} raw
 * @returns {object}
 */
export function decode(raw) {
  const { anoMin, anoMax } = raw.meta;
  const n = raw.atos.ano.length;
  const ano = new Int16Array(n);
  const tipo = new Int8Array(n);
  const palavras = new Float64Array(n);
  const conteudo = {};
  for (const t of TEMAS) conteudo[t] = new Int32Array(raw.atos[t]);
  for (let i = 0; i < n; i++) {
    ano[i] = raw.atos.ano[i] + anoMin;
    tipo[i] = raw.atos.tipo[i];
    const p = raw.atos.palavras[i];
    palavras[i] = p === null ? NaN : p;
  }
  return {
    anoMin,
    anoMax,
    atos: { n, ano, tipo, palavras, ...conteudo },
    temas: raw.temas,
    interacoes: raw.interacoes,
  };
}

/**
 * Iterates over acts whose year lies in [a, b] (optionally of one type).
 * @param {object} atos
 * @param {[number, number]} range
 * @param {number|null} tipoIdx
 * @param {(i:number)=>void} fn
 */
function eachAto(atos, [a, b], tipoIdx, fn) {
  for (let i = 0; i < atos.n; i++) {
    const y = atos.ano[i];
    if (y < a || y > b) continue;
    if (tipoIdx !== null && atos.tipo[i] !== tipoIdx) continue;
    fn(i);
  }
}

/**
 * Turns a Map(year -> value) into sorted parallel arrays.
 * @param {Map<number, number>} m
 * @returns {{anos:number[], valores:number[]}}
 */
function sortedSeries(m) {
  const anos = [...m.keys()].sort((x, y) => x - y);
  return { anos, valores: anos.map((y) => m.get(y)) };
}

/**
 * Number of acts per year (dplyr::count — years without acts are absent).
 * @param {object} atos
 * @param {[number, number]} range
 * @param {number|null} [tipoIdx=null]
 */
export function contagemPorAno(atos, range, tipoIdx = null) {
  const m = new Map();
  eachAto(atos, range, tipoIdx, (i) => {
    const y = atos.ano[i];
    m.set(y, (m.get(y) || 0) + 1);
  });
  return sortedSeries(m);
}

/**
 * Mean number of words per year (mean(..., na.rm = TRUE)).
 * Years whose acts all lack a word count yield NaN, as in R.
 * @param {object} atos
 * @param {[number, number]} range
 * @param {number|null} [tipoIdx=null]
 */
export function mediaPalavrasPorAno(atos, range, tipoIdx = null) {
  const soma = new Map();
  const cont = new Map();
  eachAto(atos, range, tipoIdx, (i) => {
    const y = atos.ano[i];
    if (!soma.has(y)) {
      soma.set(y, 0);
      cont.set(y, 0);
    }
    const p = atos.palavras[i];
    if (Number.isNaN(p)) return;
    soma.set(y, soma.get(y) + p);
    cont.set(y, cont.get(y) + 1);
  });
  const m = new Map();
  for (const [y, s] of soma) m.set(y, cont.get(y) ? s / cont.get(y) : NaN);
  return sortedSeries(m);
}

/**
 * Word counts grouped by year, for box plots (missing values dropped).
 * @param {object} atos
 * @param {[number, number]} range
 * @returns {{x:string[], y:number[]}}
 */
export function palavrasParaBoxplot(atos, range) {
  const pares = [];
  eachAto(atos, range, null, (i) => {
    const p = atos.palavras[i];
    if (!Number.isNaN(p)) pares.push([atos.ano[i], p]);
  });
  pares.sort((p, q) => p[0] - q[0]);
  return { x: pares.map((p) => String(p[0])), y: pares.map((p) => p[1]) };
}

/**
 * Sample quantile, R type 7 (stats::quantile default).
 * @param {number[]} sorted ascending, no NaN
 * @param {number} prob
 * @returns {number}
 */
export function quantileType7(sorted, prob) {
  const n = sorted.length;
  if (!n) return NaN;
  const h = (n - 1) * prob;
  const lo = Math.floor(h);
  const hi = Math.min(lo + 1, n - 1);
  return sorted[lo] + (h - lo) * (sorted[hi] - sorted[lo]);
}

/**
 * Largest annual third quartile of word counts in the range
 * (q3_ref in R/mod_tamanho.R; the box plot y axis goes up to twice this value).
 * @param {object} atos
 * @param {[number, number]} range
 * @returns {number}
 */
export function maiorTerceiroQuartil(atos, range) {
  const porAno = new Map();
  eachAto(atos, range, null, (i) => {
    const p = atos.palavras[i];
    if (Number.isNaN(p)) return;
    const y = atos.ano[i];
    if (!porAno.has(y)) porAno.set(y, []);
    porAno.get(y).push(p);
  });
  let max = -Infinity;
  for (const v of porAno.values()) {
    v.sort((a, b) => a - b);
    max = Math.max(max, quantileType7(v, 0.75));
  }
  return Number.isFinite(max) ? max : NaN;
}

/**
 * Content analysis per year for one theme (plot_content_analysis in R/functions.R):
 * total number of matched passages and mean per act (acts without matches count as 0).
 * @param {object} atos
 * @param {[number, number]} range
 * @param {"dever"|"pena"|"prazo"} tema
 * @returns {{anos:number[], total:number[], media:number[]}}
 */
export function conteudoPorAno(atos, range, tema) {
  const soma = new Map();
  const cont = new Map();
  const col = atos[tema];
  eachAto(atos, range, null, (i) => {
    const y = atos.ano[i];
    soma.set(y, (soma.get(y) || 0) + col[i]);
    cont.set(y, (cont.get(y) || 0) + 1);
  });
  const anos = [...soma.keys()].sort((a, b) => a - b);
  return {
    anos,
    total: anos.map((y) => soma.get(y)),
    media: anos.map((y) => soma.get(y) / cont.get(y)),
  };
}

/**
 * Filters a {ano:[], ...series} object of parallel arrays by year range.
 * @param {object} obj
 * @param {[number, number]} range
 * @returns {object}
 */
export function filtrarSerie(obj, [a, b]) {
  const keep = obj.ano.map((y) => y >= a && y <= b);
  const out = {};
  for (const [k, v] of Object.entries(obj)) out[k] = v.filter((_, i) => keep[i]);
  return out;
}
