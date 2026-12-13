// ============================================================================
// Orçamento das agências — Texts (PT / EN)
// ============================================================================
//
// Portuguese texts summarize the report "Recursos em queda, obrigações em alta:
// a sustentabilidade da força de trabalho nas agências reguladoras" (Regulação
// em Números, FGV Direito Rio, August 2025).

export const LINKS = {
  relatorio:
    "https://regulacaoemnumeros-direitorio.fgv.br/sites/default/files/relatorios/relatorio_orcamento.pdf",
  pagina:
    "https://regulacaoemnumeros-direitorio.fgv.br/post/recursos-em-queda-obrigacoes-em-alta-sustentabilidade-da-forca-de-trabalho-nas-agencias",
  regnum: "https://regulacaoemnumeros-direitorio.fgv.br/",
};

const a = (href, text) => `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;

const PT = {
  titulo: "Orçamento e Força de Trabalho das Agências Reguladoras",
  subtitulo:
    "Despesas e quadro de pessoal das 11 agências reguladoras federais, de 2015 a 2024.",
  voltar: "Voltar para Apps",
  carregando: "Carregando dados e gráficos…",
  erroCarregar:
    "Não foi possível carregar os dados ou a biblioteca de gráficos. Verifique a conexão e recarregue a página.",

  abas: {
    apresentacao: "Apresentação",
    orcamento: "Orçamento",
    forca: "Força de trabalho",
    relacao: "Orçamento e pessoal",
  },

  controles: {
    periodo: "Intervalo de tempo",
    anoInicial: "Ano inicial",
    anoFinal: "Ano final",
    agencia: "Agência",
    todas: "Todas as agências",
    paineis: "Todas, em painéis",
  },

  agencias: {
    ANA: "Agência Nacional de Águas e Saneamento Básico",
    ANAC: "Agência Nacional de Aviação Civil",
    ANATEL: "Agência Nacional de Telecomunicações",
    ANCINE: "Agência Nacional do Cinema",
    ANEEL: "Agência Nacional de Energia Elétrica",
    ANM: "Agência Nacional de Mineração",
    ANP: "Agência Nacional do Petróleo, Gás Natural e Biocombustíveis",
    ANS: "Agência Nacional de Saúde Suplementar",
    ANTAQ: "Agência Nacional de Transportes Aquaviários",
    ANTT: "Agência Nacional de Transportes Terrestres",
    ANVISA: "Agência Nacional de Vigilância Sanitária",
  },

  eixoAno: "Ano",
  milhoes: "R$ milhões de 2024",
  mi: "mi",
  pessoas: "pessoas",

  apresentacao: {
    rotulo: "Apresentação da pesquisa",
    titulo:
      "Recursos em queda, obrigações em alta: a sustentabilidade da força de trabalho nas agências reguladoras federais",
    indicadores: {
      despesa: { rotulo: "Despesa executada", detalhe: (a, b) => `R$ ${a} bi em 2015 → R$ ${b} bi em 2024` },
      forca: { rotulo: "Força de trabalho", detalhe: (a, b) => `${a} → ${b} pessoas, de 2015 a 2024` },
      vagos: { rotulo: "Cargos vagos em 2024", detalhe: (a) => `dos cargos previstos em lei (${a} em 2015)` },
      pessoal: { rotulo: "Pessoal ativo em 2024", detalhe: (a) => `da despesa executada (${a} em 2015)` },
    },
    paragrafos: [
      "Entre 2015 e 2024, as agências reguladoras federais perderam recursos e servidores ao mesmo tempo em que suas atribuições cresceram. Além de novas competências finalísticas, todas passaram a ter de cumprir obrigações como a agenda regulatória, a análise de impacto regulatório e diversos mecanismos de participação social, sem que houvesse recursos adicionais para isso.",
      "Esta pesquisa do projeto Regulação em Números, da FGV Direito Rio, examina como a força de trabalho das 11 agências evoluiu nesse período e como essa evolução se relaciona com a situação orçamentária de cada uma. Como salários e encargos são pouco flexíveis, a queda das despesas aumenta o peso do pessoal no orçamento, o que pressiona contra a reposição de servidores e reduz a margem de gestão das agências.",
      "Os dados de força de trabalho foram coletados nos Relatórios Anuais de Gestão das agências e padronizados por meio de dicionários de equivalência entre os termos usados por cada uma; não foram contados estagiários nem terceirizados. Os dados orçamentários vêm da execução da Lei Orçamentária Anual, obtidos na plataforma Siga Brasil, do Senado Federal. A despesa executada corresponde à despesa empenhada, e todos os valores estão em reais de 2024, corrigidos pelo IPCA.",
    ],
    nota: `<strong>Equipe:</strong> coordenação geral de Sérgio Guerra, coordenação executiva de Péricles Gonçalves e coordenação científica de Natasha Salinas; pesquisadores Caio Assumpção, Lucas Thevenard e Jeane Santos Ribeiro. O relatório completo (agosto de 2025) está disponível no ${a(LINKS.relatorio, "site do Regulação em Números")}.`,
  },

  orcamento: {
    titulo: "Orçamento em queda",
    paragrafos: [
      "Entre 2015 e 2024, a despesa autorizada na lei orçamentária para as agências reguladoras federais caiu de R$ 8,6 bilhões para R$ 5,0 bilhões (−41,9%), e a despesa executada, de R$ 7,0 bilhões para R$ 4,9 bilhões (−29,7%), em valores corrigidos pelo IPCA. A queda atingiu todas as agências, com intensidades diferentes: a ANTT (−52,8%) e a ANP (−44,0%) tiveram as maiores reduções, enquanto a Antaq teve a menor (−6,7%).",
      "Como salários e encargos têm pouca flexibilidade de redução no curto prazo, a compressão orçamentária recai sobretudo sobre as demais despesas. O gráfico de composição mostra quanto da despesa executada de cada agência foi destinado ao pessoal ativo, às demais despesas obrigatórias e às despesas discricionárias.",
    ],
    graficoAutorizada: {
      titulo: "Despesa autorizada e despesa executada, todas as agências",
      autorizada: "Despesa autorizada",
      executada: "Despesa executada",
    },
    graficoVariacao: {
      titulo: (a, b) => `Variação da despesa executada por agência, ${a}–${b}`,
      eixo: "Variação da despesa executada",
      todas: "Todas as agências",
    },
    graficoComposicao: {
      titulo: (ag) => `Composição da despesa executada: ${ag}`,
      pessoalAtivo: "Pessoal ativo",
      outrasObrigatorias: "Outras despesas obrigatórias",
      discricionarias: "Despesas discricionárias",
      total: "Total",
    },
    nota: "Valores em R$ milhões de 2024, corrigidos pelo IPCA; despesa executada corresponde à despesa empenhada. A despesa autorizada está disponível apenas para o conjunto das agências. Pessoal ativo corresponde à ação orçamentária 20TP (Ativos Civis da União) e não inclui aposentadorias e pensões.",
  },

  forca: {
    titulo: "Menos servidores, mais cargos vagos",
    paragrafos: [
      "A força de trabalho das agências reguladoras federais caiu 15% entre 2015 e 2024, de 11.175 para 9.483 pessoas. Houve queda em todas as agências, exceto na ANA (+24%), que recebeu servidores de outros órgãos para as novas competências em saneamento e empossou novos concursados em 2024, e na ANP (+5%). As maiores reduções ocorreram na ANM (−33%) e na Anvisa (−26%).",
      "O número de cargos das agências é definido por leis editadas há mais de 20 anos, e a falta de concursos impediu a reposição de quem se aposentou ou deixou o serviço. Com isso, a parcela dos cargos previstos em lei que estavam vagos passou de 21,3% em 2015 para 28,7% em 2024. Apenas em 2024 voltaram a ser realizados concursos para o preenchimento sistemático de vagas nas agências.",
    ],
    graficoComposicao: {
      titulo: (ag) => `Força de trabalho por situação funcional: ${ag}`,
      vinculada: "Servidores vinculados ao órgão",
      naoVinculada: "Servidores não vinculados ao órgão",
      temporarios: "Contratos temporários",
      semVinculo: "Sem vínculo com a Administração",
      total: "Total",
      eixo: "Número de pessoas",
    },
    graficoVariacao: {
      titulo: (a, b) => `Variação da força de trabalho por agência, ${a}–${b}`,
      eixo: "Variação da força de trabalho",
      todas: "Todas as agências",
    },
    graficoVacancia: {
      titulo: "Percentual de cargos vagos",
      eixo: "Cargos vagos (% dos previstos em lei)",
    },
    graficoVacanciaAgencias: {
      titulo: (a, b) => `Percentual de cargos vagos por agência, ${a} e ${b}`,
    },
    nota: "Servidores vinculados ao órgão: servidores de carreira lotados e em exercício na própria agência. Não vinculados: servidores de carreira em exercício descentralizado, em exercício provisório ou requisitados de outros órgãos. Sem vínculo: pessoas sem vínculo com a Administração Pública, em geral ocupantes de cargos em comissão. Cargos vagos: parcela dos cargos previstos em lei que não estavam ocupados por servidores vinculados à agência ao final de cada ano. Por arredondamentos na base, a soma das categorias pode diferir do total em até 3 pessoas.",
  },

  relacao: {
    titulo: "O peso crescente do pessoal no orçamento",
    paragrafos: [
      "A despesa executada caiu mais do que o número de servidores: em 2024, ela correspondia a cerca de 70% do valor de 2015, enquanto a força de trabalho correspondia a 85%. Com isso, o pessoal passou a ocupar uma fatia maior do orçamento. Em 2024, as despesas obrigatórias respondiam por 68,8% da despesa executada das agências, e as despesas com pessoal ativo, sozinhas, por 46,6%, contra 42,5% em 2015.",
      "As trajetórias variam entre agências. Na maioria delas, a redução do quadro acompanhou a queda das despesas. Na Ancine, na ANTT e na ANP, porém, a despesa caiu muito mais do que o quadro de servidores, e o peso do pessoal no orçamento deu um salto: na ANP, as despesas com pessoal ativo passaram de 32,8% para 52,9% da despesa total. A ANA é um caso à parte: ampliou o quadro em quase 25% enquanto sua despesa caiu mais de 30%, mas o peso do pessoal no seu orçamento continuou baixo.",
    ],
    graficoIndice: {
      titulo: (ag, base) => `Despesa executada e força de trabalho (${base} = 100%): ${ag}`,
      tituloPaineis: (base) => `Despesa executada e força de trabalho por agência (${base} = 100%)`,
      despesa: "Despesa executada",
      forca: "Força de trabalho",
      eixo: (base) => `% do valor de ${base}`,
    },
    graficoPeso: {
      titulo: (ag) => `Peso das despesas obrigatórias e do pessoal ativo na despesa executada: ${ag}`,
      obrigatorias: "Despesas obrigatórias",
      pessoal: "Pessoal ativo",
      eixo: "% da despesa executada",
    },
    nota: "O índice divide o valor de cada ano pelo valor do ano inicial do intervalo selecionado. Despesas obrigatórias incluem pessoal, encargos, aposentadorias e outras despesas primárias obrigatórias. Pessoal ativo corresponde à ação orçamentária 20TP (Ativos Civis da União).",
  },

  rodape: {
    autoria: "Pesquisa do projeto Regulação em Números (FGV Direito Rio)",
    relatorio: "Relatório (PDF)",
    regnum: "Regulação em Números",
    dashboard: "Dashboard por Lucas Thevenard",
  },
};

const EN = {
  titulo: "Budget and Workforce of Brazil's Regulatory Agencies",
  subtitulo:
    "Expenditure and staff of Brazil's 11 federal regulatory agencies, 2015–2024.",
  voltar: "Back to Apps",
  carregando: "Loading data and charts…",
  erroCarregar:
    "Could not load the data or the charting library. Check your connection and reload the page.",

  abas: {
    apresentacao: "Overview",
    orcamento: "Budget",
    forca: "Workforce",
    relacao: "Budget and staff",
  },

  controles: {
    periodo: "Time period",
    anoInicial: "Start year",
    anoFinal: "End year",
    agencia: "Agency",
    todas: "All agencies",
    paineis: "All, in panels",
  },

  agencias: {
    ANA: "National Water and Basic Sanitation Agency",
    ANAC: "National Civil Aviation Agency",
    ANATEL: "National Telecommunications Agency",
    ANCINE: "National Film Agency",
    ANEEL: "National Electric Energy Agency",
    ANM: "National Mining Agency",
    ANP: "National Agency of Petroleum, Natural Gas and Biofuels",
    ANS: "National Supplementary Health Agency",
    ANTAQ: "National Waterway Transportation Agency",
    ANTT: "National Land Transportation Agency",
    ANVISA: "Brazilian Health Regulatory Agency",
  },

  eixoAno: "Year",
  milhoes: "R$ millions (2024 prices)",
  mi: "million",
  pessoas: "people",

  apresentacao: {
    rotulo: "About the research",
    titulo:
      "Falling resources, rising obligations: the sustainability of the workforce of Brazil's federal regulatory agencies",
    indicadores: {
      despesa: { rotulo: "Executed expenditure", detalhe: (a, b) => `R$ ${a} bn in 2015 → R$ ${b} bn in 2024` },
      forca: { rotulo: "Workforce", detalhe: (a, b) => `${a} → ${b} people, 2015 to 2024` },
      vagos: { rotulo: "Vacant positions in 2024", detalhe: (a) => `of the positions provided by law (${a} in 2015)` },
      pessoal: { rotulo: "Active staff in 2024", detalhe: (a) => `of executed expenditure (${a} in 2015)` },
    },
    paragrafos: [
      "Between 2015 and 2024, Brazil's federal regulatory agencies lost resources and staff while their responsibilities grew. In addition to new substantive powers, all of them became subject to obligations such as regulatory agendas, regulatory impact analysis and various public participation mechanisms, without additional resources to meet them.",
      "This study by the Regulação em Números project at FGV Rio Law examines how the workforce of the 11 agencies evolved over this period and how that evolution relates to each agency's budget. Because salaries and payroll charges are rigid, falling expenditure increases the weight of staff costs in the budget, which works against replacing staff and narrows the agencies' room for management.",
      "Workforce data were collected from the agencies' Annual Management Reports and standardized with crosswalks between the terms each agency uses; interns and outsourced workers are not counted. Budget data come from the execution of the Annual Budget Law, obtained from the Federal Senate's Siga Brasil platform. Executed expenditure corresponds to committed expenditure (<em>despesa empenhada</em>), and all values are in 2024 reais, adjusted by the IPCA consumer price index.",
    ],
    nota: `<strong>Team:</strong> general coordination by Sérgio Guerra, executive coordination by Péricles Gonçalves and scientific coordination by Natasha Salinas; researchers Caio Assumpção, Lucas Thevenard and Jeane Santos Ribeiro. The full report (August 2025, in Portuguese) is available on the ${a(LINKS.relatorio, "Regulação em Números website")}.`,
  },

  orcamento: {
    titulo: "A shrinking budget",
    paragrafos: [
      "Between 2015 and 2024, the expenditure authorized in the budget law for the federal regulatory agencies fell from R$ 8.6 billion to R$ 5.0 billion (−41.9%), and executed expenditure fell from R$ 7.0 billion to R$ 4.9 billion (−29.7%), in inflation-adjusted terms. Every agency was affected, to different degrees: ANTT (−52.8%) and ANP (−44.0%) had the largest cuts, while ANTAQ had the smallest (−6.7%).",
      "Because salaries and payroll charges can hardly be reduced in the short term, budget compression falls mainly on other expenditure. The composition chart shows how much of each agency's executed expenditure went to active staff, to other mandatory expenditure and to discretionary expenditure.",
    ],
    graficoAutorizada: {
      titulo: "Authorized and executed expenditure, all agencies",
      autorizada: "Authorized expenditure",
      executada: "Executed expenditure",
    },
    graficoVariacao: {
      titulo: (a, b) => `Change in executed expenditure by agency, ${a}–${b}`,
      eixo: "Change in executed expenditure",
      todas: "All agencies",
    },
    graficoComposicao: {
      titulo: (ag) => `Composition of executed expenditure: ${ag}`,
      pessoalAtivo: "Active staff",
      outrasObrigatorias: "Other mandatory expenditure",
      discricionarias: "Discretionary expenditure",
      total: "Total",
    },
    nota: "Values in R$ millions at 2024 prices, adjusted by the IPCA; executed expenditure corresponds to committed expenditure. Authorized expenditure is available only for all agencies combined. Active staff corresponds to budget action 20TP (active federal civil servants) and excludes retirement benefits and pensions.",
  },

  forca: {
    titulo: "Fewer staff, more vacant positions",
    paragrafos: [
      "The workforce of the federal regulatory agencies fell by 15% between 2015 and 2024, from 11,175 to 9,483 people. It fell in every agency except ANA (+24%), which received staff from other bodies to carry out its new powers in sanitation and appointed newly hired civil servants in 2024, and ANP (+5%). The largest reductions were at ANM (−33%) and ANVISA (−26%).",
      "The number of positions in each agency is set by laws enacted more than 20 years ago, and the lack of public hiring exams prevented the replacement of staff who retired or left. As a result, the share of positions provided by law that were vacant rose from 21.3% in 2015 to 28.7% in 2024. Only in 2024 did the agencies again hold exams to fill vacancies systematically.",
    ],
    graficoComposicao: {
      titulo: (ag) => `Workforce by employment status: ${ag}`,
      vinculada: "Career staff of the agency",
      naoVinculada: "Career staff from other bodies or posted elsewhere",
      temporarios: "Temporary contracts",
      semVinculo: "No tie to the civil service",
      total: "Total",
      eixo: "Number of people",
    },
    graficoVariacao: {
      titulo: (a, b) => `Change in workforce by agency, ${a}–${b}`,
      eixo: "Change in workforce",
      todas: "All agencies",
    },
    graficoVacancia: {
      titulo: "Share of vacant positions",
      eixo: "Vacant positions (% of those provided by law)",
    },
    graficoVacanciaAgencias: {
      titulo: (a, b) => `Share of vacant positions by agency, ${a} and ${b}`,
    },
    nota: "Career staff of the agency: civil servants assigned to and working at the agency itself. Career staff from other bodies or posted elsewhere: civil servants working under decentralized or provisional arrangements, or requisitioned from other bodies. No tie to the civil service: people without a permanent tie to the public administration, usually holding commissioned posts. Vacant positions: share of the positions provided by law that were not filled by the agency's own career staff at the end of each year. Due to rounding in the source data, the categories may differ from the total by up to 3 people.",
  },

  relacao: {
    titulo: "Staff costs weigh more and more on the budget",
    paragrafos: [
      "Executed expenditure fell more than the number of staff: in 2024 it stood at about 70% of its 2015 level, while the workforce stood at 85%. Staff costs therefore took up a larger share of the budget. In 2024, mandatory expenditure accounted for 68.8% of the agencies' executed expenditure, and active staff alone for 46.6%, up from 42.5% in 2015.",
      "Trajectories differ across agencies. In most of them, the workforce shrank in step with expenditure. At ANCINE, ANTT and ANP, however, expenditure fell much more than staff numbers, and the weight of staff costs jumped: at ANP, active staff went from 32.8% to 52.9% of total expenditure. ANA is a case apart: it expanded its workforce by almost 25% while its expenditure fell by more than 30%, yet the weight of staff costs in its budget remained low.",
    ],
    graficoIndice: {
      titulo: (ag, base) => `Executed expenditure and workforce (${base} = 100%): ${ag}`,
      tituloPaineis: (base) => `Executed expenditure and workforce by agency (${base} = 100%)`,
      despesa: "Executed expenditure",
      forca: "Workforce",
      eixo: (base) => `% of ${base} value`,
    },
    graficoPeso: {
      titulo: (ag) => `Share of mandatory expenditure and active staff in executed expenditure: ${ag}`,
      obrigatorias: "Mandatory expenditure",
      pessoal: "Active staff",
      eixo: "% of executed expenditure",
    },
    nota: "The index divides each year's value by the value in the first year of the selected period. Mandatory expenditure includes staff, payroll charges, retirement benefits and other mandatory primary expenditure. Active staff corresponds to budget action 20TP (active federal civil servants).",
  },

  rodape: {
    autoria: "A study by the Regulação em Números project (FGV Rio Law)",
    relatorio: "Report (PDF, in Portuguese)",
    regnum: "Regulação em Números",
    dashboard: "Dashboard by Lucas Thevenard",
  },
};

/**
 * @param {"pt"|"en"} lang
 */
export function getTexts(lang) {
  return lang === "en" ? EN : PT;
}
