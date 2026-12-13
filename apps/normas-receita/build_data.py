"""Converte os .rds do dashboard Shiny em um JSON compacto para o app JS.

Uso (requer pandas e pyreadr):
    python3 build_data.py <pasta data_input do repo Shiny> data/receita.json

Replica a preparação de R/data_resources.R:
- normas_select: ano extraído de `data`, 1988 <= ano <= 2023
- tipo resumido pelas mesmas regras de str_detect (portaria / instrução.+normativa / resolução / outros)
- contagens por ato de trechos 'dever', 'pena' e 'prazo' (content_table)
- ca_table e mod_relacional, filtradas para 1988-2023
"""
import json, re, sys
import pyreadr, pandas as pd

SRC, OUT = sys.argv[1], sys.argv[2]
ANO_MIN, ANO_MAX = 1988, 2023

s = pyreadr.read_r(f"{SRC}/select_database.rds")[None]
s["ano"] = s["data"].str.extract(r"(\d{4})")[0].astype(int)
s = s[(s.ano >= ANO_MIN) & (s.ano <= ANO_MAX)].copy()

def tipo_resumido(t):
    t = t.lower()
    if "portaria" in t: return 0
    if re.search(r"instrução.+normativa", t): return 1
    if "resolução" in t: return 2
    return 3
s["tipo_idx"] = s["tipo"].map(tipo_resumido)
s["palavras"] = pd.to_numeric(s["palavras"], errors="coerce")

c = pyreadr.read_r(f"{SRC}/content_table.rds")[None]
counts = c.groupby(["id", "type"]).size().unstack(fill_value=0)
for k in ["dever", "pena", "prazo"]:
    s[k] = s["id"].map(counts[k]).fillna(0).astype(int)

s = s.sort_values(["ano", "id"])

def ints(col):
    return [None if pd.isna(v) else int(v) for v in s[col]]

ca = pyreadr.read_r(f"{SRC}/ca_table.rds")[None]
ca["ano"] = ca["ano"].astype(int)
ca = ca[(ca.ano >= ANO_MIN) & (ca.ano <= ANO_MAX)].sort_values(["type", "ano"])

m = pyreadr.read_r(f"{SRC}/mod_relacional.rds")[None]
m = m[(m.ano >= ANO_MIN) & (m.ano <= ANO_MAX)].sort_values("ano")

r6 = lambda xs: [round(float(x), 6) for x in xs]
out = {
    "meta": {
        "anoMin": ANO_MIN, "anoMax": ANO_MAX,
        "tipos": ["portarias", "instrucoes", "resolucoes", "outros"],
        "nota": "Gerado a partir dos .rds do dashboard Shiny (lthevenard/dashboard_prod_normativa_da_receita).",
    },
    "atos": {
        "ano": [int(a) - ANO_MIN for a in s["ano"]],  # deslocamento a partir de anoMin
        "tipo": ints("tipo_idx"),
        "palavras": ints("palavras"),
        "dever": ints("dever"),
        "pena": ints("pena"),
        "prazo": ints("prazo"),
    },
    "temas": {
        t: {"ano": [int(a) for a in g["ano"]], "N": [int(n) for n in g["N"]]}
        for t, g in ca.groupby("type")
    },
    "interacoes": {
        "ano": [int(a) for a in m["ano"]],
        "total": r6(m["interacoes_total"]),
        "passiva": r6(m["mod_passiva"]),
        "ativa": r6(m["mod_ativa"]),
    },
}
with open(OUT, "w", encoding="utf-8") as fh:
    json.dump(out, fh, ensure_ascii=False, separators=(",", ":"))
print("atos:", len(s), "| temas:", {k: len(v["ano"]) for k, v in out["temas"].items()}, "| interacoes:", len(m))
