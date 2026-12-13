# Dashboard Budget and Workforce of Brazil's Regulatory Agencies — README

Dashboard for the study *Recursos em queda, obrigações em alta: a sustentabilidade da força de trabalho nas agências reguladoras federais* (Regulação em Números, FGV Rio Law, August 2025). It lives at:

- `#/pt/apps/orcamento-agencias`
- `#/en/apps/orcamento-agencias`

**Status:** version 1.0, bilingual (PT/EN), with a mobile-friendly layout. It appears in the Dashboards section (`"kind": "dashboard"` in `apps/apps.json`).

## Content

- **Overview**: opening sentence with notes (report and team), research context, key findings box and methodology.
- **Budget trends**: authorized and executed expenditure (all agencies or one agency) and change in executed expenditure by agency over the selected period.
- **Expenditure composition**: active staff, other mandatory and discretionary expenditure, with each group's share in the labels and in the tooltip.
- **Workforce**: composition by employment status, change by agency, share of vacant positions (total and selected agency) and vacant positions by agency in the first and last year of the period.
- **Budget and staff**: executed expenditure and workforce indexed to the first year of the period (total, one agency, or panels with all agencies) and the weight of mandatory expenditure and active staff in executed expenditure.

Chart titles follow the pattern "Title: agency scope (period)".

## Files

- `index.js` — entry point (`mountApp`), layout, controls and tabs.
- `data.js` — loads `data/orcamento.json` and computes aggregates (sums, changes, indices).
- `charts.js` — Plotly figures and palette (blues close to the report's, plus orange and violet; checked for color-vision deficiency and contrast).
- `texts.js` — Portuguese and English texts.
- `styles.css` — app styles (`oa-` prefix).
- `data/orcamento.json` — expenditure by agency and year (R$ millions, 2024 prices), total authorized expenditure, workforce by employment status and share of vacant positions.
- `build_data.py` — builds the JSON from the study's spreadsheets.

## Data

The source spreadsheets are in the project's `pessoal_e_orcamento` folder (`data_2025_08_11.xlsx`, `data_2025_08_18.xlsx` and `despesas_full.xlsx`). Authorized expenditure by agency comes from the Siga Brasil microdata in `despesas_full.xlsx`, with the same exclusions as the study; the script checks that the sum across agencies matches the report's total authorized expenditure. The 11 August spreadsheet gives expenditure by group at a different price base from the one used in the report; the script checks that the difference is a constant factor and converts everything to 2024 reais, the report's base.

To regenerate:

```
python3 apps/orcamento-agencias/build_data.py <path>/pessoal_e_orcamento apps/orcamento-agencias/data/orcamento.json
```

Requires `pandas` and `openpyxl`. If the series gains new years, adjust `ANOS` in `build_data.py` and the year-control bounds in `index.js` (2015–2024).
