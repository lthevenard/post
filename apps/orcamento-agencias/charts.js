// ============================================================================
// Orçamento das agências — Plotly figures
// ============================================================================
//
// Palette: blues close to the report's FGV palette plus an orange and a violet
// for stacked categories (checked for color-vision deficiency separation and
// 3:1 contrast on white).

export const CORES = {
  s1: "#1D5FA6",
  s2: "#2E9BD6",
  s3: "#D0631F",
  s4: "#7E57C2",
  referencia: "#64748b",
  grade: "#e5e7eb",
  texto: "#0f172a",
  textoSecundario: "#475569",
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

function eixoAno(ctx, extra = {}) {
  return eixo({
    tickformat: "d",
    hoverformat: "d",
    dtick: ctx.narrow ? 2 : 1,
    title: { text: ctx.T.eixoAno },
    ...extra,
  });
}

function baseLayout(ctx, extra = {}) {
  return {
    separators: ctx.lang === "en" ? ".," : ",.",
    font: { family: FONTE, size: 13, color: CORES.texto },
    paper_bgcolor: "rgba(0,0,0,0)",
    plot_bgcolor: "#ffffff",
    margin: { l: 12, r: 12, t: 64, b: 12 },
    height: ctx.narrow ? 440 : 410,
    hoverlabel: { font: { family: FONTE } },
    dragmode: ctx.narrow ? false : "zoom",
    barcornerradius: 3,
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

/** Hover text for money values. */
function fmtDinheiro(ctx) {
  return `R$ %{y:,.1f} ${ctx.T.mi}`;
}

// ----------------------------------------------------------------------------
// Generic forms
// ----------------------------------------------------------------------------

/**
 * Grouped bars over years (e.g. authorized vs executed expenditure).
 * @param {number[]} anos
 * @param {Array<{nome:string, valores:number[], cor:string}>} series
 * @param {{yTitle:string, hover:string, tickformat:string}} opts
 */
export function figuraBarrasAgrupadas(anos, series, opts, ctx) {
  const data = series.map((s) => ({
    type: "bar",
    x: anos,
    y: s.valores,
    name: s.nome,
    marker: { color: s.cor, line: { color: "#ffffff", width: 1 } },
    hovertemplate: opts.hover,
  }));
  const layout = baseLayout(ctx, {
    barmode: "group",
    bargap: 0.25,
    bargroupgap: 0.08,
    hovermode: "x unified",
    xaxis: eixoAno(ctx),
    yaxis: eixo({ title: { text: opts.yTitle }, tickformat: opts.tickformat, rangemode: "tozero" }),
  });
  return { data, layout };
}

/**
 * Stacked bars over years (composition). With `percentuais`, each segment gets a
 * label with its share of the year's total, centered in the segment, and the
 * hover shows the share in parentheses after the value.
 * @param {number[]} anos
 * @param {Array<{nome:string, valores:number[], cor:string, corTexto?:string}>} partes
 * @param {number[]} total shown in the hover header
 * @param {{yTitle:string, hover:string, tickformat:string, rotuloTotal:string, hoverTotal:string, percentuais?:boolean}} opts
 */
export function figuraBarrasEmpilhadas(anos, partes, total, opts, ctx) {
  const data = partes.map((p) => {
    const trace = {
      type: "bar",
      x: anos,
      y: p.valores,
      name: p.nome,
      marker: { color: p.cor, line: { color: "#ffffff", width: 1.5 } },
      hovertemplate: opts.hover,
    };
    if (opts.percentuais) {
      trace.customdata = p.valores.map((v, i) => (total[i] ? v / total[i] : null));
      trace.hovertemplate = `${opts.hover} (%{customdata:.1%})`;
      trace.texttemplate = ctx.narrow ? "%{customdata:.0%}" : "%{customdata:.1%}";
      trace.textposition = "inside";
      trace.insidetextanchor = "middle";
      // On narrow screens the bars are too thin for horizontal labels.
      trace.textangle = ctx.narrow ? -90 : 0;
      trace.textfont = { color: p.corTexto || "#ffffff", size: ctx.narrow ? 10 : 11 };
    }
    return trace;
  });
  // Invisible trace carrying the total, so the unified hover lists it.
  data.push({
    type: "scatter",
    mode: "markers",
    x: anos,
    y: total,
    name: opts.rotuloTotal,
    marker: { opacity: 0, size: 1 },
    showlegend: false,
    hovertemplate: opts.hoverTotal,
  });
  const layout = baseLayout(ctx, {
    barmode: "stack",
    bargap: 0.3,
    legend: { ...baseLayout(ctx).legend, traceorder: "normal" },
    hovermode: "x unified",
    // Labels that do not fit in their segment are hidden rather than shrunk.
    uniformtext: { minsize: 8, mode: "hide" },
    xaxis: eixoAno(ctx),
    yaxis: eixo({ title: { text: opts.yTitle }, tickformat: opts.tickformat, rangemode: "tozero" }),
  });
  return { data, layout };
}

/**
 * Lines over years.
 * @param {number[]} anos
 * @param {Array<{nome:string, valores:number[], cor:string, dash?:string}>} series
 * @param {{yTitle:string, hover:string, tickformat:string, range?:number[], referencia?:number}} opts
 */
export function figuraLinhas(anos, series, opts, ctx) {
  const data = series.map((s) => ({
    type: "scatter",
    mode: "lines+markers",
    x: anos,
    y: s.valores,
    name: s.nome,
    line: { color: s.cor, width: 2.5, dash: s.dash || "solid" },
    marker: { color: s.cor, size: 8, line: { color: "#ffffff", width: 1.5 } },
    hovertemplate: opts.hover,
  }));
  const shapes =
    opts.referencia === undefined
      ? []
      : [
          {
            type: "line",
            xref: "paper",
            x0: 0,
            x1: 1,
            y0: opts.referencia,
            y1: opts.referencia,
            line: { color: CORES.referencia, width: 1, dash: "dot" },
          },
        ];
  const layout = baseLayout(ctx, {
    hovermode: "x unified",
    showlegend: series.length > 1,
    shapes,
    xaxis: eixoAno(ctx),
    yaxis: eixo({
      title: { text: opts.yTitle },
      tickformat: opts.tickformat,
      ...(opts.range ? { range: opts.range } : {}),
    }),
  });
  return { data, layout };
}

/**
 * Horizontal bars of the change between two years, one per agency, with a
 * dotted reference line for all agencies combined.
 * @param {Array<{ag:string, v:number}>} lista sorted from the largest fall
 * @param {number} vTodas
 * @param {{xTitle:string, rotuloTodas:string, nomes:Record<string,string>, siglas?:Record<string,string>}} opts
 */
export function figuraVariacao(lista, vTodas, opts, ctx) {
  // Plotly draws the first category at the bottom; reverse so the largest fall is on top.
  const itens = [...lista].reverse();
  const pct = (v) =>
    `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v * 100).toLocaleString(
      ctx.lang === "en" ? "en-US" : "pt-BR",
      { minimumFractionDigits: 1, maximumFractionDigits: 1 }
    )}%`;
  const data = [
    {
      type: "bar",
      orientation: "h",
      y: itens.map((i) => opts.siglas?.[i.ag] || i.ag),
      x: itens.map((i) => i.v),
      marker: { color: itens.map((i) => (i.v >= 0 ? CORES.s2 : CORES.s1)) },
      text: itens.map((i) => pct(i.v)),
      textposition: "outside",
      cliponaxis: false,
      textfont: { color: CORES.texto, size: 12 },
      customdata: itens.map((i) => opts.nomes[i.ag] || i.ag),
      hovertemplate: "<b>%{y}</b> · %{customdata}<br>%{text}<extra></extra>",
      showlegend: false,
    },
  ];
  const vals = itens.map((i) => i.v).concat([vTodas, 0]);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  // Room for the value labels outside the bars (more on narrow screens).
  const pad = (max - min) * (ctx.narrow ? 0.34 : 0.18) || 0.1;
  const layout = baseLayout(ctx, {
    height: ctx.narrow ? 460 : 420,
    margin: { l: 12, r: 12, t: 34, b: 12 },
    hovermode: "closest",
    bargap: 0.28,
    xaxis: eixo({
      title: { text: opts.xTitle },
      tickformat: ".0%",
      range: [Math.min(min - pad, -0.05), Math.max(max + pad, 0.05)],
      zeroline: true,
      zerolinecolor: "#94a3b8",
    }),
    yaxis: eixo({ ticks: "", type: "category" }),
    shapes: [
      {
        type: "line",
        yref: "paper",
        y0: 0,
        y1: 1,
        x0: vTodas,
        x1: vTodas,
        line: { color: CORES.referencia, width: 1.5, dash: "dot" },
      },
    ],
    annotations: [
      {
        x: vTodas,
        y: 1,
        yref: "paper",
        yanchor: "bottom",
        text: `${opts.rotuloTodas}: ${pct(vTodas)}`,
        showarrow: false,
        font: { size: 12, color: CORES.textoSecundario },
      },
    ],
  });
  return { data, layout };
}

/**
 * Two grouped bars per agency (e.g. vacancy in the first and last year).
 * @param {string[]} agencias
 * @param {{nome:string, valores:number[], cor:string}[]} series
 * @param {{yTitle:string, hover:string, tickformat:string}} opts
 */
export function figuraBarrasPorAgencia(agencias, series, opts, ctx) {
  const data = series.map((s) => ({
    type: "bar",
    x: agencias,
    y: s.valores,
    name: s.nome,
    marker: { color: s.cor, line: { color: "#ffffff", width: 1 } },
    hovertemplate: opts.hover,
  }));
  const layout = baseLayout(ctx, {
    barmode: "group",
    bargap: 0.25,
    bargroupgap: 0.06,
    hovermode: "x unified",
    xaxis: eixo({ type: "category", tickangle: ctx.narrow ? -45 : 0 }),
    yaxis: eixo({ title: { text: opts.yTitle }, tickformat: opts.tickformat, rangemode: "tozero" }),
  });
  return { data, layout };
}

/**
 * Small multiples: two indexed lines per agency, shared axes.
 * @param {number[]} anos
 * @param {Array<{ag:string, a:number[], b:number[]}>} paineis
 * @param {{nomeA:string, nomeB:string, hover:string}} opts
 */
export function figuraPaineis(anos, paineis, opts, ctx) {
  const cols = ctx.narrow ? 2 : 4;
  const rows = Math.ceil(paineis.length / cols);
  const gapX = ctx.narrow ? 0.1 : 0.05;
  const gapY = ctx.narrow ? 0.045 : 0.09;
  const w = (1 - gapX * (cols - 1)) / cols;
  const h = (1 - gapY * (rows - 1)) / rows;
  const data = [];
  const layoutAxes = {};
  const annotations = [];
  paineis.forEach((p, i) => {
    const s = i === 0 ? "" : String(i + 1);
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x0 = col * (w + gapX);
    const y1 = 1 - row * (h + gapY);
    const lastRow = row === rows - 1 || i + cols >= paineis.length;
    layoutAxes[`xaxis${s}`] = eixo({
      domain: [x0, x0 + w],
      anchor: `y${s}`,
      tickformat: "d",
      hoverformat: "d",
      dtick: ctx.narrow ? 4 : 3,
      showticklabels: lastRow,
      ...(i > 0 ? { matches: "x" } : {}),
    });
    layoutAxes[`yaxis${s}`] = eixo({
      domain: [y1 - h, y1],
      anchor: `x${s}`,
      tickformat: ".0%",
      nticks: 4,
      showticklabels: col === 0,
      ...(i > 0 ? { matches: "y" } : {}),
    });
    annotations.push({
      text: `<b>${p.ag}</b>`,
      xref: "paper",
      yref: "paper",
      x: x0 + w / 2,
      y: y1,
      xanchor: "center",
      yanchor: "bottom",
      showarrow: false,
      font: { size: 12, color: CORES.texto },
    });
    for (const [key, nome, cor] of [
      ["a", opts.nomeA, CORES.s1],
      ["b", opts.nomeB, CORES.s2],
    ]) {
      data.push({
        type: "scatter",
        mode: "lines+markers",
        x: anos,
        y: p[key],
        name: nome,
        legendgroup: key,
        showlegend: i === 0,
        xaxis: `x${s}`,
        yaxis: `y${s}`,
        line: { color: cor, width: 2 },
        marker: { color: cor, size: 5 },
        hovertemplate: `<b>${p.ag}</b> · ${nome}<br>%{x}: %{y:.1%}<extra></extra>`,
      });
    }
  });
  const layout = baseLayout(ctx, {
    height: ctx.narrow ? 1100 : 740,
    margin: { l: 12, r: 12, t: 100, b: 12 },
    hovermode: "closest",
    legend: { ...baseLayout(ctx).legend, y: 1.0, yref: "container", yanchor: "top" },
    annotations,
    ...layoutAxes,
  });
  return { data, layout };
}

export { fmtDinheiro };
