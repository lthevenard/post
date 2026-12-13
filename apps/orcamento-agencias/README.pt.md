# Dashboard Orçamento e Força de Trabalho das Agências Reguladoras — README

Dashboard da pesquisa *Recursos em queda, obrigações em alta: a sustentabilidade da força de trabalho nas agências reguladoras federais* (Regulação em Números, FGV Direito Rio, agosto de 2025). Fica em:

- `#/pt/apps/orcamento-agencias`
- `#/en/apps/orcamento-agencias`

**Status:** versão 1.0, bilíngue (PT/EN), com layout adaptado para mobile. Aparece na seção Dashboards (`"kind": "dashboard"` em `apps/apps.json`).

## Conteúdo

- **Apresentação**: resumo da pesquisa, metodologia, equipe e quatro indicadores (despesa executada, força de trabalho, cargos vagos e peso do pessoal ativo).
- **Orçamento**: despesa autorizada e executada (todas as agências), variação da despesa executada por agência no intervalo escolhido e composição da despesa (pessoal ativo, outras obrigatórias, discricionárias) por agência.
- **Força de trabalho**: composição por situação funcional, variação por agência, percentual de cargos vagos (total e agência escolhida) e cargos vagos por agência no primeiro e no último ano do intervalo.
- **Orçamento e pessoal**: despesa executada e força de trabalho indexadas ao primeiro ano do intervalo (total, uma agência ou painéis com todas) e peso das despesas obrigatórias e do pessoal ativo na despesa executada.

## Arquivos

- `index.js` — entrada (`mountApp`), layout, controles e abas.
- `data.js` — carregamento de `data/orcamento.json` e funções de agregação (somas, variações, índices).
- `charts.js` — figuras do Plotly e paleta (azuis próximos aos do relatório, mais laranja e violeta; validada para daltonismo e contraste).
- `texts.js` — textos em português e inglês.
- `styles.css` — estilos do app (prefixo `oa-`).
- `data/orcamento.json` — despesas por agência e ano (R$ milhões de 2024), despesa autorizada total, força de trabalho por situação funcional e percentual de cargos vagos.
- `build_data.py` — gera o JSON a partir das planilhas da pesquisa.

## Dados

As planilhas de origem estão na pasta `pessoal_e_orcamento` do projeto (`data_2025_08_11.xlsx` e `data_2025_08_18.xlsx`). A planilha de 11/08 traz as despesas por grupo numa base de preços diferente da usada no relatório; o script confere que a diferença é um fator constante e converte tudo para reais de 2024, a base do relatório.

Para regenerar:

```
python3 apps/orcamento-agencias/build_data.py <caminho>/pessoal_e_orcamento apps/orcamento-agencias/data/orcamento.json
```

Requer `pandas` e `openpyxl`. Se a série ganhar novos anos, ajuste `ANOS` em `build_data.py` e os limites dos controles de ano em `index.js` (2015–2024).
