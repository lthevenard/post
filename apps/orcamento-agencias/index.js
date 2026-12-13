// ============================================================================
// Orçamento das agências — App entry
// ============================================================================
//
// Dashboard of the Regulação em Números study on the budget and workforce of
// Brazil's federal regulatory agencies (2015–2024). Charts use Plotly.js,
// loaded on demand from jsDelivr.

import {
  loadData,
  TODAS,
  despesaDe,
  forcaDe,
  vacanciaDe,
  indicesNoPeriodo,
  recortar,
  variacao,
  variacoesPorAgencia,
  indexar,
  razao,
  somar,
} from "./data.js";
import { getTexts, LINKS } from "./texts.js";
import {
  CORES,
  plotConfig,
  fmtDinheiro,
  figuraBarrasAgrupadas,
  figuraBarrasEmpilhadas,
  figuraLinhas,
  figuraVariacao,
  figuraBarrasPorAgencia,
  figuraPaineis,
} from "./charts.js";

const PLOTLY_SRC =
  "https://cdn.jsdelivr.net/npm/plotly.js-cartesian-dist-min@3.7.0/plotly-cartesian.min.js";

const NARROW_BREAKPOINT = 640;
const PAINEIS = "paineis";

// ----------------------------------------------------------------------------
// Loaders
// ----------------------------------------------------------------------------

function ensureAppStyles() {
  const id = "orcamento-agencias-styles";
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = new URL("./styles.css", import.meta.url).href;
  document.head.appendChild(link);
}

/**
 * Loads Plotly once (shared with other dashboards of the site).
 * @returns {Promise<any>}
 */
function ensurePlotly() {
  if (window.Plotly) return Promise.resolve(window.Plotly);
  if (!window.__appsPlotlyPromise) {
    window.__appsPlotlyPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = PLOTLY_SRC;
      s.async = true;
      s.onload = () =>
        window.Plotly ? resolve(window.Plotly) : reject(new Error("Plotly indisponível"));
      s.onerror = () => {
        window.__appsPlotlyPromise = null;
        s.remove();
        reject(new Error(`Falha ao carregar ${PLOTLY_SRC}`));
      };
      document.head.appendChild(s);
    });
  }
  return window.__appsPlotlyPromise;
}

// ----------------------------------------------------------------------------
// Small helpers
// ----------------------------------------------------------------------------

function h(html) {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

function paragrafos(lista) {
  return lista.map((p) => `<p>${p}</p>`).join("");
}

/** Coalesces rapid calls into one per animation frame. */
function porQuadro(fn) {
  let pending = false;
  return () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      fn();
    });
  };
}

function formatadores(lang) {
  const loc = lang === "en" ? "en-US" : "pt-BR";
  const num = (v, d = 0) =>
    v.toLocaleString(loc, { minimumFractionDigits: d, maximumFractionDigits: d });
  const sinal = (v) => (v < 0 ? "−" : v > 0 ? "+" : "");
  return {
    num,
    pct: (v, d = 1) => `${num(v * 100, d)}%`,
    variacao: (v, d = 1) => `${sinal(v)}${num(Math.abs(v * 100), d)}%`,
  };
}

// ----------------------------------------------------------------------------
// Controls
// ----------------------------------------------------------------------------

/**
 * Dual-thumb year range slider built from two native range inputs.
 * @param {{min:number, max:number, labels:object, onChange:Function}} opts
 */
function criarIntervaloAnos({ min, max, labels, onChange }) {
  const el = h(`
    <div class="oa-control">
      <div class="oa-control-label">${labels.periodo}</div>
      <div class="oa-range">
        <div class="oa-range-readout"><span data-lo>${min}</span> – <span data-hi>${max}</span></div>
        <div class="oa-range-slider">
          <div class="oa-range-track"></div>
          <div class="oa-range-fill"></div>
          <input type="range" data-role="lo" min="${min}" max="${max}" step="1" value="${min}" aria-label="${labels.anoInicial}">
          <input type="range" data-role="hi" min="${min}" max="${max}" step="1" value="${max}" aria-label="${labels.anoFinal}">
        </div>
        <div class="oa-range-ends"><span>${min}</span><span>${max}</span></div>
      </div>
    </div>
  `);
  const inLo = el.querySelector('[data-role="lo"]');
  const inHi = el.querySelector('[data-role="hi"]');
  const fill = el.querySelector(".oa-range-fill");
  const outLo = el.querySelector("[data-lo]");
  const outHi = el.querySelector("[data-hi]");
  const slider = el.querySelector(".oa-range-slider");
  const span = max - min || 1;

  const atualizar = () => {
    const lo = +inLo.value;
    const hi = +inHi.value;
    fill.style.left = `${((lo - min) / span) * 100}%`;
    fill.style.right = `${100 - ((hi - min) / span) * 100}%`;
    outLo.textContent = lo;
    outHi.textContent = hi;
    inLo.setAttribute("aria-valuetext", String(lo));
    inHi.setAttribute("aria-valuetext", String(hi));
  };
  const emitir = porQuadro(() => onChange([+inLo.value, +inHi.value]));

  // A thumb pushes the other one when they cross, so overlapping thumbs never get stuck.
  inLo.addEventListener("input", () => {
    if (+inLo.value > +inHi.value) inHi.value = inLo.value;
    atualizar();
    emitir();
  });
  inHi.addEventListener("input", () => {
    if (+inHi.value < +inLo.value) inLo.value = inHi.value;
    atualizar();
    emitir();
  });
  // With a mouse, bring the thumb nearest to the cursor to the front before it is grabbed.
  slider.addEventListener("pointermove", (e) => {
    if (e.buttons) return;
    const rect = slider.getBoundingClientRect();
    const v = min + ((e.clientX - rect.left) / rect.width) * span;
    const lo = +inLo.value;
    const hi = +inHi.value;
    const loFrente = Math.abs(v - lo) < Math.abs(v - hi) || (lo === hi && v < lo);
    inLo.style.zIndex = loFrente ? "4" : "3";
    inHi.style.zIndex = loFrente ? "3" : "4";
  });

  atualizar();
  return { el, valor: () => [+inLo.value, +inHi.value] };
}

/**
 * Agency select with the full name of the selected agency below it.
 * @param {{T:object, agencias:string[], extras?:Array<{id:string, rotulo:string}>, onChange:Function}} opts
 */
function criarSelecaoAgencia({ T, agencias, extras = [], onChange }) {
  const id = `oa-sel-${Math.random().toString(36).slice(2, 8)}`;
  const opcoes = [
    { id: TODAS, rotulo: T.controles.todas },
    ...extras,
    ...agencias.map((ag) => ({ id: ag, rotulo: ag })),
  ];
  const el = h(`
    <div class="oa-control">
      <label class="oa-control-label" for="${id}">${T.controles.agencia}</label>
      <select id="${id}" class="oa-select">
        ${opcoes.map((o) => `<option value="${o.id}">${o.rotulo}</option>`).join("")}
      </select>
      <div class="oa-select-caption" aria-live="polite"></div>
    </div>
  `);
  const sel = el.querySelector("select");
  const cap = el.querySelector(".oa-select-caption");
  const legenda = () => {
    cap.textContent = T.agencias[sel.value] || "";
  };
  sel.addEventListener("change", () => {
    legenda();
    onChange();
  });
  legenda();
  return { el, valor: () => sel.value };
}

// ----------------------------------------------------------------------------
// Page shell
// ----------------------------------------------------------------------------

const ABAS = ["apresentacao", "orcamento", "forca", "relacao"];

function renderShell(mount, T, lang) {
  const I = T.apresentacao.indicadores;
  mount.innerHTML = `
    <section class="oa-fullbleed">
      <div class="oa-surface">
        <header class="oa-header">
          <div>
            <h1 class="oa-title">${T.titulo}</h1>
            <p class="oa-subtitle">${T.subtitulo}</p>
          </div>
          <a href="#/${lang}/apps" class="oa-link-btn">${T.voltar}</a>
        </header>

        <nav class="oa-tabs" role="tablist" aria-label="${T.titulo}">
          ${ABAS.map(
            (k, i) => `
            <button class="oa-tab${i === 0 ? " is-active" : ""}" type="button" role="tab"
              id="oa-tab-${k}" data-tab="${k}" aria-controls="oa-panel-${k}"
              aria-selected="${i === 0}">${T.abas[k]}</button>`
          ).join("")}
        </nav>

        <section class="oa-panel oa-panel-intro" id="oa-panel-apresentacao" data-panel="apresentacao" role="tabpanel" aria-labelledby="oa-tab-apresentacao">
          <article class="oa-intro">
            <div class="oa-kicker">${T.apresentacao.rotulo}</div>
            <h2>${T.apresentacao.titulo}</h2>
            <div class="oa-kpis">
              ${["despesa", "forca", "vagos", "pessoal"]
                .map(
                  (k) => `
                <div class="oa-kpi" data-kpi="${k}">
                  <div class="oa-kpi-label">${I[k].rotulo}</div>
                  <div class="oa-kpi-value">…</div>
                  <div class="oa-kpi-detail"></div>
                </div>`
                )
                .join("")}
            </div>
            ${paragrafos(T.apresentacao.paragrafos)}
            <hr>
            <p class="oa-footnote">${T.apresentacao.nota}</p>
          </article>
        </section>

        ${ABAS.slice(1)
          .map(
            (k) => `
          <section class="oa-panel" id="oa-panel-${k}" data-panel="${k}" role="tabpanel" aria-labelledby="oa-tab-${k}" hidden>
            <div class="oa-grid">
              <aside class="oa-sidebar" data-sidebar></aside>
              <div class="oa-main" data-main></div>
            </div>
          </section>`
          )
          .join("")}

        <footer class="oa-footer">
          <span>${T.rodape.autoria}</span>
          <a href="${LINKS.relatorio}" target="_blank" rel="noopener">${T.rodape.relatorio}</a>
          <a href="${LINKS.regnum}" target="_blank" rel="noopener">${T.rodape.regnum}</a>
          <span>${T.rodape.dashboard}</span>
        </footer>
      </div>
    </section>
  `;
  return mount.querySelector(".oa-surface");
}

/** Chart block: heading, Plotly container and optional note. */
function blocoGrafico(nota = "") {
  return h(`
    <figure class="oa-chart">
      <figcaption class="oa-chart-title"></figcaption>
      <div class="oa-plot" data-plot><div class="oa-loading">…</div></div>
      ${nota ? `<p class="oa-chart-note">${nota}</p>` : ""}
    </figure>
  `);
}

function textoPrincipal(bloco) {
  return h(`
    <div class="oa-text">
      <h2>${bloco.titulo}</h2>
      ${paragrafos(bloco.paragrafos)}
    </div>
  `);
}

// ----------------------------------------------------------------------------
// App
// ----------------------------------------------------------------------------

/**
 * App entry point for the central router.
 * @param {HTMLElement} mount
 * @param {{lang: "pt"|"en"}} ctx
 */
export async function mountApp(mount, { lang }) {
  ensureAppStyles();
  const T = getTexts(lang);
  const F = formatadores(lang);
  const surface = renderShell(mount, T, lang);
  const isNarrow = () => surface.clientWidth < NARROW_BREAKPOINT;
  const ctx = () => ({ lang, narrow: isNarrow(), T });

  const dataPromise = loadData();
  const ready = Promise.all([dataPromise, ensurePlotly()]);
  let data = null;
  let Plotly = null;
  let falhou = false;

  const panels = {};
  for (const k of ABAS.slice(1)) {
    const p = surface.querySelector(`[data-panel="${k}"]`);
    panels[k] = { root: p, sidebar: p.querySelector("[data-sidebar]"), main: p.querySelector("[data-main]") };
  }

  const desenhar = (bloco, titulo, fig, filename) => {
    bloco.querySelector(".oa-chart-title").textContent = titulo;
    const alvo = bloco.querySelector("[data-plot]");
    if (!Plotly || !data) return;
    if (alvo.querySelector(".oa-loading")) alvo.innerHTML = "";
    Plotly.react(alvo, fig.data, fig.layout, plotConfig(filename));
  };

  const nomeAgencia = (ag) => (ag === TODAS || ag === PAINEIS ? T.controles.todas : ag);

  // ---- Budget -------------------------------------------------------------------
  const orc = {};
  {
    const P = panels.orcamento;
    const O = T.orcamento;
    orc.anos = criarIntervaloAnos({ min: 2015, max: 2024, labels: T.controles, onChange: () => atualizarOrcamento() });
    orc.agencia = { valor: () => TODAS };
    P.sidebar.append(orc.anos.el);
    orc.gAutorizada = blocoGrafico();
    orc.gVariacao = blocoGrafico();
    orc.gComposicao = blocoGrafico();
    P.main.append(textoPrincipal(O), orc.gAutorizada, orc.gVariacao, orc.gComposicao, h(`<p class="oa-footnote">${O.nota}</p>`));
  }

  function atualizarOrcamento() {
    if (!data || panels.orcamento.root.hidden) return;
    const O = T.orcamento;
    const anos = data.meta.anos;
    const [a, b] = orc.anos.valor();
    const idx = indicesNoPeriodo(anos, [a, b]);
    const anosR = recortar(anos, idx);
    const todas = despesaDe(data, TODAS);

    desenhar(
      orc.gAutorizada,
      O.graficoAutorizada.titulo,
      figuraBarrasAgrupadas(
        anosR,
        [
          { nome: O.graficoAutorizada.autorizada, valores: recortar(data.despesa.autorizadaTotal, idx), cor: CORES.s1 },
          { nome: O.graficoAutorizada.executada, valores: recortar(todas.total, idx), cor: CORES.s2 },
        ],
        { yTitle: T.milhoes, hover: fmtDinheiro(ctx()), tickformat: ",.0f" },
        ctx()
      ),
      "despesa-autorizada-executada"
    );

    desenhar(
      orc.gVariacao,
      O.graficoVariacao.titulo(a, b),
      figuraVariacao(
        variacoesPorAgencia(data, (ag) => data.despesa.agencias[ag].total, a, b),
        variacao(todas.total, anos, a, b),
        { xTitle: O.graficoVariacao.eixo, rotuloTodas: O.graficoVariacao.todas, nomes: T.agencias },
        ctx()
      ),
      "variacao-despesa-agencias"
    );

    const ag = orc.agencia.valor();
    const d = despesaDe(data, ag);
    const C = O.graficoComposicao;
    desenhar(
      orc.gComposicao,
      C.titulo(nomeAgencia(ag)),
      figuraBarrasEmpilhadas(
        anosR,
        [
          { nome: C.pessoalAtivo, valores: recortar(d.pessoalAtivo, idx), cor: CORES.s1 },
          { nome: C.outrasObrigatorias, valores: recortar(d.outrasObrigatorias, idx), cor: CORES.s2 },
          { nome: C.discricionarias, valores: recortar(d.discricionarias, idx), cor: CORES.s3 },
        ],
        recortar(d.total, idx),
        {
          yTitle: T.milhoes,
          hover: fmtDinheiro(ctx()),
          tickformat: ",.0f",
          rotuloTotal: C.total,
          hoverTotal: `<b>${fmtDinheiro(ctx())}</b>`,
        },
        ctx()
      ),
      `composicao-despesa-${ag}`
    );
  }

  // ---- Workforce -------------------------------------------------------------------
  const fz = {};
  {
    const P = panels.forca;
    const W = T.forca;
    fz.anos = criarIntervaloAnos({ min: 2015, max: 2024, labels: T.controles, onChange: () => atualizarForca() });
    fz.agencia = { valor: () => TODAS };
    P.sidebar.append(fz.anos.el);
    fz.gComposicao = blocoGrafico();
    fz.gVariacao = blocoGrafico();
    fz.gVacancia = blocoGrafico();
    fz.gVacanciaAgencias = blocoGrafico();
    P.main.append(
      textoPrincipal(W),
      fz.gComposicao,
      fz.gVariacao,
      fz.gVacancia,
      fz.gVacanciaAgencias,
      h(`<p class="oa-footnote">${W.nota}</p>`)
    );
  }

  function atualizarForca() {
    if (!data || panels.forca.root.hidden) return;
    const W = T.forca;
    const anos = data.meta.anos;
    const [a, b] = fz.anos.valor();
    const idx = indicesNoPeriodo(anos, [a, b]);
    const anosR = recortar(anos, idx);
    const ag = fz.agencia.valor();
    const f = forcaDe(data, ag);
    const C = W.graficoComposicao;

    desenhar(
      fz.gComposicao,
      C.titulo(nomeAgencia(ag)),
      figuraBarrasEmpilhadas(
        anosR,
        [
          { nome: C.vinculada, valores: recortar(f.vinculada, idx), cor: CORES.s1 },
          { nome: C.naoVinculada, valores: recortar(f.naoVinculada, idx), cor: CORES.s2 },
          { nome: C.temporarios, valores: recortar(f.temporarios, idx), cor: CORES.s3 },
          { nome: C.semVinculo, valores: recortar(f.semVinculo, idx), cor: CORES.s4 },
        ],
        recortar(f.total, idx),
        {
          yTitle: C.eixo,
          hover: "%{y:,.0f}",
          tickformat: ",.0f",
          rotuloTotal: C.total,
          hoverTotal: "<b>%{y:,.0f}</b>",
        },
        ctx()
      ),
      `forca-trabalho-${ag}`
    );

    desenhar(
      fz.gVariacao,
      W.graficoVariacao.titulo(a, b),
      figuraVariacao(
        variacoesPorAgencia(data, (x) => data.forca[x].total, a, b),
        variacao(forcaDe(data, TODAS).total, anos, a, b),
        { xTitle: W.graficoVariacao.eixo, rotuloTodas: W.graficoVariacao.todas, nomes: T.agencias },
        ctx()
      ),
      "variacao-forca-agencias"
    );

    const series = [{ nome: T.controles.todas, valores: recortar(vacanciaDe(data, TODAS), idx), cor: CORES.s1 }];
    if (ag !== TODAS) series.push({ nome: ag, valores: recortar(vacanciaDe(data, ag), idx), cor: CORES.s2 });
    desenhar(
      fz.gVacancia,
      W.graficoVacancia.titulo,
      figuraLinhas(
        anosR,
        series,
        { yTitle: W.graficoVacancia.eixo, hover: "%{y:.1%}", tickformat: ".0%" },
        ctx()
      ),
      "cargos-vagos"
    );

    const ags = data.meta.agencias;
    const ia = anos.indexOf(a);
    const ib = anos.indexOf(b);
    const barras = [{ nome: String(a), valores: ags.map((x) => data.vacancia[x][ia]), cor: CORES.s2 }];
    if (b !== a) barras.push({ nome: String(b), valores: ags.map((x) => data.vacancia[x][ib]), cor: CORES.s1 });
    desenhar(
      fz.gVacanciaAgencias,
      W.graficoVacanciaAgencias.titulo(a, b),
      figuraBarrasPorAgencia(
        ags,
        barras,
        { yTitle: W.graficoVacancia.eixo, hover: "%{y:.1%}", tickformat: ".0%" },
        ctx()
      ),
      "cargos-vagos-agencias"
    );
  }

  // ---- Budget and staff ---------------------------------------------------------------
  const rel = {};
  {
    const P = panels.relacao;
    const R = T.relacao;
    rel.anos = criarIntervaloAnos({ min: 2015, max: 2024, labels: T.controles, onChange: () => atualizarRelacao() });
    P.sidebar.append(rel.anos.el);
    rel.gIndice = blocoGrafico();
    rel.gPeso = blocoGrafico();
    P.main.append(textoPrincipal(R), rel.gIndice, rel.gPeso, h(`<p class="oa-footnote">${R.nota}</p>`));
  }

  function atualizarRelacao() {
    if (!data || panels.relacao.root.hidden) return;
    const R = T.relacao;
    const anos = data.meta.anos;
    const [a, b] = rel.anos.valor();
    const idx = indicesNoPeriodo(anos, [a, b]);
    const anosR = recortar(anos, idx);
    const ag = rel.agencia.valor();
    const I = R.graficoIndice;

    if (ag === PAINEIS) {
      const paineis = data.meta.agencias.map((x) => ({
        ag: x,
        a: indexar(recortar(data.despesa.agencias[x].total, idx), anosR, a),
        b: indexar(recortar(data.forca[x].total, idx), anosR, a),
      }));
      desenhar(
        rel.gIndice,
        I.tituloPaineis(a),
        figuraPaineis(anosR, paineis, { nomeA: I.despesa, nomeB: I.forca }, ctx()),
        "despesa-forca-paineis"
      );
    } else {
      const d = despesaDe(data, ag);
      const f = forcaDe(data, ag);
      desenhar(
        rel.gIndice,
        I.titulo(nomeAgencia(ag), a),
        figuraLinhas(
          anosR,
          [
            { nome: I.despesa, valores: indexar(recortar(d.total, idx), anosR, a), cor: CORES.s1 },
            { nome: I.forca, valores: indexar(recortar(f.total, idx), anosR, a), cor: CORES.s2 },
          ],
          { yTitle: I.eixo(a), hover: "%{y:.1%}", tickformat: ".0%", referencia: 1 },
          ctx()
        ),
        `despesa-forca-${ag}`
      );
    }

    const agPeso = ag === PAINEIS ? TODAS : ag;
    const d = despesaDe(data, agPeso);
    const G = R.graficoPeso;
    desenhar(
      rel.gPeso,
      G.titulo(nomeAgencia(agPeso)),
      figuraLinhas(
        anosR,
        [
          {
            nome: G.obrigatorias,
            valores: recortar(razao(somar([d.pessoalAtivo, d.outrasObrigatorias]), d.total), idx),
            cor: CORES.s2,
          },
          { nome: G.pessoal, valores: recortar(razao(d.pessoalAtivo, d.total), idx), cor: CORES.s1 },
        ],
        { yTitle: G.eixo, hover: "%{y:.1%}", tickformat: ".0%", range: [0, 1] },
        ctx()
      ),
      `peso-pessoal-${agPeso}`
    );
  }

  const atualizar = {
    orcamento: atualizarOrcamento,
    forca: atualizarForca,
    relacao: atualizarRelacao,
  };

  // ---- Indicators on the overview (need data only) ------------------------------------
  function preencherIndicadores() {
    const I = T.apresentacao.indicadores;
    const anos = data.meta.anos;
    const i0 = anos.indexOf(2015);
    const i1 = anos.indexOf(2024);
    const desp = despesaDe(data, TODAS);
    const forca = forcaDe(data, TODAS).total;
    const vag = vacanciaDe(data, TODAS);
    const pes = razao(desp.pessoalAtivo, desp.total);
    const set = (k, valor, detalhe) => {
      const el = surface.querySelector(`[data-kpi="${k}"]`);
      el.querySelector(".oa-kpi-value").textContent = valor;
      el.querySelector(".oa-kpi-detail").textContent = detalhe;
    };
    set(
      "despesa",
      F.variacao(desp.total[i1] / desp.total[i0] - 1),
      I.despesa.detalhe(F.num(desp.total[i0] / 1000, 1), F.num(desp.total[i1] / 1000, 1))
    );
    set("forca", F.variacao(forca[i1] / forca[i0] - 1), I.forca.detalhe(F.num(forca[i0]), F.num(forca[i1])));
    set("vagos", F.pct(vag[i1]), I.vagos.detalhe(F.pct(vag[i0])));
    set("pessoal", F.pct(pes[i1]), I.pessoal.detalhe(F.pct(pes[i0])));
  }

  // ---- Agency selectors (need the agency list) ------------------------------------------
  function montarSeletores() {
    const ags = data.meta.agencias;
    orc.agencia = criarSelecaoAgencia({ T, agencias: ags, onChange: () => atualizarOrcamento() });
    orc.gComposicao.before(orc.agencia.el);
    orc.agencia.el.classList.add("oa-inline-control");

    fz.agencia = criarSelecaoAgencia({ T, agencias: ags, onChange: () => atualizarForca() });
    panels.forca.sidebar.append(fz.agencia.el);

    rel.agencia = criarSelecaoAgencia({
      T,
      agencias: ags,
      extras: [{ id: PAINEIS, rotulo: T.controles.paineis }],
      onChange: () => atualizarRelacao(),
    });
    panels.relacao.sidebar.append(rel.agencia.el);
  }
  rel.agencia = { valor: () => TODAS };

  // ---- Tabs -------------------------------------------------------------------------------
  const tabs = surface.querySelector(".oa-tabs");
  let abaAtual = "apresentacao";
  tabs.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-tab]");
    if (!btn || btn.dataset.tab === abaAtual) return;
    abaAtual = btn.dataset.tab;
    tabs.querySelectorAll("[data-tab]").forEach((x) => {
      const on = x === btn;
      x.classList.toggle("is-active", on);
      x.setAttribute("aria-selected", String(on));
    });
    surface.querySelectorAll("[data-panel]").forEach((p) => {
      p.hidden = p.dataset.panel !== abaAtual;
    });
    if (falhou) return;
    atualizar[abaAtual]?.();
    if (Plotly) {
      surface
        .querySelectorAll(`[data-panel="${abaAtual}"] [data-plot]`)
        .forEach((el) => el._fullLayout && Plotly.Plots.resize(el));
    }
  });

  // ---- Layout changes (small multiples and tick density depend on width) -------------------
  let narrowAntes = isNarrow();
  let timer = null;
  const aoRedimensionar = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!surface.isConnected) {
        window.removeEventListener("resize", aoRedimensionar);
        return;
      }
      const narrow = isNarrow();
      if (narrow === narrowAntes) return;
      narrowAntes = narrow;
      atualizar[abaAtual]?.();
    }, 150);
  };
  window.addEventListener("resize", aoRedimensionar);

  // ---- Wait for data and Plotly -------------------------------------------------------------
  surface.querySelectorAll(".oa-loading").forEach((el) => (el.textContent = T.carregando));
  try {
    const d = await dataPromise;
    if (!surface.isConnected) return;
    data = d;
    preencherIndicadores();
    montarSeletores();
    [, Plotly] = await ready;
    if (!surface.isConnected) return;
    atualizar[abaAtual]?.();
  } catch (err) {
    falhou = true;
    console.error(err);
    surface.querySelectorAll("[data-plot]").forEach((el) => {
      el.innerHTML = `<div class="oa-loading oa-error">${T.erroCarregar}</div>`;
    });
  }
}
