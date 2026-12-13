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

/** How each agency is written in texts, labels and chart titles. */
export const SIGLAS = {
  ANA: "ANA",
  ANAC: "Anac",
  ANATEL: "Anatel",
  ANCINE: "Ancine",
  ANEEL: "Aneel",
  ANM: "ANM",
  ANP: "ANP",
  ANS: "ANS",
  ANTAQ: "Antaq",
  ANTT: "ANTT",
  ANVISA: "Anvisa",
};

const a = (href, text) => `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;
// Footnote markers. The site uses hash routing, so these links are handled in
// index.js (scroll to the note) instead of changing location.hash.
const nota = (n) => `<sup class="oa-fnref"><a href="#" data-nota="${n}">${n}</a></sup>`;

const EQUIPE = [
  { pt: "Coordenador Geral", en: "General Coordinator", nomes: ["Sérgio Guerra"] },
  { pt: "Coordenador Executivo", en: "Executive Coordinator", nomes: ["Péricles Gonçalves"] },
  { pt: "Coordenadora Científica", en: "Scientific Coordinator", nomes: ["Natasha Salinas"] },
  {
    pt: "Pesquisadores",
    en: "Researchers",
    nomes: ["Caio Assumpção", "Lucas Thevenard", "Jeane Santos Ribeiro"],
  },
];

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
    evolucao: "Evolução do orçamento",
    composicao: "Composição das despesas",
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

  // Chart titles: "Title: agency scope (period)".
  escopo: {
    todas: "todas as agências",
    comparacao: "comparação entre agências",
    agenciaETodas: (ag) => `${ag} e todas as agências`,
  },
  periodo: (a, b) => (a === b ? `${a}` : `${a}–${b}`),
  doisAnos: (a, b) => (a === b ? `${a}` : `${a} e ${b}`),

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

  apresentacao: {
    rotulo: "Apresentação da pesquisa",
    titulo:
      "Recursos em queda, obrigações em alta: a sustentabilidade da força de trabalho nas agências reguladoras federais",
    abertura: `Os dados apresentados neste dashboard foram produzidos no âmbito de uma pesquisa do Projeto Regulação em Números, da FGV Direito Rio${nota(1)}, sob coordenação da professora Natasha Salinas${nota(2)}.`,
    paragrafos: [
      "Entre 2015 e 2024, as agências reguladoras federais perderam recursos e servidores ao mesmo tempo em que suas atribuições cresceram. Além de novas competências finalísticas, todas passaram a ter de cumprir obrigações como a agenda regulatória, a análise de impacto regulatório e diversos mecanismos de participação social, sem que houvesse recursos adicionais para isso.",
      "A pesquisa examina como a força de trabalho das 11 agências evoluiu nesse período e como essa evolução se relaciona com a situação orçamentária de cada uma. Como salários e encargos são pouco flexíveis, a queda das despesas aumenta o peso do pessoal no orçamento, o que pressiona contra a reposição de servidores e reduz a margem de gestão das agências.",
    ],
    achados: {
      titulo: "Principais achados de pesquisa",
      itens: [
        (f) => `foi a queda da despesa executada pelas agências entre 2015 e 2024, de R$ ${f.despesa2015} bilhões para R$ ${f.despesa2024} bilhões, em valores corrigidos pelo IPCA.`,
        (f) => `foi a redução da força de trabalho no mesmo período, de ${f.forca2015} para ${f.forca2024} pessoas; apenas a ANA e a ANP ampliaram seus quadros.`,
        (f) => `dos cargos previstos em lei estavam vagos em 2024, contra ${f.vagos2015} em 2015, pela falta de reposição dos servidores que se aposentaram ou deixaram as agências.`,
        (f) => `da despesa executada em 2024 foram destinados ao pessoal ativo, contra ${f.pessoal2015} em 2015: como o orçamento caiu mais do que a folha de pagamento, o pessoal passou a ocupar uma fatia maior dos gastos.`,
        () => "da despesa executada em 2024 eram despesas obrigatórias, o que reduz a margem das agências para gerir os próprios orçamentos.",
      ],
    },
    metodologia:
      "Os dados de força de trabalho foram coletados nos Relatórios Anuais de Gestão das agências e padronizados por meio de dicionários de equivalência entre os termos usados por cada uma; não foram contados estagiários nem terceirizados. Os dados orçamentários vêm da execução da Lei Orçamentária Anual, obtidos na plataforma Siga Brasil, do Senado Federal. A despesa executada corresponde à despesa empenhada, e todos os valores estão em reais de 2024, corrigidos pelo IPCA.",
    notas: {
      titulo: "Notas",
      relatorio: `O relatório que consolida a pesquisa, <em>Recursos em queda, obrigações em alta: a sustentabilidade da força de trabalho nas agências reguladoras</em> (agosto de 2025), está publicado no ${a(LINKS.relatorio, "site do Regulação em Números")}.`,
      equipe: "Equipe da pesquisa:",
    },
  },

  evolucao: {
    titulo: "Orçamento em queda",
    paragrafos: [
      "Entre 2015 e 2024, a despesa autorizada na lei orçamentária para as agências reguladoras federais caiu de R$ 8,6 bilhões para R$ 5,0 bilhões (−41,9%), e a despesa executada, de R$ 7,0 bilhões para R$ 4,9 bilhões (−29,7%), em valores corrigidos pelo IPCA. A trajetória revela uma compressão orçamentária contínua, alinhada ao ambiente de restrição fiscal, que limita a capacidade das agências de expandir ou mesmo manter seus programas e atividades regulatórias. Selecione uma agência para ver a evolução da sua despesa autorizada e executada.",
      "A queda da despesa executada atingiu todas as agências, com intensidades distintas. A ANTT (−52,8%) e a ANP (−44,0%) tiveram as maiores reduções, seguidas pela Ancine (−35,1%) e pela ANA (−31,0%). Anvisa, ANS e Anac tiveram retrações entre 20% e 30%; Aneel, ANM e Anatel, entre 11% e 18%; e a Antaq teve a menor queda (−6,7%).",
    ],
    graficoAutorizada: {
      titulo: "Despesa autorizada e despesa executada",
      autorizada: "Despesa autorizada",
      executada: "Despesa executada",
    },
    graficoVariacao: {
      titulo: "Variação da despesa executada",
      eixo: "Variação da despesa executada",
      todas: "Todas as agências",
    },
    nota: "Valores em R$ milhões de 2024, corrigidos pelo IPCA. Despesa autorizada: dotação inicial da lei orçamentária mais créditos adicionais. Despesa executada: despesa empenhada. Não foram considerados os recursos apenas supervisionados pelas agências, a reserva de contingência e as ações 00QU (subvenção ao óleo diesel, ANP, 2018) e 00NY (transferências à Conta de Desenvolvimento Energético, Aneel).",
  },

  composicao: {
    titulo: "Um orçamento cada vez mais rígido",
    paragrafos: [
      "A despesa executada pelas agências se divide entre despesas obrigatórias, como a remuneração dos servidores, os encargos sociais e as aposentadorias, e despesas discricionárias, sobre as quais as agências têm margem de decisão. Como salários e encargos têm pouca flexibilidade de redução no curto prazo, a compressão orçamentária recai sobretudo sobre as demais despesas.",
      "Entre 2015 e 2024, as despesas com pessoal ativo caíram 23,1%, menos do que a despesa total, e passaram de 42,5% para 46,6% da despesa executada. Somadas às demais despesas obrigatórias, chegavam a 68,8% do total em 2024. O peso do pessoal cresceu sobretudo onde a despesa caiu muito mais do que o quadro de servidores: na Ancine, ele passou de 45,5% para 60,2%; na ANTT, de 23,1% para 36,2%; e na ANP, de 32,8% para 52,9%.",
    ],
    grafico: {
      titulo: "Composição da despesa executada",
      pessoalAtivo: "Pessoal ativo",
      outrasObrigatorias: "Outras despesas obrigatórias",
      discricionarias: "Despesas discricionárias",
      total: "Total",
    },
    nota: "Valores em R$ milhões de 2024, corrigidos pelo IPCA; despesa executada corresponde à despesa empenhada. Pessoal ativo corresponde à ação orçamentária 20TP (Ativos Civis da União); aposentadorias, pensões e contribuições previdenciárias estão em outras despesas obrigatórias. Os rótulos indicam a participação de cada grupo na despesa executada do ano.",
  },

  forca: {
    titulo: "Menos servidores, mais cargos vagos",
    paragrafos: [
      "A força de trabalho das agências reguladoras federais caiu 15% entre 2015 e 2024, de 11.175 para 9.483 pessoas. Houve queda em todas as agências, exceto na ANA (+24%), que recebeu servidores de outros órgãos para as novas competências em saneamento e empossou novos concursados em 2024, e na ANP (+5%). As maiores reduções ocorreram na ANM (−33%) e na Anvisa (−26%).",
      "O número de cargos das agências é definido por leis editadas há mais de 20 anos, e a falta de concursos impediu a reposição de quem se aposentou ou deixou o serviço. Com isso, a parcela dos cargos previstos em lei que estavam vagos passou de 21,3% em 2015 para 28,7% em 2024. Apenas em 2024 voltaram a ser realizados concursos para o preenchimento sistemático de vagas nas agências.",
    ],
    graficoComposicao: {
      titulo: "Força de trabalho por situação funcional",
      vinculada: "Servidores vinculados ao órgão",
      naoVinculada: "Servidores não vinculados ao órgão",
      temporarios: "Contratos temporários",
      semVinculo: "Sem vínculo com a Administração",
      total: "Total",
      eixo: "Número de pessoas",
    },
    graficoVariacao: {
      titulo: "Variação da força de trabalho",
      eixo: "Variação da força de trabalho",
      todas: "Todas as agências",
    },
    graficoVacancia: {
      titulo: "Percentual de cargos vagos",
      eixo: "Cargos vagos (% dos previstos em lei)",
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
      titulo: "Evolução da despesa executada e da força de trabalho",
      despesa: "Despesa executada",
      forca: "Força de trabalho",
      eixo: (base) => `% do valor de ${base}`,
    },
    graficoPeso: {
      titulo: "Peso das despesas obrigatórias e do pessoal ativo na despesa executada",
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
    evolucao: "Budget trends",
    composicao: "Expenditure composition",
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

  escopo: {
    todas: "all agencies",
    comparacao: "comparison across agencies",
    agenciaETodas: (ag) => `${ag} and all agencies`,
  },
  periodo: (a, b) => (a === b ? `${a}` : `${a}–${b}`),
  doisAnos: (a, b) => (a === b ? `${a}` : `${a} and ${b}`),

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

  apresentacao: {
    rotulo: "About the research",
    titulo:
      "Falling resources, rising obligations: the sustainability of the workforce of Brazil's federal regulatory agencies",
    abertura: `The data in this dashboard were produced in a research project of the Regulação em Números Project at FGV Rio Law${nota(1)}, coordinated by Professor Natasha Salinas${nota(2)}.`,
    paragrafos: [
      "Between 2015 and 2024, Brazil's federal regulatory agencies lost resources and staff while their responsibilities grew. In addition to new substantive powers, all of them became subject to obligations such as regulatory agendas, regulatory impact analysis and various public participation mechanisms, without additional resources to meet them.",
      "The study examines how the workforce of the 11 agencies evolved over this period and how that evolution relates to each agency's budget. Because salaries and payroll charges are rigid, falling expenditure increases the weight of staff costs in the budget, which works against replacing staff and narrows the agencies' room for management.",
    ],
    achados: {
      titulo: "Key research findings",
      itens: [
        (f) => `was the fall in the agencies' executed expenditure between 2015 and 2024, from R$ ${f.despesa2015} billion to R$ ${f.despesa2024} billion, adjusted for inflation (IPCA).`,
        (f) => `was the reduction in the workforce over the same period, from ${f.forca2015} to ${f.forca2024} people; only ANA and ANP expanded their staff.`,
        (f) => `of the positions provided by law were vacant in 2024, up from ${f.vagos2015} in 2015, because staff who retired or left the agencies were not replaced.`,
        (f) => `of executed expenditure in 2024 went to active staff, up from ${f.pessoal2015} in 2015: as the budget fell more than the payroll, staff costs took up a larger share of spending.`,
        () => "of executed expenditure in 2024 was mandatory, which narrows the agencies' room to manage their own budgets.",
      ],
    },
    metodologia:
      "Workforce data were collected from the agencies' Annual Management Reports and standardized with crosswalks between the terms each agency uses; interns and outsourced workers are not counted. Budget data come from the execution of the Annual Budget Law, obtained from the Federal Senate's Siga Brasil platform. Executed expenditure corresponds to committed expenditure (<em>despesa empenhada</em>), and all values are in 2024 reais, adjusted by the IPCA consumer price index.",
    notas: {
      titulo: "Notes",
      relatorio: `The report consolidating the research, <em>Recursos em queda, obrigações em alta: a sustentabilidade da força de trabalho nas agências reguladoras</em> (August 2025, in Portuguese), is published on the ${a(LINKS.relatorio, "Regulação em Números website")}.`,
      equipe: "Research team:",
    },
  },

  evolucao: {
    titulo: "A shrinking budget",
    paragrafos: [
      "Between 2015 and 2024, the expenditure authorized in the budget law for the federal regulatory agencies fell from R$ 8.6 billion to R$ 5.0 billion (−41.9%), and executed expenditure fell from R$ 7.0 billion to R$ 4.9 billion (−29.7%), in inflation-adjusted terms. This trajectory reflects continuous budget compression, in line with the context of fiscal restraint, which limits the agencies' ability to expand or even maintain their regulatory programs and activities. Select an agency to see how its authorized and executed expenditure evolved.",
      "The fall in executed expenditure affected every agency, to different degrees. ANTT (−52.8%) and ANP (−44.0%) had the largest cuts, followed by Ancine (−35.1%) and ANA (−31.0%). Anvisa, ANS and Anac saw reductions of 20% to 30%; Aneel, ANM and Anatel, of 11% to 18%; and Antaq had the smallest fall (−6.7%).",
    ],
    graficoAutorizada: {
      titulo: "Authorized and executed expenditure",
      autorizada: "Authorized expenditure",
      executada: "Executed expenditure",
    },
    graficoVariacao: {
      titulo: "Change in executed expenditure",
      eixo: "Change in executed expenditure",
      todas: "All agencies",
    },
    nota: "Values in R$ millions at 2024 prices, adjusted by the IPCA. Authorized expenditure: initial appropriation in the budget law plus additional credits. Executed expenditure: committed expenditure. Resources merely supervised by the agencies, the contingency reserve and budget actions 00QU (diesel subsidy, ANP, 2018) and 00NY (transfers to the Energy Development Account, Aneel) are excluded.",
  },

  composicao: {
    titulo: "An increasingly rigid budget",
    paragrafos: [
      "The agencies' executed expenditure is divided between mandatory expenditure, such as staff salaries, payroll charges and retirement benefits, and discretionary expenditure, over which the agencies have room for decision. Because salaries and payroll charges can hardly be reduced in the short term, budget compression falls mainly on other expenditure.",
      "Between 2015 and 2024, spending on active staff fell by 23.1%, less than total expenditure, and its share of executed expenditure rose from 42.5% to 46.6%. Together with other mandatory expenditure, it reached 68.8% of the total in 2024. The weight of staff costs grew most where expenditure fell much more than staff numbers: at Ancine it went from 45.5% to 60.2%; at ANTT, from 23.1% to 36.2%; and at ANP, from 32.8% to 52.9%.",
    ],
    grafico: {
      titulo: "Composition of executed expenditure",
      pessoalAtivo: "Active staff",
      outrasObrigatorias: "Other mandatory expenditure",
      discricionarias: "Discretionary expenditure",
      total: "Total",
    },
    nota: "Values in R$ millions at 2024 prices, adjusted by the IPCA; executed expenditure corresponds to committed expenditure. Active staff corresponds to budget action 20TP (active federal civil servants); retirement benefits, pensions and social security contributions are included in other mandatory expenditure. Labels show each group's share of the year's executed expenditure.",
  },

  forca: {
    titulo: "Fewer staff, more vacant positions",
    paragrafos: [
      "The workforce of the federal regulatory agencies fell by 15% between 2015 and 2024, from 11,175 to 9,483 people. It fell in every agency except ANA (+24%), which received staff from other bodies to carry out its new powers in sanitation and appointed newly hired civil servants in 2024, and ANP (+5%). The largest reductions were at ANM (−33%) and Anvisa (−26%).",
      "The number of positions in each agency is set by laws enacted more than 20 years ago, and the lack of public hiring exams prevented the replacement of staff who retired or left. As a result, the share of positions provided by law that were vacant rose from 21.3% in 2015 to 28.7% in 2024. Only in 2024 did the agencies again hold exams to fill vacancies systematically.",
    ],
    graficoComposicao: {
      titulo: "Workforce by employment status",
      vinculada: "Career staff of the agency",
      naoVinculada: "Career staff from other bodies or posted elsewhere",
      temporarios: "Temporary contracts",
      semVinculo: "No tie to the civil service",
      total: "Total",
      eixo: "Number of people",
    },
    graficoVariacao: {
      titulo: "Change in workforce",
      eixo: "Change in workforce",
      todas: "All agencies",
    },
    graficoVacancia: {
      titulo: "Share of vacant positions",
      eixo: "Vacant positions (% of those provided by law)",
    },
    nota: "Career staff of the agency: civil servants assigned to and working at the agency itself. Career staff from other bodies or posted elsewhere: civil servants working under decentralized or provisional arrangements, or requisitioned from other bodies. No tie to the civil service: people without a permanent tie to the public administration, usually holding commissioned posts. Vacant positions: share of the positions provided by law that were not filled by the agency's own career staff at the end of each year. Due to rounding in the source data, the categories may differ from the total by up to 3 people.",
  },

  relacao: {
    titulo: "Staff costs weigh more and more on the budget",
    paragrafos: [
      "Executed expenditure fell more than the number of staff: in 2024 it stood at about 70% of its 2015 level, while the workforce stood at 85%. Staff costs therefore took up a larger share of the budget. In 2024, mandatory expenditure accounted for 68.8% of the agencies' executed expenditure, and active staff alone for 46.6%, up from 42.5% in 2015.",
      "Trajectories differ across agencies. In most of them, the workforce shrank in step with expenditure. At Ancine, ANTT and ANP, however, expenditure fell much more than staff numbers, and the weight of staff costs jumped: at ANP, active staff went from 32.8% to 52.9% of total expenditure. ANA is a case apart: it expanded its workforce by almost 25% while its expenditure fell by more than 30%, yet the weight of staff costs in its budget remained low.",
    ],
    graficoIndice: {
      titulo: "Executed expenditure and workforce over time",
      despesa: "Executed expenditure",
      forca: "Workforce",
      eixo: (base) => `% of ${base} value`,
    },
    graficoPeso: {
      titulo: "Share of mandatory expenditure and active staff in executed expenditure",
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
  const T = lang === "en" ? EN : PT;
  return { ...T, equipe: EQUIPE.map((e) => ({ funcao: e[lang] || e.pt, nomes: e.nomes })) };
}
