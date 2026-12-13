// ============================================================================
// Normas Receita — Texts (PT / EN)
// ============================================================================
//
// Portuguese texts come from text_input/ in the original Shiny dashboard
// (lthevenard/dashboard_prod_normativa_da_receita).

export const LINKS = {
  artigo: "https://periodicos.fgv.br/revdireitogv/article/view/91354",
  pesquisa: "https://github.com/lthevenard/receita_scraper",
  dashboardShiny: "https://github.com/lthevenard/dashboard_prod_normativa_da_receita",
};

const a = (href, text) => `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;

const PT = {
  titulo: "Produção Normativa da Receita Federal",
  subtitulo:
    "Resultados de uma pesquisa empírica sobre os atos normativos da Receita Federal do Brasil (1988–2023).",
  voltar: "Voltar para Apps",
  carregando: "Carregando dados e gráficos…",
  erroCarregar:
    "Não foi possível carregar os dados ou a biblioteca de gráficos. Verifique a conexão e recarregue a página.",

  abas: {
    apresentacao: "Apresentação",
    tamanho: "Tamanho dos atos normativos",
    interacao: "Interações entre os atos",
    conteudo: "Conteúdo dos atos",
  },

  controles: {
    periodo: "Intervalo de tempo",
    anoInicial: "Ano inicial",
    anoFinal: "Ano final",
    tipos: "Mostrar tipos de atos",
    scores: "Mostrar scores parciais",
    tema: "Tema de análise",
  },

  tipos: {
    portarias: "Portarias",
    instrucoes: "Instruções Normativas",
    resolucoes: "Resoluções",
    outros: "Outros atos normativos",
  },

  eixoAno: "Ano",
  tendencia: "Tendência linear",
  notaTendencia:
    "Linha tracejada: tendência linear (mínimos quadrados), com intervalo de confiança de 95% em cinza.",
  semDados: "Não há dados para o intervalo selecionado.",

  apresentacao: {
    rotulo: "Apresentação da pesquisa",
    titulo:
      "A evolução da produção normativa da Receita Federal do Brasil: análise empírica e implicações regulatórias",
    paragrafos: [
      `Os dados apresentados a seguir são resultados de uma pesquisa empírica de caráter quantitativo acerca da produção normativa da Receita Federal do Brasil (RFB), desde a promulgação da Constituição Federal, em 1988. Essa pesquisa deu origem a uma <strong>${a(LINKS.artigo, "publicação acadêmica")}</strong> cujo objetivo foi trazer para o debate público brasileiro um tema que, apesar de ser de grande importância para o desenvolvimento econômico do país, ainda não foi objeto de investigações científicas sistemáticas.`,
      "Com efeito, a crescente complexidade da Administração fiscal em nível federal é fato notório entre os profissionais que lidam cotidianamente com o Direito Tributário. Além disso, o impacto crescente das normas regulamentares editadas pela RFB também já é amplamente reconhecido pelos tributaristas. No entanto, não existe hoje na academia brasileira uma agenda de pesquisa empírica quantitativa voltada para o estudo contínuo da produção normativa da RFB. O trabalho aqui apresentado é uma primeira tentativa de endereçar esta lacuna, propondo uma metodologia de mensuração da evolução dos atos normativos da RFB, incluindo o tamanho dessa produção normativa, as interações entre os atos normativos e os efeitos desses atos normativos sobre obrigações, penalidades e prazos legais (fatores que podem afetar diretamente os contribuintes).",
      "Os resultados obtidos mostram, como esperado, que a produção normativa da RFB está crescendo e se tornando cada vez mais complexa. Não apenas a RFB edita um número crescente de atos normativos a cada ano, mas seus atos estão se tornando mais longos. Há também um crescente volume de interações entre os atos, ou seja, os atos editados com frequência e celeridade crescentes modificam ou são modificados por outros atos. Por fim, foi possível também constatar, utilizando técnicas simples de Processamento de Linguagem Natural (NLP), que o número de dispositivos legais que dispõem sobre penalidades, obrigações e prazos legais está aumentando.",
      "Todos esses fatores apontam para uma atividade normativa com impacto crescente sobre os contribuintes e sobre a sociedade como um todo. No entanto, a pesquisa aqui realizada ainda pode ser, em muitos aspectos, aperfeiçoada, de forma a aprimorar a compreensão da academia acerca da produção normativa da RFB. Com o surgimento dos grandes modelos de linguagem, as técnicas de análise textual disponíveis a estudos como este estão em pleno processo de expansão. Esperamos com este trabalho apenas dar um 'pontapé inicial', contribuindo para um campo que consideramos promissor, com a expectativa de suscitar debates e críticas construtivas sobre este tema.",
    ],
    nota: `<strong>Observação:</strong> uma descrição detalhada da metodologia empregada nesta pesquisa, assim como os códigos utilizados para raspar e processar os dados, podem ser obtidos no <strong>${a(LINKS.pesquisa, "repositório público desta pesquisa no GitHub")}</strong>. Além disso, a versão original deste dashboard, desenvolvida em R/Shiny, possui um <strong>${a(LINKS.dashboardShiny, "repositório próprio")}</strong>.`,
  },

  tamanho: {
    titulo: "O aumento da produção normativa da RFB",
    paragrafos: [
      "Houve um substancial aumento da produção normativa da RFB ao longo dos anos, tanto em termos do número de atos normativos editados a cada ano, quanto em termos da extensão média desses atos, em número de palavras. Quando segmentamos os dados entre diferentes tipos, observamos que o alto número total de atos deve-se sobretudo ao aumento do número de portarias editadas a cada ano. No entanto, no que se refere à extensão média dos atos, observamos que o maior incremento ocorreu nos demais tipos, como instruções normativas e resoluções.",
      "Mas o que esse aumento da produção normativa da RFB significa? Ora, o crescimento desse sistema de regulamentos tende a resultar: (1) em um aumento da complexidade da regulação tributária, como observamos na análise das interações entre os atos; e (2) em um aumento dos impactos gerados por esse complexo normativo sobre os contribuintes, observado na análise do conteúdo das normas.",
    ],
    subabas: {
      numero: "Número de atos normativos",
      extensao: "Extensão média dos atos normativos",
    },
    graficoNumero: {
      titulo: "Evolução do número de atos normativos editados pela Receita Federal",
      eixoY: "Número de atos normativos editados",
      total: "Total de atos",
    },
    graficoMedia: {
      titulo: "Extensão média dos atos normativos editados pela Receita Federal, por tipo",
      eixoY: "Número de palavras dos atos normativos",
      total: "Todos os atos (universo)",
    },
    graficoBox: {
      titulo: "Extensão dos atos normativos editados pela Receita Federal",
      eixoY: "Número de palavras dos atos normativos",
      distribuicao: "Distribuição",
      media: "Média anual",
      nota: "Para facilitar a leitura, o eixo vertical vai até o dobro do maior terceiro quartil anual; atos muito longos ficam fora da área visível.",
    },
  },

  interacao: {
    titulo: "Mais normas implica mais interações entre os atos normativos",
    paragrafos: [
      "Um sistema normativo com um alto volume de normas tende a se tornar crescentemente complexo. Uma possível proxy para medir esse aumento de complexidade é o número de interações que ocorrem entre os atos normativos. Cada ato normativo pode modificar o texto de outros atos que lhe são anteriores (modificações ativas) ou pode ser modificado por outros atos posteriores (modificações passivas). O portal da RFB disponibiliza informações acerca dessas interações entre os atos normativos, a partir das quais foram criados scores anuais de interações. Esses scores foram construídos a partir da aplicação de uma escala logarítmica (log de base 10) aos somatórios de casos de interação identificados a cada ano**.",
      "A evolução desses scores ao longo do tempo evidencia o esperado efeito de aumento da complexidade do sistema normativo em razão da produção normativa crescente da RFB. A tendência de aumento, ao longo de todo o período, das modificações ativas apresenta um quadro de normas que produzem cada vez mais efeitos sobre outros atos normativos. A elevação das modificações passivas, por sua vez, é ainda mais surpreendente tendo em vista que as normas mais antigas já tiveram mais tempo para serem modificadas (pois os dados estão sendo agrupados pela data de publicação de cada ato normativo). Assim, o resultado indica redução substancial no tempo necessário para que novas normas introduzidas no sistema sofram alterações por outros atos normativos.",
    ],
    series: {
      total: "Score de interações (total)",
      passiva: "Score de modificações passivas",
      ativa: "Score de modificações ativas",
    },
    grafico: {
      titulo: "Evolução dos níveis de interação entre os atos normativos",
      eixoY: "Score de interação (log)",
    },
    nota: `** A escala logarítmica foi utilizada na construção dos escores para reduzir as oscilações e permitir melhor visualização das tendências da série histórica. Por se tratar de uma transformação monotônica, a aplicação da função logarítmica não altera as tendências de crescimento ou a queda presente nos dados. No entanto, além de reduzir as variações anuais, a opção pela aplicação da função log após a soma do número de modificações anuais cumpre o papel estratégico de aproximar o resultado do escore total da medida de modificação mais relevante em cada ano. Assim, podemos visualizar claramente em que anos o escore é determinado pelas modificações passivas ou ativas. Para mais informações sobre a metodologia empregada nesta análise, consulte o <strong>${a(LINKS.pesquisa, "repositório público desta pesquisa")}</strong>, ou a seção de metodologia da <strong>${a(LINKS.artigo, "publicação acadêmica")}</strong> que a acompanhou.`,
  },

  conteudo: {
    titulo: "Mais disposições sobre obrigações, multas e prazos",
    paragrafos: [
      "Por meio de proxies textuais, os dados a seguir buscam identificar a incidência, no conteúdo das normas da RFB, de temas sensíveis, capazes de gerar impactos regulatórios diretos sobre os contribuintes. Para essa análise, a busca de citações nos textos dos atos normativos foi dividida em três áreas distintas: (i) disposições que tratam do estabelecimento de deveres e obrigações; (ii) disposições que tratam de multas e de penalidades; e (iii) disposições que se referem a prazos legais. Essas três dimensões foram escolhidas por estarem associadas a campos semânticos bem determinados e por serem suficientemente comuns, na prática da regulação tributária, para permitir a construção de um volume adequado de dados a partir do corpus analisado**.",
      "Os resultados da análise indicam um crescimento substancial de dispositivos, nos atos normativos, que estabelecem deveres e obrigações, impõem multas e penalidades ou alteram prazos legais. Sendo assim, os dados levantados parecem confirmar a hipótese inicial de que o crescimento da produção normativa da RFB pode gerar impactos substanciais sobre os contribuintes e, de forma mais ampla, sobre o desenvolvimento econômico brasileiro.",
    ],
    opcoes: {
      comparacao: "Comparação dos temas",
      dever: "Deveres / obrigações",
      pena: "Multas e penalidades",
      prazo: "Alteração de prazos",
    },
    titulos: {
      comparacao: "Incidência de termos relacionados a obrigações, penalidades e prazos",
      dever: "Incidência de termos relacionados ao estabelecimento de deveres / obrigações",
      pena: "Incidência de termos relacionados à imposição de multas e penalidades",
      prazo: "Incidência de termos relacionados à criação ou alteração de prazos",
    },
    facetas: {
      total: "Incidência total",
      media: "Médias anuais",
    },
    classes: {
      dever: "Deveres e Obrigações",
      pena: "Multas e Penalidades",
      prazo: "Prazos Legais",
    },
    eixoYComparacao: "Incidência total",
    nota: `** Para a análise do conteúdo dos atos normativos, foram utilizadas expressões regulares simples que identificam citações a termos dos campos semânticos dos respectivos temas de análise. Para a análise de normas referentes a deveres e obrigações, foram utilizadas variações dos termos: “dever”, “obrigação”, “responsabilidade”, “arcar” e “ônus”. Para a análise de normas relacionadas a multas e penalidades, foram usadas variações dos termos “multa”, “pena”, “sanção”, “infração” e “autuação”. Por fim, para a análise de normas relativas a prazos legais, foram utilizadas variações dos termos: “prazo”, “dias (úteis/corridos)”, “prorrogação” e “de/da ciência”. Todas as expressões regulares criadas a partir desses termos incluíram a captura de até seis termos adjacentes, de forma a impedir problemas de múltipla contagem. Para mais informações sobre a metodologia empregada nesta análise, consulte o <strong>${a(LINKS.pesquisa, "repositório público desta pesquisa")}</strong>, ou a seção de metodologia da <strong>${a(LINKS.artigo, "publicação acadêmica")}</strong> que a acompanhou.`,
  },

  rodape: {
    autoria: "Dashboard criado por Lucas Thevenard",
    pesquisa: "Repositório da pesquisa",
    shiny: "Versão original (R/Shiny)",
    artigo: "Artigo",
  },
};

const EN = {
  titulo: "Normative Production of the Federal Revenue of Brazil",
  subtitulo:
    "Results of an empirical study of the normative acts issued by the Federal Revenue of Brazil (1988–2023).",
  voltar: "Back to Apps",
  carregando: "Loading data and charts…",
  erroCarregar:
    "Could not load the data or the charting library. Check your connection and reload the page.",

  abas: {
    apresentacao: "Overview",
    tamanho: "Size of normative acts",
    interacao: "Interactions between acts",
    conteudo: "Content of acts",
  },

  controles: {
    periodo: "Time period",
    anoInicial: "Start year",
    anoFinal: "End year",
    tipos: "Show act types",
    scores: "Show partial scores",
    tema: "Topic",
  },

  tipos: {
    portarias: "Ordinances",
    instrucoes: "Normative Instructions",
    resolucoes: "Resolutions",
    outros: "Other normative acts",
  },

  eixoAno: "Year",
  tendencia: "Linear trend",
  notaTendencia:
    "Dashed line: linear trend (least squares), with the 95% confidence interval in grey.",
  semDados: "No data for the selected period.",

  apresentacao: {
    rotulo: "About the research",
    titulo:
      "The Evolution of Normative Production of the Federal Revenue of Brazil: Empirical Analysis and Regulatory Implications",
    paragrafos: [
      `The data presented here are the results of a quantitative empirical study of the normative production of the Federal Revenue of Brazil (Receita Federal do Brasil – RFB) since the enactment of the Federal Constitution in 1988. The research gave rise to an <strong>${a(LINKS.artigo, "academic publication")}</strong> whose aim was to bring into the Brazilian public debate a topic that, despite its great importance for the country's economic development, had not yet been the subject of systematic scientific investigation.`,
      "Indeed, the growing complexity of federal tax administration is well known among professionals who deal with tax law on a daily basis. The increasing impact of the regulations issued by the RFB is also widely recognized by tax lawyers. However, there is currently no quantitative empirical research agenda in Brazilian academia devoted to the ongoing study of the RFB's normative production. The work presented here is a first attempt to address this gap. It proposes a methodology for measuring the evolution of the RFB's normative acts, including the size of this normative production, the interactions between normative acts, and the effects of these acts on obligations, penalties and legal deadlines (factors that may directly affect taxpayers).",
      "As expected, the results show that the RFB's normative production is growing and becoming increasingly complex. Not only does the RFB issue a growing number of normative acts each year, but its acts are also becoming longer. There is also a growing volume of interactions between acts: acts issued with increasing frequency and speed amend, or are amended by, other acts. Finally, using simple Natural Language Processing (NLP) techniques, we also found that the number of legal provisions dealing with penalties, obligations and legal deadlines is increasing.",
      "Taken together, these factors point to a normative activity with a growing impact on taxpayers and on society as a whole. Still, the research presented here can be improved in many respects, so as to deepen the academic understanding of the RFB's normative production. With the emergence of large language models, the text analysis techniques available to studies like this one are expanding rapidly. With this work we simply hope to provide a starting point, contributing to a field we consider promising and, we expect, prompting debate and constructive criticism on the subject.",
    ],
    nota: `<strong>Note:</strong> a detailed description of the methodology used in this research, as well as the code used to scrape and process the data, is available in the <strong>${a(LINKS.pesquisa, "research's public GitHub repository")}</strong>. The original version of this dashboard, built in R/Shiny, also has its <strong>${a(LINKS.dashboardShiny, "own repository")}</strong>.`,
  },

  tamanho: {
    titulo: "The growth of the RFB's normative production",
    paragrafos: [
      "The RFB's normative production has increased substantially over the years, both in the number of normative acts issued each year and in the average length of those acts, measured in words. When we break the data down by type, we see that the high total number of acts is mainly due to the rising number of ordinances (<em>portarias</em>) issued each year. As for the average length of acts, however, the largest increase occurred in the other types, such as normative instructions (<em>instruções normativas</em>) and resolutions (<em>resoluções</em>).",
      "But what does this growth in the RFB's normative production mean? The expansion of this body of regulations tends to result in: (1) greater complexity of tax regulation, as seen in the analysis of interactions between acts; and (2) greater impacts of this body of rules on taxpayers, as seen in the analysis of the content of the acts.",
    ],
    subabas: {
      numero: "Number of normative acts",
      extensao: "Average length of normative acts",
    },
    graficoNumero: {
      titulo: "Number of normative acts issued by the Federal Revenue of Brazil per year",
      eixoY: "Number of normative acts issued",
      total: "All acts",
    },
    graficoMedia: {
      titulo: "Average length of normative acts issued by the Federal Revenue of Brazil, by type",
      eixoY: "Number of words per normative act",
      total: "All acts (universe)",
    },
    graficoBox: {
      titulo: "Length of normative acts issued by the Federal Revenue of Brazil",
      eixoY: "Number of words per normative act",
      distribuicao: "Distribution",
      media: "Annual mean",
      nota: "For readability, the vertical axis extends to twice the largest annual third quartile; very long acts fall outside the visible area.",
    },
  },

  interacao: {
    titulo: "More rules mean more interactions between normative acts",
    paragrafos: [
      "A regulatory system with a high volume of rules tends to become increasingly complex. One possible proxy for this increase in complexity is the number of interactions between normative acts. Each normative act may amend the text of earlier acts (active modifications) or be amended by later acts (passive modifications). The RFB's portal provides information on these interactions, from which annual interaction scores were built. These scores were constructed by applying a logarithmic scale (base-10 log) to the annual sums of identified interactions**.",
      "The evolution of these scores over time shows the expected increase in the complexity of the regulatory system resulting from the RFB's growing normative production. The upward trend in active modifications throughout the period depicts rules that increasingly affect other normative acts. The rise in passive modifications is even more striking, given that older rules have had more time to be amended (since the data are grouped by the publication date of each act). The result therefore indicates a substantial reduction in the time it takes for new rules introduced into the system to be amended by other normative acts.",
    ],
    series: {
      total: "Interaction score (total)",
      passiva: "Passive modification score",
      ativa: "Active modification score",
    },
    grafico: {
      titulo: "Evolution of interaction levels between normative acts",
      eixoY: "Interaction score (log)",
    },
    nota: `** The logarithmic scale was used to build the scores in order to dampen fluctuations and give a clearer view of the trends in the time series. Since it is a monotonic transformation, applying the log function does not change the upward or downward trends in the data. Besides reducing annual variation, applying the log after summing the annual number of modifications also brings the total score close to the most relevant modification measure in each year. This makes it easy to see in which years the score is driven by passive or by active modifications. For more information on the methodology used in this analysis, see the <strong>${a(LINKS.pesquisa, "research's public repository")}</strong> or the methodology section of the accompanying <strong>${a(LINKS.artigo, "academic publication")}</strong>.`,
  },

  conteudo: {
    titulo: "More provisions on obligations, fines and deadlines",
    paragrafos: [
      "Using textual proxies, the data below seek to identify how often sensitive topics, capable of producing direct regulatory impacts on taxpayers, appear in the content of the RFB's rules. For this analysis, the search for mentions in the texts of normative acts was divided into three distinct areas: (i) provisions establishing duties and obligations; (ii) provisions dealing with fines and penalties; and (iii) provisions referring to legal deadlines. These three dimensions were chosen because they are associated with well-defined semantic fields and are common enough in tax regulation practice to yield an adequate volume of data from the corpus analyzed**.",
      "The results indicate a substantial increase in provisions, within normative acts, that establish duties and obligations, impose fines and penalties, or change legal deadlines. The data thus appear to confirm the initial hypothesis that the growth of the RFB's normative production may have substantial impacts on taxpayers and, more broadly, on Brazil's economic development.",
    ],
    opcoes: {
      comparacao: "Comparison of topics",
      dever: "Duties / obligations",
      pena: "Fines and penalties",
      prazo: "Changes to deadlines",
    },
    titulos: {
      comparacao: "Incidence of terms related to obligations, penalties and deadlines",
      dever: "Incidence of terms related to the establishment of duties / obligations",
      pena: "Incidence of terms related to the imposition of fines and penalties",
      prazo: "Incidence of terms related to the creation or change of deadlines",
    },
    facetas: {
      total: "Total incidence",
      media: "Annual means",
    },
    classes: {
      dever: "Duties and Obligations",
      pena: "Fines and Penalties",
      prazo: "Legal Deadlines",
    },
    eixoYComparacao: "Total incidence",
    nota: `** For the content analysis of normative acts, simple regular expressions were used to identify mentions of terms belonging to the semantic field of each topic. For rules on duties and obligations, we used variations of the terms “dever” (duty), “obrigação” (obligation), “responsabilidade” (responsibility), “arcar” (to bear) and “ônus” (burden). For rules on fines and penalties, we used variations of “multa” (fine), “pena” (penalty), “sanção” (sanction), “infração” (infringement) and “autuação” (tax assessment). Finally, for rules on legal deadlines, we used variations of “prazo” (deadline), “dias (úteis/corridos)” (business/calendar days), “prorrogação” (extension) and “de/da ciência” (from notification). All regular expressions built from these terms captured up to six adjacent terms, to prevent multiple counting. For more information on the methodology used in this analysis, see the <strong>${a(LINKS.pesquisa, "research's public repository")}</strong> or the methodology section of the accompanying <strong>${a(LINKS.artigo, "academic publication")}</strong>.`,
  },

  rodape: {
    autoria: "Dashboard by Lucas Thevenard",
    pesquisa: "Research repository",
    shiny: "Original version (R/Shiny)",
    artigo: "Article",
  },
};

/**
 * @param {"pt"|"en"} lang
 * @returns {typeof PT}
 */
export function getTexts(lang) {
  return lang === "en" ? EN : PT;
}
