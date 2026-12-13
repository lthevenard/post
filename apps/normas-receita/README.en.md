# App Normative Production of the Federal Revenue of Brazil — README

JavaScript version of the Shiny dashboard presenting the results of the study *The Evolution of Normative Production of the Federal Revenue of Brazil: Empirical Analysis and Regulatory Implications*. It lives at:

- `#/pt/apps/normas-receita`
- `#/en/apps/normas-receita`

**Status:** version 1.0, bilingual (PT/EN), with a mobile-friendly layout.

## Content

The app reproduces the tabs of the original dashboard ([lthevenard/dashboard_prod_normativa_da_receita](https://github.com/lthevenard/dashboard_prod_normativa_da_receita)):

- **Overview**: introduction to the research.
- **Size of normative acts**: number of acts per year and average length (in words), with period and act-type filters; annual box plot of length.
- **Interactions between acts**: annual scores (log10) of active, passive and total modifications, 1995–2023.
- **Content of acts**: incidence of terms on duties/obligations, fines/penalties and deadlines, with a linear trend (OLS) and 95% confidence interval, as in the original `geom_smooth(method = "lm")`.

## Files

- `index.js` — entry point (`mountApp`), layout, controls and tabs.
- `data.js` — loads `data/receita.json` and computes the aggregations (equivalent to the dplyr pipelines of the Shiny app).
- `stats.js` — linear regression and confidence interval (Student's t quantiles).
- `charts.js` — Plotly figures.
- `texts.js` — Portuguese and English texts.
- `styles.css` — app styles.
- `data/receita.json` — per-act data (year, type, word count and passage counts per topic), plus the interaction and topic-comparison tables.
- `build_data.py` — builds `data/receita.json` from the `.rds` files in the Shiny repository (`data_input/`).

Charts use Plotly.js (`plotly.js-cartesian-dist-min` package), loaded from jsDelivr only when the app is opened.

## Updating the data

1. Update the `.rds` files in the Shiny repository.
2. Run `python3 apps/normas-receita/build_data.py <path>/data_input apps/normas-receita/data/receita.json` (requires `pandas` and `pyreadr`).
3. If the period changes, adjust `ANO_MIN`/`ANO_MAX` in `build_data.py` and the year-control bounds in `index.js`.
