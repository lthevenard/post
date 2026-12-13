// ============================================================================
// Normas Receita — App entry
// ============================================================================
//
// JavaScript version of the Shiny dashboard "Produção Normativa da Receita
// Federal" (lthevenard/dashboard_prod_normativa_da_receita). Charts use
// Plotly.js, loaded on demand from jsDelivr, as the original used plotly.

import {
  loadData,
  TIPOS,
  TEMAS,
  contagemPorAno,
  mediaPalavrasPorAno,
  palavrasParaBoxplot,
  maiorTerceiroQuartil,
  conteudoPorAno,
  filtrarSerie,
} from "./data.js";
import { getTexts, LINKS } from "./texts.js";
import {
  CORES,
  CORES_INTERACAO,
  plotConfig,
  figuraNumeroAtos,
  figuraMediaPalavras,
  figuraBoxPalavras,
  figuraInteracoes,
  figuraConteudoTema,
  figuraConteudoComparacao,
} from "./charts.js";

const PLOTLY_SRC =
  "https://cdn.jsdelivr.net/npm/plotly.js-cartesian-dist-min@3.7.0/plotly-cartesian.min.js";

const NARROW_BREAKPOINT = 640;

// ----------------------------------------------------------------------------
// Loaders
// ----------------------------------------------------------------------------

function ensureAppStyles() {
  const id = "normas-receita-styles";
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = new URL("./styles.css", import.meta.url).href;
  document.head.appendChild(link);
}

/**
 * Loads Plotly once (shared promise).
 * @returns {Promise<any>}
 */
function ensurePlotly() {
  if (window.Plotly) return Promise.resolve(window.Plotly);
  if (!window.__normasReceitaPlotly) {
    window.__normasReceitaPlotly = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = PLOTLY_SRC;
      s.async = true;
      s.onload = () =>
        window.Plotly ? resolve(window.Plotly) : reject(new Error("Plotly indisponível"));
      s.onerror = () => {
        window.__normasReceitaPlotly = null;
        s.remove();
        reject(new Error(`Falha ao carregar ${PLOTLY_SRC}`));
      };
      document.head.appendChild(s);
    });
  }
  return window.__normasReceitaPlotly;
}

// ----------------------------------------------------------------------------
// Small DOM helpers
// ----------------------------------------------------------------------------

function h(html) {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

function paragrafos(lista) {
  return lista.map((p) => `<p>${p}</p>`).join("");
}

/**
 * Coalesces rapid calls into one per animation frame.
 * @param {Function} fn
 */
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

// ----------------------------------------------------------------------------
// Controls
// ----------------------------------------------------------------------------

/**
 * Dual-thumb year range slider built from two native range inputs.
 * @param {{min:number, max:number, labels:object, onChange:(r:[number,number])=>void}} opts
 */
function criarIntervaloAnos({ min, max, labels, onChange }) {
  const el = h(`
    <div class="nr-control">
      <div class="nr-control-label">${labels.periodo}</div>
      <div class="nr-range">
        <div class="nr-range-readout"><span data-lo>${min}</span> – <span data-hi>${max}</span></div>
        <div class="nr-range-slider">
          <div class="nr-range-track"></div>
          <div class="nr-range-fill"></div>
          <input type="range" data-role="lo" min="${min}" max="${max}" step="1" value="${min}" aria-label="${labels.anoInicial}">
          <input type="range" data-role="hi" min="${min}" max="${max}" step="1" value="${max}" aria-label="${labels.anoFinal}">
        </div>
        <div class="nr-range-ends"><span>${min}</span><span>${max}</span></div>
      </div>
    </div>
  `);
  const inLo = el.querySelector('[data-role="lo"]');
  const inHi = el.querySelector('[data-role="hi"]');
  const fill = el.querySelector(".nr-range-fill");
  const outLo = el.querySelector("[data-lo]");
  const outHi = el.querySelector("[data-hi]");
  const slider = el.querySelector(".nr-range-slider");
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
 * Group of checkboxes with color swatches. `estilo` draws the swatch like the
 * chart line ("solido", "grosso", "tracejado" or "pontilhado"); `marcados`
 * lists the ids checked at start (all of them when omitted).
 * @param {{titulo:string, itens:Array<{id:string, rotulo:string, cor:string, estilo?:string}>, marcados?:string[], onChange:Function}} opts
 */
function criarCaixas({ titulo, itens, marcados, onChange }) {
  const el = h(`
    <fieldset class="nr-control nr-checks">
      <legend class="nr-control-label">${titulo}</legend>
      ${itens
        .map(
          (it) => `
        <label class="nr-check">
          <input type="checkbox" value="${it.id}" ${!marcados || marcados.includes(it.id) ? "checked" : ""}>
          <span class="nr-swatch" data-estilo="${it.estilo || "solido"}" style="--sw:${it.cor}"></span>
          <span>${it.rotulo}</span>
        </label>`
        )
        .join("")}
    </fieldset>
  `);
  el.addEventListener("change", onChange);
  return {
    el,
    valor: () => [...el.querySelectorAll("input:checked")].map((i) => i.value),
  };
}

/**
 * Native select.
 * @param {{titulo:string, opcoes:Array<{id:string, rotulo:string}>, valor:string, onChange:Function}} opts
 */
function criarSelecao({ titulo, opcoes, valor, onChange }) {
  const id = `nr-sel-${Math.random().toString(36).slice(2, 8)}`;
  const el = h(`
    <div class="nr-control">
      <label class="nr-control-label" for="${id}">${titulo}</label>
      <select id="${id}" class="nr-select">
        ${opcoes
          .map(
            (o) => `<option value="${o.id}" ${o.id === valor ? "selected" : ""}>${o.rotulo}</option>`
          )
          .join("")}
      </select>
    </div>
  `);
  const sel = el.querySelector("select");
  sel.addEventListener("change", onChange);
  return { el, valor: () => sel.value };
}

// ----------------------------------------------------------------------------
// Page shell
// ----------------------------------------------------------------------------

function renderShell(mount, T, lang) {
  const A = T.abas;
  mount.innerHTML = `
    <section class="nr-fullbleed">
      <div class="nr-surface">
        <header class="nr-header">
          <div>
            <h1 class="nr-title">${T.titulo}</h1>
            <p class="nr-subtitle">${T.subtitulo}</p>
          </div>
          <a href="#/${lang}/apps" class="nr-link-btn">${T.voltar}</a>
        </header>

        <nav class="nr-tabs" role="tablist" aria-label="${T.titulo}">
          ${["apresentacao", "tamanho", "interacao", "conteudo"]
            .map(
              (k, i) => `
            <button class="nr-tab${i === 0 ? " is-active" : ""}" type="button" role="tab"
              id="nr-tab-${k}" data-tab="${k}" aria-controls="nr-panel-${k}"
              aria-selected="${i === 0}">${A[k]}</button>`
            )
            .join("")}
        </nav>

        <section class="nr-panel nr-panel-intro" id="nr-panel-apresentacao" data-panel="apresentacao" role="tabpanel" aria-labelledby="nr-tab-apresentacao">
          <article class="nr-intro">
            <div class="nr-kicker">${T.apresentacao.rotulo}</div>
            <h2>${T.apresentacao.titulo}</h2>
            ${paragrafos(T.apresentacao.paragrafos)}
            <hr>
            <p class="nr-footnote">${T.apresentacao.nota}</p>
          </article>
        </section>

        ${["tamanho", "interacao", "conteudo"]
          .map(
            (k) => `
          <section class="nr-panel" id="nr-panel-${k}" data-panel="${k}" role="tabpanel" aria-labelledby="nr-tab-${k}" hidden>
            <div class="nr-grid">
              <aside class="nr-sidebar" data-sidebar></aside>
              <div class="nr-main" data-main></div>
            </div>
          </section>`
          )
          .join("")}

        <footer class="nr-footer">
          <span>${T.rodape.autoria}</span>
          <a href="${LINKS.pesquisa}" target="_blank" rel="noopener">${T.rodape.pesquisa}</a>
          <a href="${LINKS.artigo}" target="_blank" rel="noopener">${T.rodape.artigo}</a>
          <a href="${LINKS.dashboardShiny}" target="_blank" rel="noopener">${T.rodape.shiny}</a>
        </footer>
      </div>
    </section>
  `;
  return mount.querySelector(".nr-surface");
}

/**
 * Chart block: heading, Plotly container and optional note.
 */
function blocoGrafico(titulo, nota = "") {
  return h(`
    <figure class="nr-chart">
      <figcaption class="nr-chart-title">${titulo}</figcaption>
      <div class="nr-plot" data-plot><div class="nr-loading">…</div></div>
      ${nota ? `<p class="nr-chart-note">${nota}</p>` : ""}
    </figure>
  `);
}

function textoPrincipal(bloco) {
  return h(`
    <div class="nr-text">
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
  const surface = renderShell(mount, T, lang);

  const isNarrow = () => surface.clientWidth < NARROW_BREAKPOINT;
  const ctx = () => ({ lang, narrow: isNarrow() });

  // Data and Plotly load in the background while the overview is shown.
  const ready = Promise.all([loadData(), ensurePlotly()]);
  let data = null;
  let Plotly = null;
  let falhou = false;

  const panels = {};
  for (const k of ["tamanho", "interacao", "conteudo"]) {
    const p = surface.querySelector(`[data-panel="${k}"]`);
    panels[k] = { root: p, sidebar: p.querySelector("[data-sidebar]"), main: p.querySelector("[data-main]") };
  }

  // Draws (or redraws) a figure into a chart block.
  const desenhar = (bloco, fig, filename) => {
    const alvo = bloco.querySelector("[data-plot]");
    if (!Plotly || !data) return;
    if (alvo.querySelector(".nr-loading")) alvo.innerHTML = "";
    Plotly.react(alvo, fig.data, fig.layout, plotConfig(filename));
  };

  // ---- Size of acts ---------------------------------------------------------
  const tam = { subaba: "numero" };
  {
    const P = panels.tamanho;
    const S = T.tamanho;
    tam.anos = criarIntervaloAnos({
      min: 1988,
      max: 2023,
      labels: T.controles,
      onChange: () => atualizarTamanho(),
    });
    // Number of acts: the total is always shown; all types start checked.
    tam.tipos = criarCaixas({
      titulo: T.controles.tipos,
      itens: TIPOS.map((t) => ({ id: t, rotulo: T.tipos[t], cor: CORES[t], estilo: "pontilhado" })),
      onChange: () => atualizarTamanho(),
    });
    // Average length: the universe is optional; it starts with ordinances only.
    tam.tiposMedia = criarCaixas({
      titulo: T.controles.tipos,
      itens: [
        { id: "universo", rotulo: S.graficoMedia.total, cor: CORES.universo, estilo: "grosso" },
        ...TIPOS.map((t) => ({ id: t, rotulo: T.tipos[t], cor: CORES[t], estilo: "tracejado" })),
      ],
      marcados: ["universo", "portarias"],
      onChange: () => atualizarTamanho(),
    });
    tam.tiposMedia.el.hidden = true;
    P.sidebar.append(tam.anos.el, tam.tipos.el, tam.tiposMedia.el);

    P.main.append(textoPrincipal(S));
    const sub = h(`
      <div class="nr-subtabs" role="tablist">
        <button type="button" class="nr-subtab is-active" data-sub="numero" aria-selected="true">${S.subabas.numero}</button>
        <button type="button" class="nr-subtab" data-sub="extensao" aria-selected="false">${S.subabas.extensao}</button>
      </div>
    `);
    tam.gNumero = blocoGrafico(S.graficoNumero.titulo);
    tam.gMedia = blocoGrafico(S.graficoMedia.titulo);
    tam.gBox = blocoGrafico(S.graficoBox.titulo, S.graficoBox.nota);
    tam.extensao = document.createElement("div");
    tam.extensao.hidden = true;
    tam.extensao.append(tam.gMedia, tam.gBox);
    P.main.append(sub, tam.gNumero, tam.extensao);

    sub.addEventListener("click", (e) => {
      const b = e.target.closest("[data-sub]");
      if (!b) return;
      tam.subaba = b.dataset.sub;
      sub.querySelectorAll("[data-sub]").forEach((x) => {
        const on = x === b;
        x.classList.toggle("is-active", on);
        x.setAttribute("aria-selected", String(on));
      });
      tam.gNumero.hidden = tam.subaba !== "numero";
      tam.extensao.hidden = tam.subaba !== "extensao";
      tam.tipos.el.hidden = tam.subaba !== "numero";
      tam.tiposMedia.el.hidden = tam.subaba !== "extensao";
      atualizarTamanho();
    });
  }

  function atualizarTamanho() {
    if (!data || panels.tamanho.root.hidden) return;
    const range = tam.anos.valor();
    const marcados = (tam.subaba === "numero" ? tam.tipos : tam.tiposMedia).valor();
    const sel = TIPOS.map((t, i) => [t, i]).filter(([t]) => marcados.includes(t));
    if (tam.subaba === "numero") {
      const series = {
        total: contagemPorAno(data.atos, range),
        tipos: sel.map(([t, i]) => ({ tipo: t, serie: contagemPorAno(data.atos, range, i) })),
      };
      desenhar(tam.gNumero, figuraNumeroAtos(series, T, ctx()), "numero-atos-receita");
    } else {
      const total = mediaPalavrasPorAno(data.atos, range);
      const series = {
        total: marcados.includes("universo") ? total : null,
        tipos: sel.map(([t, i]) => ({ tipo: t, serie: mediaPalavrasPorAno(data.atos, range, i) })),
      };
      desenhar(tam.gMedia, figuraMediaPalavras(series, T, ctx()), "extensao-media-atos-receita");
      desenhar(
        tam.gBox,
        figuraBoxPalavras(
          palavrasParaBoxplot(data.atos, range),
          total,
          maiorTerceiroQuartil(data.atos, range),
          T,
          ctx()
        ),
        "extensao-atos-receita"
      );
    }
  }

  // ---- Interactions -----------------------------------------------------------
  const inter = {};
  {
    const P = panels.interacao;
    const I = T.interacao;
    inter.anos = criarIntervaloAnos({
      min: 1995,
      max: 2023,
      labels: T.controles,
      onChange: () => atualizarInteracao(),
    });
    inter.parciais = criarCaixas({
      titulo: T.controles.scores,
      itens: ["passiva", "ativa"].map((k) => ({
        id: k,
        rotulo: I.series[k],
        cor: CORES_INTERACAO[k],
        estilo: "pontilhado",
      })),
      onChange: () => atualizarInteracao(),
    });
    P.sidebar.append(inter.anos.el, inter.parciais.el);
    inter.grafico = blocoGrafico(I.grafico.titulo);
    P.main.append(
      textoPrincipal(I),
      inter.grafico,
      h(`<p class="nr-footnote">${I.nota}</p>`)
    );
  }

  function atualizarInteracao() {
    if (!data || panels.interacao.root.hidden) return;
    const serie = filtrarSerie(data.interacoes, inter.anos.valor());
    desenhar(
      inter.grafico,
      figuraInteracoes(serie, inter.parciais.valor(), T, ctx()),
      "interacoes-atos-receita"
    );
  }

  // ---- Content ----------------------------------------------------------------
  const cont = {};
  {
    const P = panels.conteudo;
    const C = T.conteudo;
    cont.anos = criarIntervaloAnos({
      min: 1988,
      max: 2023,
      labels: T.controles,
      onChange: () => atualizarConteudo(),
    });
    cont.tema = criarSelecao({
      titulo: T.controles.tema,
      opcoes: ["dever", "pena", "prazo", "comparacao"].map((k) => ({ id: k, rotulo: C.opcoes[k] })),
      valor: "comparacao",
      onChange: () => atualizarConteudo(),
    });
    P.sidebar.append(cont.anos.el, cont.tema.el);
    cont.grafico = blocoGrafico(C.titulos.comparacao, T.notaTendencia);
    P.main.append(textoPrincipal(C), cont.grafico, h(`<p class="nr-footnote">${C.nota}</p>`));
  }

  function atualizarConteudo() {
    if (!data || panels.conteudo.root.hidden) return;
    const range = cont.anos.valor();
    const tema = cont.tema.valor();
    cont.grafico.querySelector(".nr-chart-title").textContent = T.conteudo.titulos[tema];
    let fig;
    if (tema === "comparacao") {
      const temas = Object.fromEntries(TEMAS.map((t) => [t, filtrarSerie(data.temas[t], range)]));
      fig = figuraConteudoComparacao(temas, T, ctx());
    } else {
      fig = figuraConteudoTema(conteudoPorAno(data.atos, range, tema), tema, T, ctx());
    }
    desenhar(cont.grafico, fig, `conteudo-${tema}-receita`);
  }

  const atualizar = {
    tamanho: atualizarTamanho,
    interacao: atualizarInteracao,
    conteudo: atualizarConteudo,
  };

  // ---- Tabs -------------------------------------------------------------------
  const tabs = surface.querySelector(".nr-tabs");
  let abaAtual = "apresentacao";
  tabs.addEventListener("click", (e) => {
    const b = e.target.closest("[data-tab]");
    if (!b || b.dataset.tab === abaAtual) return;
    abaAtual = b.dataset.tab;
    tabs.querySelectorAll("[data-tab]").forEach((x) => {
      const on = x === b;
      x.classList.toggle("is-active", on);
      x.setAttribute("aria-selected", String(on));
    });
    surface.querySelectorAll("[data-panel]").forEach((p) => {
      p.hidden = p.dataset.panel !== abaAtual;
    });
    if (falhou) return;
    atualizar[abaAtual]?.();
    // Charts drawn while their panel was hidden may have a stale width.
    if (Plotly) {
      surface
        .querySelectorAll(`[data-panel="${abaAtual}"] [data-plot]`)
        .forEach((el) => el._fullLayout && Plotly.Plots.resize(el));
    }
  });

  // ---- Layout changes (facets switch between row and column) -------------------
  let narrowAntes = isNarrow();
  const aoRedimensionar = () => {
    if (!mount.isConnected || !surface.isConnected) {
      window.removeEventListener("resize", aoRedimensionarDebounced);
      return;
    }
    const narrow = isNarrow();
    if (narrow === narrowAntes) return;
    narrowAntes = narrow;
    atualizar[abaAtual]?.();
  };
  let timer = null;
  const aoRedimensionarDebounced = () => {
    clearTimeout(timer);
    timer = setTimeout(aoRedimensionar, 150);
  };
  window.addEventListener("resize", aoRedimensionarDebounced);

  // ---- Wait for data and Plotly --------------------------------------------------
  surface.querySelectorAll(".nr-loading").forEach((el) => (el.textContent = T.carregando));
  try {
    [data, Plotly] = await ready;
    if (!surface.isConnected) return;
    atualizar[abaAtual]?.();
  } catch (err) {
    falhou = true;
    console.error(err);
    surface.querySelectorAll("[data-plot]").forEach((el) => {
      el.innerHTML = `<div class="nr-loading nr-error">${T.erroCarregar}</div>`;
    });
  }
}
