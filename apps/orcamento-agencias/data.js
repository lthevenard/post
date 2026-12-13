// ============================================================================
// Orçamento das agências — Data loading & helpers (pure functions)
// ============================================================================
//
// data/orcamento.json is built by build_data.py from the spreadsheets of the
// Regulação em Números study (2015–2024). Money values are R$ millions of 2024.

export const TODAS = "todas";

let cache = null;

/**
 * Loads data/orcamento.json once.
 * @returns {Promise<object>}
 */
export async function loadData() {
  if (!cache) {
    cache = fetch(new URL("./data/orcamento.json", import.meta.url))
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status} ao carregar os dados`);
        return r.json();
      })
      .catch((err) => {
        cache = null;
        throw err;
      });
  }
  return cache;
}

/**
 * Element-wise sum of equally long arrays.
 * @param {number[][]} arrays
 * @returns {number[]}
 */
export function somar(arrays) {
  if (!arrays.length) return [];
  return arrays[0].map((_, i) => arrays.reduce((s, a) => s + a[i], 0));
}

/**
 * Expenditure series for one agency or for all agencies combined.
 * @param {object} data
 * @param {string} ag agency acronym or TODAS
 * @returns {{autorizada:number[], total:number[], pessoalAtivo:number[], outrasObrigatorias:number[], discricionarias:number[]}}
 */
export function despesaDe(data, ag) {
  if (ag !== TODAS) return data.despesa.agencias[ag];
  const ags = Object.values(data.despesa.agencias);
  const out = {};
  for (const k of ["autorizada", "total", "pessoalAtivo", "outrasObrigatorias", "discricionarias"]) {
    out[k] = somar(ags.map((a) => a[k]));
  }
  return out;
}

/**
 * Workforce series for one agency or for all agencies combined. Career staff
 * not attached to the agency (decentralized, provisional or requisitioned) are
 * grouped in `naoVinculada`.
 * @param {object} data
 * @param {string} ag
 */
export function forcaDe(data, ag) {
  const base = (f) => ({
    vinculada: f.vinculada,
    naoVinculada: somar([f.descentralizado, f.provisorio, f.requisitados]),
    temporarios: f.temporarios,
    semVinculo: f.semVinculo,
    total: f.total,
  });
  if (ag !== TODAS) return base(data.forca[ag]);
  const ags = Object.values(data.forca).map(base);
  const out = {};
  for (const k of ["vinculada", "naoVinculada", "temporarios", "semVinculo", "total"]) {
    out[k] = somar(ags.map((a) => a[k]));
  }
  return out;
}

/**
 * Vacancy rate series (share of positions provided by law that were vacant).
 * @param {object} data
 * @param {string} ag agency or TODAS
 */
export function vacanciaDe(data, ag) {
  return data.vacancia[ag === TODAS ? "TOTAL" : ag];
}

/**
 * Indices of the years inside [a, b].
 * @param {number[]} anos
 * @param {[number, number]} range
 */
export function indicesNoPeriodo(anos, [a, b]) {
  return anos.map((y, i) => [y, i]).filter(([y]) => y >= a && y <= b).map(([, i]) => i);
}

/**
 * Keeps only the positions in `idx`.
 * @param {number[]} serie
 * @param {number[]} idx
 */
export function recortar(serie, idx) {
  return idx.map((i) => serie[i]);
}

/**
 * Relative change between two years (e.g. -0.297 for -29.7%).
 */
export function variacao(serie, anos, anoInicial, anoFinal) {
  const a = serie[anos.indexOf(anoInicial)];
  const b = serie[anos.indexOf(anoFinal)];
  return a ? b / a - 1 : NaN;
}

/**
 * Series divided by its value in the base year (1 = base year).
 */
export function indexar(serie, anos, anoBase) {
  const base = serie[anos.indexOf(anoBase)];
  return serie.map((v) => (base ? v / base : NaN));
}

/**
 * Element-wise ratio a / b.
 */
export function razao(a, b) {
  return a.map((v, i) => (b[i] ? v / b[i] : NaN));
}

/**
 * Change between two years for every agency, sorted from largest fall to largest rise.
 * @param {object} data
 * @param {(ag:string)=>number[]} getter
 * @param {number} anoInicial
 * @param {number} anoFinal
 * @returns {Array<{ag:string, v:number}>}
 */
export function variacoesPorAgencia(data, getter, anoInicial, anoFinal) {
  return data.meta.agencias
    .map((ag) => ({ ag, v: variacao(getter(ag), data.meta.anos, anoInicial, anoFinal) }))
    .sort((p, q) => p.v - q.v);
}
