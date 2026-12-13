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
import { getTexts, LINKS, SIGLAS } from "./texts.js";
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
 * @param {{T:object, extras?:Array<{id:string, rotulo:string}>, onChange:Function}} opts
 */
function criarSelecaoAgencia({ T, extras = [], onChange }) {
  const id = `oa-sel-${Math.random().toString(36).slice(2, 8)}`;
  const opcoes = [
    { id: TODAS, rotulo: T.controles.todas },
    ...extras,
    ...Object.keys(SIGLAS).map((ag) => ({ id: ag, rotulo: SIGLAS[ag] })),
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

const ABAS = ["apresentacao", "evolucao", "composicao", "forca", "relacao"];

function renderShell(mount, T, lang) {
  const A = T.apresentacao;
  const equipe = T.equipe
    .map(
      (e) => `
      <div class="oa-equipe-item">
        <dt>${e.funcao}</dt>
        ${e.nomes.map((n) => `<dd>${n}</dd>`).join("")}
      </div>`
    )
    .join("");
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
            <div class="oa-kicker">${A.rotulo}</div>
            <h2>${A.titulo}</h2>
            <p>${A.abertura}</p>
            ${paragrafos(A.paragrafos)}
            <section class="oa-achados" aria-labelledby="oa-achados-titulo">
              <h3 id="oa-achados-titulo">${A.achados.titulo}</h3>
              <ul data-achados><li>${T.carregando}</li></ul>
            </section>
            <p>${A.metodologia}</p>
            <hr>
            <section class="oa-notas" aria-label="${A.notas.titulo}">
              <ol>
                <li id="oa-nota-1">${A.notas.relatorio} <a href="#" class="oa-voltar-nota" data-ref="1" aria-label="↩">↩</a></li>
                <li id="oa-nota-2">
                  ${A.notas.equipe} <a href="#" class="oa-voltar-nota" data-ref="2" aria-label="↩">↩</a>
                  <dl class="oa-equipe">${equipe}</dl>
                </li>
              </ol>
            </section>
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

  // Chart titles follow one pattern: "Title: agency scope (period)".
  const titulo = (base, escopo, periodo) => `${base}: ${escopo} (${periodo})`;
  const escopoAgencia = (ag) => (ag === TODAS ? T.escopo.todas : SIGLAS[ag]);

  const panels = {};
  for (const k of ABAS.slice(1)) {
    const p = surface.querySelector(`[data-panel="${k}"]`);
    panels[k] = { root: p, sidebar: p.querySelector("[data-sidebar]"), main: p.querySelector("[data-main]") };
  }

  const desenhar = (bloco, tituloGrafico, fig, filename) => {
    bloco.querySelector(".oa-chart-title").textContent = tituloGrafico;
    const alvo = bloco.querySelector("[data-plot]");
    if (!Plotly || !data) return;
    if (alvo.querySelector(".oa-loading")) alvo.innerHTML = "";
    Plotly.react(alvo, fig.data, fig.layout, plotConfig(filename));
  };

  /** Standard sidebar: period and agency. */
  const controlesPadrao = (painel, atualizarFn, extras = []) => {
    const anos = criarIntervaloAnos({ min: 2015, max: 2024, labels: T.controles, onChange: () => atualizarFn() });
    const agencia = criarSelecaoAgencia({ T, extras, onChange: () => atualizarFn() });
    painel.sidebar.append(anos.el, agencia.el);
    return { anos, agencia };
  };

  /** Years in the selected period and their positions in the data. */
  const periodoSelecionado = (controle) => {
    const anos = data.meta.anos;
    const [a, b] = controle.valor();
    const idx = indicesNoPeriodo(anos, [a, b]);
    return { anos, a, b, idx, anosR: recortar(anos, idx), periodo: T.periodo(a, b) };
  };

  // ---- Budget trends ------------------------------------------------------------------
  const evo = {};
  {
    const P = panels.evolucao;
    Object.assign(evo, controlesPadrao(P, () => atualizarEvolucao()));
    evo.gAutorizada = blocoGrafico();
    evo.gVariacao = blocoGrafico();
    P.main.append(textoPrincipal(T.evolucao), evo.gAutorizada, evo.gVariacao, h(`<p class="oa-footnote">${T.evolucao.nota}</p>`));
  }

  function atualizarEvolucao() {
    if (!data || panels.evolucao.root.hidden) return;
    const E = T.evolucao;
    const { anos, a, b, idx, anosR, periodo } = periodoSelecionado(evo.anos);
    const ag = evo.agencia.valor();
    const d = despesaDe(data, ag);

    desenhar(
      evo.gAutorizada,
      titulo(E.graficoAutorizada.titulo, escopoAgencia(ag), periodo),
      figuraBarrasAgrupadas(
        anosR,
        [
          { nome: E.graficoAutorizada.autorizada, valores: recortar(d.autorizada, idx), cor: CORES.s1 },
          { nome: E.graficoAutorizada.executada, valores: recortar(d.total, idx), cor: CORES.s2 },
        ],
        { yTitle: T.milhoes, hover: fmtDinheiro(ctx()), tickformat: ",.0f" },
        ctx()
      ),
      `despesa-autorizada-executada-${ag}`
    );

    desenhar(
      evo.gVariacao,
      titulo(E.graficoVariacao.titulo, T.escopo.comparacao, periodo),
      figuraVariacao(
        variacoesPorAgencia(data, (x) => data.despesa.agencias[x].total, a, b),
        variacao(despesaDe(data, TODAS).total, anos, a, b),
        { xTitle: E.graficoVariacao.eixo, rotuloTodas: E.graficoVariacao.todas, nomes: T.agencias, siglas: SIGLAS },
        ctx()
      ),
      "variacao-despesa-agencias"
    );
  }

  // ---- Expenditure composition --------------------------------------------------------
  const comp = {};
  {
    const P = panels.composicao;
    Object.assign(comp, controlesPadrao(P, () => atualizarComposicao()));
    comp.grafico = blocoGrafico();
    P.main.append(textoPrincipal(T.composicao), comp.grafico, h(`<p class="oa-footnote">${T.composicao.nota}</p>`));
  }

  function atualizarComposicao() {
    if (!data || panels.composicao.root.hidden) return;
    const C = T.composicao.grafico;
    const { idx, anosR, periodo } = periodoSelecionado(comp.anos);
    const ag = comp.agencia.valor();
    const d = despesaDe(data, ag);
    desenhar(
      comp.grafico,
      titulo(C.titulo, escopoAgencia(ag), periodo),
      figuraBarrasEmpilhadas(
        anosR,
        [
          { nome: C.pessoalAtivo, valores: recortar(d.pessoalAtivo, idx), cor: CORES.s1 },
          { nome: C.outrasObrigatorias, valores: recortar(d.outrasObrigatorias, idx), cor: CORES.s2, corTexto: CORES.texto },
          { nome: C.discricionarias, valores: recortar(d.discricionarias, idx), cor: CORES.s3 },
        ],
        recortar(d.total, idx),
        {
          yTitle: T.milhoes,
          hover: fmtDinheiro(ctx()),
          tickformat: ",.0f",
          rotuloTotal: C.total,
          hoverTotal: `<b>${fmtDinheiro(ctx())}</b>`,
          percentuais: true,
        },
        ctx()
      ),
      `composicao-despesa-${ag}`
    );
  }

  // ---- Workforce ------------------------------------------------------------------------
  const fz = {};
  {
    const P = panels.forca;
    Object.assign(fz, controlesPadrao(P, () => atualizarForca()));
    fz.gComposicao = blocoGrafico();
    fz.gVariacao = blocoGrafico();
    fz.gVacancia = blocoGrafico();
    fz.gVacanciaAgencias = blocoGrafico();
    P.main.append(
      textoPrincipal(T.forca),
      fz.gComposicao,
      fz.gVariacao,
      fz.gVacancia,
      fz.gVacanciaAgencias,
      h(`<p class="oa-footnote">${T.forca.nota}</p>`)
    );
  }

  function atualizarForca() {
    if (!data || panels.forca.root.hidden) return;
    const W = T.forca;
    const { anos, a, b, idx, anosR, periodo } = periodoSelecionado(fz.anos);
    const ag = fz.agencia.valor();
    const f = forcaDe(data, ag);
    const C = W.graficoComposicao;

    desenhar(
      fz.gComposicao,
      titulo(C.titulo, escopoAgencia(ag), periodo),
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
      titulo(W.graficoVariacao.titulo, T.escopo.comparacao, periodo),
      figuraVariacao(
        variacoesPorAgencia(data, (x) => data.forca[x].total, a, b),
        variacao(forcaDe(data, TODAS).total, anos, a, b),
        { xTitle: W.graficoVariacao.eixo, rotuloTodas: W.graficoVariacao.todas, nomes: T.agencias, siglas: SIGLAS },
        ctx()
      ),
      "variacao-forca-agencias"
    );

    const series = [{ nome: T.controles.todas, valores: recortar(vacanciaDe(data, TODAS), idx), cor: CORES.s1 }];
    if (ag !== TODAS) series.push({ nome: SIGLAS[ag], valores: recortar(vacanciaDe(data, ag), idx), cor: CORES.s2 });
    desenhar(
      fz.gVacancia,
      titulo(W.graficoVacancia.titulo, ag === TODAS ? T.escopo.todas : T.escopo.agenciaETodas(SIGLAS[ag]), periodo),
      figuraLinhas(anosR, series, { yTitle: W.graficoVacancia.eixo, hover: "%{y:.1%}", tickformat: ".0%" }, ctx()),
      "cargos-vagos"
    );

    const ags = data.meta.agencias;
    const ia = anos.indexOf(a);
    const ib = anos.indexOf(b);
    const barras = [{ nome: String(a), valores: ags.map((x) => data.vacancia[x][ia]), cor: CORES.s2 }];
    if (b !== a) barras.push({ nome: String(b), valores: ags.map((x) => data.vacancia[x][ib]), cor: CORES.s1 });
    desenhar(
      fz.gVacanciaAgencias,
      titulo(W.graficoVacancia.titulo, T.escopo.comparacao, T.doisAnos(a, b)),
      figuraBarrasPorAgencia(
        ags.map((x) => SIGLAS[x]),
        barras,
        { yTitle: W.graficoVacancia.eixo, hover: "%{y:.1%}", tickformat: ".0%" },
        ctx()
      ),
      "cargos-vagos-agencias"
    );
  }

  // ---- Budget and staff ---------------------------------------------------------------------
  const rel = {};
  {
    const P = panels.relacao;
    Object.assign(rel, controlesPadrao(P, () => atualizarRelacao(), [{ id: PAINEIS, rotulo: T.controles.paineis }]));
    rel.gIndice = blocoGrafico();
    rel.gPeso = blocoGrafico();
    P.main.append(textoPrincipal(T.relacao), rel.gIndice, rel.gPeso, h(`<p class="oa-footnote">${T.relacao.nota}</p>`));
  }

  function atualizarRelacao() {
    if (!data || panels.relacao.root.hidden) return;
    const R = T.relacao;
    const { a, idx, anosR, periodo } = periodoSelecionado(rel.anos);
    const ag = rel.agencia.valor();
    const I = R.graficoIndice;

    if (ag === PAINEIS) {
      const paineis = data.meta.agencias.map((x) => ({
        ag: SIGLAS[x],
        a: indexar(recortar(data.despesa.agencias[x].total, idx), anosR, a),
        b: indexar(recortar(data.forca[x].total, idx), anosR, a),
      }));
      desenhar(
        rel.gIndice,
        titulo(I.titulo, T.escopo.comparacao, periodo),
        figuraPaineis(anosR, paineis, { nomeA: I.despesa, nomeB: I.forca }, ctx()),
        "despesa-forca-paineis"
      );
    } else {
      const d = despesaDe(data, ag);
      const f = forcaDe(data, ag);
      desenhar(
        rel.gIndice,
        titulo(I.titulo, escopoAgencia(ag), periodo),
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
      titulo(G.titulo, escopoAgencia(agPeso), periodo),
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
    evolucao: atualizarEvolucao,
    composicao: atualizarComposicao,
    forca: atualizarForca,
    relacao: atualizarRelacao,
  };

  // ---- Key findings on the overview (need data only) ------------------------------------------
  function preencherAchados() {
    const anos = data.meta.anos;
    const i0 = anos.indexOf(2015);
    const i1 = anos.indexOf(2024);
    const desp = despesaDe(data, TODAS);
    const forca = forcaDe(data, TODAS).total;
    const vag = vacanciaDe(data, TODAS);
    const pes = razao(desp.pessoalAtivo, desp.total);
    const obr = razao(somar([desp.pessoalAtivo, desp.outrasObrigatorias]), desp.total);
    const f = {
      despesa2015: F.num(desp.total[i0] / 1000, 1),
      despesa2024: F.num(desp.total[i1] / 1000, 1),
      forca2015: F.num(forca[i0]),
      forca2024: F.num(forca[i1]),
      vagos2015: F.pct(vag[i0]),
      pessoal2015: F.pct(pes[i0]),
    };
    const numeros = [
      F.variacao(desp.total[i1] / desp.total[i0] - 1),
      F.variacao(forca[i1] / forca[i0] - 1),
      F.pct(vag[i1]),
      F.pct(pes[i1]),
      F.pct(obr[i1]),
    ];
    surface.querySelector("[data-achados]").innerHTML = T.apresentacao.achados.itens
      .map((texto, i) => `<li><strong class="oa-num">${numeros[i]}</strong> ${texto(f)}</li>`)
      .join("");
  }

  // ---- Footnotes (hash routing: scroll instead of following the link) ---------------------------
  surface.addEventListener("click", (e) => {
    const ref = e.target.closest("[data-nota]");
    const volta = e.target.closest("[data-ref]");
    if (!ref && !volta) return;
    e.preventDefault();
    const alvo = ref
      ? surface.querySelector(`#oa-nota-${ref.dataset.nota}`)
      : surface.querySelector(`[data-nota="${volta.dataset.ref}"]`);
    alvo?.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  // ---- Tabs ---------------------------------------------------------------------------------------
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

  // ---- Layout changes (small multiples, labels and tick density depend on width) ------------------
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

  // ---- Wait for data and Plotly ------------------------------------------------------------------
  surface.querySelectorAll(".oa-loading").forEach((el) => (el.textContent = T.carregando));
  try {
    const d = await dataPromise;
    if (!surface.isConnected) return;
    data = d;
    preencherAchados();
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
