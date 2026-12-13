# App Produção Normativa da Receita Federal — README

Versão em JavaScript do dashboard Shiny que apresenta os resultados da pesquisa *A evolução da produção normativa da Receita Federal do Brasil: análise empírica e implicações regulatórias*. Fica em:

- `#/pt/apps/normas-receita`
- `#/en/apps/normas-receita`

**Status:** versão 1.0, bilíngue (PT/EN), com layout adaptado para mobile.

## Conteúdo

O app reproduz as abas do dashboard original ([lthevenard/dashboard_prod_normativa_da_receita](https://github.com/lthevenard/dashboard_prod_normativa_da_receita)):

- **Apresentação**: texto de apresentação da pesquisa.
- **Tamanho dos atos normativos**: número de atos por ano e extensão média (em palavras), com filtro de período e de tipos de ato; boxplot anual da extensão.
- **Interações entre os atos**: scores anuais (log10) de modificações ativas, passivas e total, de 1995 a 2023.
- **Conteúdo dos atos**: incidência de termos sobre deveres/obrigações, multas/penalidades e prazos, com tendência linear (MQO) e intervalo de confiança de 95%, como o `geom_smooth(method = "lm")` do original.

## Arquivos

- `index.js` — entrada (`mountApp`), layout, controles e abas.
- `data.js` — carregamento de `data/receita.json` e agregações (equivalentes aos pipelines dplyr do app Shiny).
- `stats.js` — regressão linear e intervalo de confiança (quantis da t de Student).
- `charts.js` — figuras do Plotly.
- `texts.js` — textos em português e inglês.
- `styles.css` — estilos do app.
- `data/receita.json` — dados por ato normativo (ano, tipo, palavras e contagens de trechos por tema), mais as tabelas de interações e de comparação de temas.
- `build_data.py` — gera `data/receita.json` a partir dos `.rds` do repositório Shiny (`data_input/`).

Os gráficos usam o Plotly.js (pacote `plotly.js-cartesian-dist-min`), carregado do jsDelivr só quando o app é aberto.

## Atualizar os dados

1. Atualize os `.rds` no repositório Shiny.
2. Rode `python3 apps/normas-receita/build_data.py <caminho>/data_input apps/normas-receita/data/receita.json` (requer `pandas` e `pyreadr`).
3. Se o período mudar, ajuste `ANO_MIN`/`ANO_MAX` em `build_data.py` e os limites dos controles de ano em `index.js`.
