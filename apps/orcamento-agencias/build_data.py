"""Gera data/orcamento.json a partir das planilhas da pesquisa
"Recursos em queda, obrigações em alta" (Regulação em Números, FGV Direito Rio).

Uso (requer pandas e openpyxl):
    python3 build_data.py <pasta pessoal_e_orcamento> data/orcamento.json

Entradas (pasta pessoal_e_orcamento do projeto):
- data_2025_08_11.xlsx: servidores por agência e situação funcional, despesas por
  agência e grupo de despesa, percentual de cargos vagos;
- data_2025_08_18.xlsx: despesa autorizada e executada (total) e despesa executada
  por agência, em R$ milhões de 2024 (IPCA), valores usados no relatório.

As despesas por grupo da planilha de 11/08 estão em outra base de preços (todos os
valores são proporcionais aos da planilha de 18/08, com fator constante). O script
estima esse fator, confere que é constante e converte tudo para R$ de 2024.
"""
import json, re, sys
import pandas as pd

SRC, OUT = sys.argv[1], sys.argv[2]
ANOS = list(range(2015, 2025))
COLS = [str(a) for a in ANOS]

x11 = pd.ExcelFile(f"{SRC}/data_2025_08_11.xlsx")
x18 = pd.ExcelFile(f"{SRC}/data_2025_08_18.xlsx")

def anos_como_texto(df):
    df.columns = [str(c).replace("y", "") if re.fullmatch(r"y?\d{4}", str(c)) else str(c) for c in df.columns]
    return df

# --- Despesas -------------------------------------------------------------------
desp = anos_como_texto(x11.parse("despesas"))
desp[COLS] = desp[COLS].fillna(0.0)
agencias = sorted(desp["Agência"].unique())

def grupo(prefixo):
    sel = desp[desp["Item"].str.startswith(prefixo)]
    return sel.groupby("Agência")[COLS].sum().reindex(agencias)

total = grupo("TOTAL")
obrig = grupo("1 - Despesa Primária Obrigatória")
discr = grupo("2 - Despesa Primária Discricionária")
ativos = grupo("1.1.20TP")

queda = anos_como_texto(x18.parse("queda_despesa_executada")).set_index("agencia")
ref = queda.loc[agencias, COLS]
razao = (total / ref).stack()
assert razao.max() - razao.min() < 1e-9, "fator de preços não é constante"
fator = float(1 / razao.mean())

assert ((obrig + discr - total).abs().max().max()) < 1e-6, "obrigatória + discricionária != total"

exec_disp = anos_como_texto(x18.parse("executada_disponivel")).set_index("tipo")
autorizada = exec_disp.loc["Despesa Autorizada", COLS].astype(float)
executada = exec_disp.loc["Despesa Executada", COLS].astype(float)
assert abs((total.sum() * fator - executada).abs().max()) < 1e-6

r3 = lambda s: [round(float(v), 3) for v in s]
despesa = {
    "autorizadaTotal": r3(autorizada),
    "agencias": {
        ag: {
            "total": r3(total.loc[ag] * fator),
            "pessoalAtivo": r3(ativos.loc[ag] * fator),
            "outrasObrigatorias": r3((obrig.loc[ag] - ativos.loc[ag]) * fator),
            "discricionarias": r3(discr.loc[ag] * fator),
        }
        for ag in agencias
    },
}

# --- Força de trabalho -----------------------------------------------------------
serv = anos_como_texto(x11.parse("servidores_por_agencia_e_funcao"))

def categoria(item):
    if item.startswith("1.2.1"): return "vinculada"
    if item.startswith("1.2.2"): return "descentralizado"
    if item.startswith("1.2.3"): return "provisorio"
    if item.startswith("1.2.4"): return "requisitados"
    if item.startswith("2."): return "temporarios"
    if item.startswith("3."): return "semVinculo"
    if item.startswith("4."): return "total"
    return None

serv["cat"] = serv["Item"].map(categoria)
serv = serv.dropna(subset=["cat"])
PARTES = ["vinculada", "descentralizado", "provisorio", "requisitados", "temporarios", "semVinculo"]
forca = {}
dif_max = 0.0
for ag in agencias:
    g = serv[serv["Agência"] == ag].groupby("cat")[COLS].sum().reindex(PARTES + ["total"]).fillna(0)
    dif = float((g.loc[PARTES].sum() - g.loc["total"]).abs().max())
    dif_max = max(dif_max, dif)
    # A planilha arredonda cada categoria; a soma pode diferir do total em poucas unidades.
    assert dif <= 3, f"categorias != total em {ag} ({dif})"
    forca[ag] = {k: [round(float(v), 2) for v in g.loc[k]] for k in PARTES + ["total"]}

# --- Cargos vagos ------------------------------------------------------------------
vag = anos_como_texto(x11.parse("cargos_vagos")).set_index("Agencia")
vacancia = {ag: [round(float(v), 6) for v in vag.loc[ag, COLS]] for ag in agencias + ["TOTAL"]}

out = {
    "meta": {
        "anos": ANOS,
        "agencias": agencias,
        "moeda": "R$ milhões de 2024 (IPCA)",
        "fonte": "Regulação em Números (FGV Direito Rio): Relatórios Anuais de Gestão das agências e Siga Brasil.",
    },
    "despesa": despesa,
    "forca": forca,
    "vacancia": vacancia,
}
with open(OUT, "w", encoding="utf-8") as fh:
    json.dump(out, fh, ensure_ascii=False, separators=(",", ":"))

tot_exec = total.sum() * fator
tot_forca = sum(pd.Series(forca[a]["total"], index=COLS) for a in agencias)
print("fator de preços (11/08 -> R$ 2024):", round(fator, 6))
print("executada 2015/2024:", round(tot_exec["2015"], 1), round(tot_exec["2024"], 1))
print("força 2015/2024:", round(tot_forca["2015"]), round(tot_forca["2024"]))
print("maior diferença entre soma das categorias e total (servidores):", dif_max)
