# Dashboard Budget and Workforce of Brazil's Regulatory Agencies — README

Dashboard for the study *Recursos em queda, obrigações em alta: a sustentabilidade da força de trabalho nas agências reguladoras federais* (Regulação em Números, FGV Rio Law, August 2025). It lives at:

- `#/pt/apps/orcamento-agencias`
- `#/en/apps/orcamento-agencias`

**Status:** version 1.0, bilingual (PT/EN), with a mobile-friendly layout. It appears in the Dashboards section (`"kind": "dashboard"` in `apps/apps.json`).

## Content

- **Overview**: summary of the study, methodology, team and four indicators (executed expenditure, workforce, vacant positions and the weight of active staff).
- **Budget**: authorized and executed expenditure (all agencies), change in executed expenditure by agency over the selected period, and composition of expenditure (active staff, other mandatory, discretionary) by agency.
- **Workforce**: composition by employment status, change by agency, share of vacant positions (total and selected agency) and vacant positions by agency in the first and last year of the period.
- **Budget and staff**: executed expenditure and workforce indexed to the first year of the period (total, one agency, or panels with all agencies) and the weight of mandatory expenditure and active staff in executed expenditure.

## Files

- `index.js` — entry point (`mountApp`), layout, controls and tabs.
- `data.js` — loads `data/orcamento.json` and computes aggregates (sums, changes, indices).
- `charts.js` — Plotly figures and palette (blues close to the report's, plus orange and violet; checked for color-vision deficiency and contrast).
- `texts.js` — Portuguese and English texts.
- `styles.css` — app styles (`oa-` prefix).
- `data/orcamento.json` — expenditure by agency and year (R$ millions, 2024 prices), total authorized expenditure, workforce by employment status and share of vacant positions.
- `build_data.py` — builds the JSON from the study's spreadsheets.

## Data

The source spreadsheets are in the project's `pessoal_e_orcamento` folder (`data_2025_08_11.xlsx` and `data_2025_08_18.xlsx`). The 11 August spreadsheet gives expenditure by group at a different price base from the one used in the report; the script checks that the difference is a constant factor and converts everything to 2024 reais, the report's base.

To regenerate:

```
python3 apps/orcamento-agencias/build_data.py <path>/pessoal_e_orcamento apps/orcamento-agencias/data/orcamento.json
```

Requires `pandas` and `openpyxl`. If the series gains new years, adjust `ANOS` in `build_data.py` and the year-control bounds in `index.js` (2015–2024).
