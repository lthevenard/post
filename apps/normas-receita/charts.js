// ============================================================================
// Normas Receita — Plotly figures
// ============================================================================
//
// Each builder returns { data, layout } for Plotly.react. Colors and trace
// styles follow R/theme.R and the plot_ly / ggplot calls of the Shiny app.

import { TIPOS, TEMAS } from "./data.js";
import { linearTrend } from "./stats.js";

export const CORES = {
  universo: "rgb(3, 40, 99)",
  universoFill: "rgba(165, 191, 232, 0.75)",
  portarias: "rgb(252, 109, 249)",
  instrucoes: "rgb(189, 106, 230)",
  resolucoes: "rgb(20, 0, 250)",
  outros: "rgb(128, 128, 128)",
  media: "rgb(222, 0, 36)",
  mediaBorda: "rgb(115, 1, 20)",
  dever: "#bd6ae6",
  pena: "#1400fa",
  prazo: "#fc6df9",
  comparacao: "#032863",
  tendencia: "#424242",
  banda: "rgba(153, 153, 153, 0.35)",
  grade: "#e5e7eb",
  texto: "#0f172a",
};

/** Series colors for the interaction scores. */
export const CORES_INTERACAO = {
  total: CORES.universo,
  passiva: CORES.portarias,
  ativa: "rgb(33, 21, 71)",
};

const FONTE =
  'system-ui, -apple-system, "Segoe UI", Roboto, Ubuntu, "Helvetica Neue", Arial, sans-serif';

/**
 * Plotly config shared by all charts.
 * @param {string} filename
 */
export function plotConfig(filename) {
  return {
    responsive: true,
    displaylogo: false,
    modeBarButtonsToRemove: ["select2d", "lasso2d", "autoScale2d"],
    toImageButtonOptions: { format: "png", filename, scale: 2 },
  };
}

function eixo(extra = {}) {
  return {
    gridcolor: CORES.grade,
    zeroline: false,
    linecolor: "#cbd5e1",
    ticks: "outside",
    tickcolor: "#cbd5e1",
    automargin: true,
    ...extra,
  };
}

function eixoAno(extra = {}) {
  return eixo({ tickformat: "d", hoverformat: "d", ...extra });
}

/**
 * Base layout.
 * @param {{lang:string, narrow:boolean}} ctx
 */
function baseLayout({ lang, narrow }, extra = {}) {
  return {
    separators: lang === "en" ? ".," : ",.",
    font: { family: FONTE, size: 13, color: CORES.texto },
    paper_bgcolor: "rgba(0,0,0,0)",
    plot_bgcolor: "#ffffff",
    margin: { l: 12, r: 12, t: 64, b: 12 },
    height: narrow ? 470 : 430,
    hoverlabel: { font: { family: FONTE } },
    dragmode: narrow ? false : "zoom",
    legend: {
      orientation: "h",
      x: 0,
      xanchor: "left",
      y: 1.02,
      yanchor: "bottom",
      bgcolor: "rgba(0,0,0,0)",
    },
    ...extra,
  };
}

// ----------------------------------------------------------------------------
// Size of acts
// ----------------------------------------------------------------------------

/**
 * Number of acts per year: total plus selected types.
 * @param {{total:{anos,valores}, tipos:Array<{tipo:string, serie:{anos,valores}}>}} series
 * @param {object} T texts
 * @param {{lang:string, narrow:boolean}} ctx
 */
export function figuraNumeroAtos(series, T, ctx) {
  const data = [
    {
      x: series.total.anos,
      y: series.total.valores,
      type: "scatter",
      mode: "lines+markers",
      name: T.tamanho.graficoNumero.total,
      line: { color: CORES.universo, width: 4 },
      marker: { color: CORES.universo, size: 8 },
      hovertemplate: "%{y:,.0f}",
    },
    ...series.tipos.map(({ tipo, serie }) => ({
      x: serie.anos,
      y: serie.valores,
      type: "scatter",
      mode: "lines+markers",
      name: T.tipos[tipo],
      line: { color: CORES[tipo], width: 2.5, dash: "dot" },
      marker: { color: CORES[tipo], size: 4 },
      hovertemplate: "%{y:,.0f}",
    })),
  ];
  const layout = baseLayout(ctx, {
    hovermode: "x unified",
    xaxis: eixoAno({ title: { text: T.eixoAno } }),
    yaxis: eixo({ title: { text: T.tamanho.graficoNumero.eixoY }, tickformat: ",.0f" }),
  });
  return { data, layout };
}

/**
 * Mean number of words per year. The universe (all acts) is optional; each
 * selected type is drawn as a dashed line with markers.
 * @param {{total:{anos,valores}|null, tipos:Array<{tipo:string, serie:{anos,valores}}>}} series
 */
export function figuraMediaPalavras(series, T, ctx) {
  const data = [
    ...(series.total
      ? [
          {
            x: series.total.anos,
            y: series.total.valores,
            type: "scatter",
            mode: "lines+markers",
            name: T.tamanho.graficoMedia.total,
            line: { color: CORES.universo, width: 4 },
            marker: { color: CORES.universo, size: 8 },
            hovertemplate: "%{y:,.0f}",
          },
        ]
      : []),
    ...series.tipos.map(({ tipo, serie }) => ({
      x: serie.anos,
      y: serie.valores,
      type: "scatter",
      mode: "lines+markers",
      name: T.tipos[tipo],
      line: { color: CORES[tipo], width: 2, dash: "dash" },
      marker: { color: CORES[tipo], size: 6 },
      hovertemplate: "%{y:,.0f}",
    })),
  ];
  const layout = baseLayout(ctx, {
    hovermode: "x unified",
    showlegend: true,
    xaxis: eixoAno({ title: { text: T.eixoAno } }),
    yaxis: eixo({ title: { text: T.tamanho.graficoMedia.eixoY }, tickformat: ",.0f" }),
  });
  return { data, layout };
}

/**
 * Box plot of word counts per year, with annual means.
 * @param {{x:string[], y:number[]}} box
 * @param {{anos:number[], valores:number[]}} medias
 * @param {number} q3max
 */
export function figuraBoxPalavras(box, medias, q3max, T, ctx) {
  const G = T.tamanho.graficoBox;
  const data = [
    {
      type: "box",
      x: box.x,
      y: box.y,
      name: G.distribuicao,
      marker: { color: CORES.universo, size: 3, opacity: 0.6 },
      line: { color: CORES.universo, width: 1.4 },
      fillcolor: CORES.universoFill,
      showlegend: false,
      hoverinfo: "y",
    },
    {
      type: "scatter",
      mode: "markers",
      x: medias.anos.map(String),
      y: medias.valores,
      name: G.media,
      marker: {
        color: CORES.media,
        size: 9,
        opacity: 0.75,
        line: { color: CORES.mediaBorda, width: 1 },
      },
      hovertemplate: `%{x}<br>${G.media}: %{y:,.0f}<extra></extra>`,
    },
  ];
  const yMax = Number.isFinite(q3max) && q3max > 0 ? q3max * 2 : undefined;
  const layout = baseLayout(ctx, {
    hovermode: "closest",
    showlegend: true,
    xaxis: eixo({
      title: { text: T.eixoAno },
      type: "category",
      categoryorder: "category ascending",
    }),
    yaxis: eixo({
      title: { text: G.eixoY },
      tickformat: ",.0f",
      ...(yMax ? { range: [0, yMax], autorange: false } : {}),
    }),
  });
  return { data, layout };
}

// ----------------------------------------------------------------------------
// Interactions
// ----------------------------------------------------------------------------

/**
 * Interaction scores per year.
 * @param {{ano:number[], total:number[], passiva:number[], ativa:number[]}} serie
 * @param {Array<"passiva"|"ativa">} parciais
 */
export function figuraInteracoes(serie, parciais, T, ctx) {
  const S = T.interacao.series;
  const trace = (key, principal) => ({
    x: serie.ano,
    y: serie[key],
    type: "scatter",
    mode: "lines+markers",
    name: S[key],
    line: principal
      ? { color: CORES_INTERACAO[key], width: 4 }
      : { color: CORES_INTERACAO[key], width: 2.5, dash: "dot" },
    marker: { color: CORES_INTERACAO[key], size: principal ? 8 : 4 },
    hovertemplate: "%{y:,.2f}",
  });
  const data = [trace("total", true), ...parciais.map((k) => trace(k, false))];
  const layout = baseLayout(ctx, {
    hovermode: "x unified",
    xaxis: eixoAno({ title: { text: T.eixoAno } }),
    yaxis: eixo({ title: { text: T.interacao.grafico.eixoY }, tickformat: ",.1f" }),
  });
  return { data, layout };
}

// ----------------------------------------------------------------------------
// Content (faceted scatter + linear trend, as in ggplot facet_wrap + geom_smooth)
// ----------------------------------------------------------------------------

/**
 * Traces for one facet: confidence band, trend line and points.
 * @param {number[]} x
 * @param {number[]} y
 * @param {string} cor
 * @param {string} axisSuffix "" | "2" | "3"
 * @param {string} fmt d3 format for hover
 * @param {string} nomeTendencia
 */
function tracesFaceta(x, y, cor, axisSuffix, fmt, nomeTendencia) {
  const xa = `x${axisSuffix}`;
  const ya = `y${axisSuffix}`;
  const out = [];
  const lm = linearTrend(x, y);
  if (lm && lm.lower) {
    out.push(
      {
        x: lm.x,
        y: lm.upper,
        xaxis: xa,
        yaxis: ya,
        type: "scatter",
        mode: "lines",
        line: { width: 0 },
        hoverinfo: "skip",
        showlegend: false,
      },
      {
        x: lm.x,
        y: lm.lower,
        xaxis: xa,
        yaxis: ya,
        type: "scatter",
        mode: "lines",
        line: { width: 0 },
        fill: "tonexty",
        fillcolor: CORES.banda,
        hoverinfo: "skip",
        showlegend: false,
      }
    );
  }
  if (lm) {
    out.push({
      x: lm.x,
      y: lm.fit,
      xaxis: xa,
      yaxis: ya,
      type: "scatter",
      mode: "lines",
      name: nomeTendencia,
      line: { color: CORES.tendencia, width: 1.3, dash: "dash" },
      hoverinfo: "skip",
      showlegend: false,
    });
  }
  out.push({
    x,
    y,
    xaxis: xa,
    yaxis: ya,
    type: "scatter",
    mode: "markers",
    marker: { color: cor, size: 7 },
    hovertemplate: `%{x}: %{y:${fmt}}<extra></extra>`,
    showlegend: false,
  });
  return out;
}

/**
 * Domains for n facets laid out in a row (wide) or a column (narrow).
 * @param {number} n
 * @param {boolean} narrow
 */
function dominios(n, narrow) {
  const gap = narrow ? 0.12 : 0.06;
  const size = (1 - gap * (n - 1)) / n;
  return Array.from({ length: n }, (_, i) => {
    const start = i * (size + gap);
    return [start, start + size];
  });
}

/**
 * Lays out facet axes and their title annotations.
 * @param {string[]} titulos
 * @param {boolean} narrow
 * @param {{sharedY:boolean, yTitle?:string, yFormat:string}} opts
 */
function layoutFacetas(titulos, narrow, { sharedY, yTitle, yFormat }) {
  const n = titulos.length;
  const doms = dominios(n, narrow);
  const axes = {};
  const annotations = [];
  titulos.forEach((titulo, i) => {
    const s = i === 0 ? "" : String(i + 1);
    const xKey = `xaxis${s}`;
    const yKey = `yaxis${s}`;
    // In a column, the first facet goes on top.
    const dom = narrow ? doms[n - 1 - i] : doms[i];
    axes[xKey] = eixoAno({
      anchor: `y${s}`,
      domain: narrow ? [0, 1] : dom,
      ...(i > 0 ? { matches: "x" } : {}),
    });
    axes[yKey] = eixo({
      anchor: `x${s}`,
      domain: narrow ? dom : [0, 1],
      tickformat: yFormat,
      ...(sharedY && i > 0 ? { matches: "y", showticklabels: narrow } : {}),
      ...(i === 0 && yTitle ? { title: { text: yTitle } } : {}),
    });
    annotations.push({
      text: `<b>${titulo}</b>`,
      xref: "paper",
      yref: "paper",
      x: narrow ? 0.5 : (dom[0] + dom[1]) / 2,
      y: narrow ? dom[1] : 1,
      xanchor: "center",
      yanchor: "bottom",
      yshift: 4,
      showarrow: false,
      font: { size: 13, color: CORES.texto },
    });
  });
  return { axes, annotations };
}

/**
 * One theme: "Total incidence" and "Annual means" facets (free y scales).
 * @param {{anos:number[], total:number[], media:number[]}} serie
 * @param {"dever"|"pena"|"prazo"} tema
 */
export function figuraConteudoTema(serie, tema, T, ctx) {
  const C = T.conteudo;
  const data = [
    ...tracesFaceta(serie.anos, serie.total, CORES[tema], "", ",.0f", T.tendencia),
    ...tracesFaceta(serie.anos, serie.media, CORES[tema], "2", ",.2f", T.tendencia),
  ];
  const { axes, annotations } = layoutFacetas([C.facetas.total, C.facetas.media], ctx.narrow, {
    sharedY: false,
    yFormat: ",~f",
  });
  const layout = baseLayout(ctx, {
    height: ctx.narrow ? 620 : 430,
    margin: { l: 12, r: 12, t: 64, b: 12 },
    hovermode: "closest",
    showlegend: false,
    annotations,
    ...axes,
  });
  return { data, layout };
}

/**
 * Comparison of the three themes (ca_table), facets with a shared y scale.
 * @param {Record<string, {ano:number[], N:number[]}>} temas already filtered by year
 */
export function figuraConteudoComparacao(temas, T, ctx) {
  const C = T.conteudo;
  const data = TEMAS.flatMap((tema, i) =>
    tracesFaceta(
      temas[tema].ano,
      temas[tema].N,
      CORES.comparacao,
      i === 0 ? "" : String(i + 1),
      ",.0f",
      T.tendencia
    )
  );
  const { axes, annotations } = layoutFacetas(
    TEMAS.map((t) => C.classes[t]),
    ctx.narrow,
    { sharedY: true, yTitle: C.eixoYComparacao, yFormat: ",.0f" }
  );
  const layout = baseLayout(ctx, {
    height: ctx.narrow ? 860 : 430,
    margin: { l: 12, r: 12, t: 64, b: 12 },
    hovermode: "closest",
    showlegend: false,
    annotations,
    ...axes,
  });
  return { data, layout };
}

export { TIPOS };
