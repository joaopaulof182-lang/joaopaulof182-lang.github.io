from pathlib import Path
import json, os, sys

out = Path("audit-results")
out.mkdir(exist_ok=True)
targets = {"performance":95,"accessibility":95,"best-practices":95,"seo":100}
names = ["home-mobile","home-desktop","artigo-mobile","laboratorio-mobile","governanca-mobile"]
if os.environ.get("GITHUB_EVENT_NAME") != "push": names.append("site-publico-mobile")
lines = ["# Auditoria de qualidade — Inteligência Digital", "", f"Commit: {os.environ.get('GITHUB_SHA','local')}", "", "## Lighthouse (laboratório)", "", "| Página | Desempenho | Acessibilidade | Boas práticas | SEO | LCP (ms) | CLS | TBT (ms) |", "|---|---:|---:|---:|---:|---:|---:|---:|"]
warnings = []
errors = []
for name in names:
    files = sorted(out.glob(name+"*.json"))
    if not files:
        errors.append(f"{name}: relatório ausente")
        continue
    try:
        data = json.loads(files[0].read_text(encoding="utf-8"))
        if data.get("runtimeError"): raise ValueError(str(data["runtimeError"]))
        scores = {k: round(data["categories"][k]["score"] * 100) for k in targets}
        for k, score in scores.items():
            if score < targets[k]: warnings.append(f"{name}: {k} {score}, meta {targets[k]}")
        audits = data["audits"]
        def metric(key, digits=0):
            value = audits.get(key, {}).get("numericValue")
            return "—" if value is None else f"{value:.{digits}f}"
        lines.append("| " + name + " | " + " | ".join(map(str,scores.values())) + " | " + " | ".join([metric("largest-contentful-paint"),metric("cumulative-layout-shift",3),metric("total-blocking-time")]) + " |")
    except Exception as exc:
        errors.append(f"{name}: {exc}")
lines += ["", "INP exige dados de interações reais; TBT é uma métrica de laboratório, não INP. Pontuações podem variar.", "", "## Verificação estática"]
try:
    s = json.loads((out/"static.json").read_text(encoding="utf-8"))
    lines.append(f"{len(s['pages'])} páginas verificadas; {len(s['issues'])} ocorrências.")
    for item in s["issues"]:
        message = f"{item['page']} — {item['check']}: {item['detail']}"
        (errors if item["severity"]=="erro" else warnings).append(message)
except Exception as exc: errors.append(f"Auditoria estática indisponível: {exc}")
for title, items in [("Erros e verificações incompletas",errors),("Avisos e metas não atingidas",warnings)]:
    lines += ["",f"## {title}"]
    lines += ["- "+m.replace("\n"," ") for m in items] or ["- Nenhum"]
lines += ["", "Relatórios HTML/JSON disponíveis nos artefatos por 14 dias. Testes automatizados não certificam conformidade WCAG nem substituem testes manuais. A publicação do portal é independente desta rotina."]
result = "\n".join(lines)+"\n"
(out/"resumo.md").write_text(result,encoding="utf-8")
if os.environ.get("GITHUB_STEP_SUMMARY"):
    with open(os.environ["GITHUB_STEP_SUMMARY"],"a",encoding="utf-8") as f: f.write(result)
print(result)
for w in warnings: print("::warning::"+w.replace("\n"," "))
sys.exit(1 if errors else 0)
