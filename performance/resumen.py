"""Resume los .jtl de JMeter: promedio, P95, throughput y % de error, contra los umbrales del curso."""
import csv, glob, os, sys

UMBRAL_PROM, UMBRAL_P95, UMBRAL_ERR = 500, 1000, 1.0
carpeta = sys.argv[1] if len(sys.argv) > 1 else "resultados"

def p95(valores):
    v = sorted(valores)
    return v[max(0, int(round(0.95 * len(v))) - 1)] if v else 0

print("### Rendimiento (JMeter)\n")
print("| Usuarios | Petición | Muestras | Promedio (ms) | P95 (ms) | Throughput (req/s) | Error % | ¿Pasa? |")
print("|---|---|---|---|---|---|---|---|")
for jtl in sorted(glob.glob(os.path.join(carpeta, "carga-*.jtl")), key=lambda f: int(f.split("-")[-1].split(".")[0])):
    usuarios = jtl.split("-")[-1].split(".")[0]
    filas = [f for f in csv.DictReader(open(jtl)) if not f["label"].startswith("Setup")]
    grupos = {"TOTAL": filas}
    for f in filas:
        grupos.setdefault(f["label"], []).append(f)
    for etiqueta, g in sorted(grupos.items(), key=lambda kv: (kv[0] == "TOTAL", kv[0])):
        t = [int(f["elapsed"]) for f in g]
        ts = [int(f["timeStamp"]) for f in g]
        dur = (max(ts) - min(ts)) / 1000 or 1
        err = 100 * sum(f["success"] != "true" for f in g) / len(g)
        prom = sum(t) / len(t)
        pasa = prom < UMBRAL_PROM and p95(t) < UMBRAL_P95 and err < UMBRAL_ERR
        print(f"| {usuarios} | {etiqueta} | {len(g)} | {prom:.0f} | {p95(t)} | {len(g)/dur:.1f} | {err:.2f} | {'✅' if pasa else '❌'} |")
cons = os.path.join(carpeta, "consistencia.txt")
if os.path.exists(cons):
    print("\n**Consistencia de ejemplares tras la carga:**\n")
    for linea in open(cons):
        print(f"- {linea.strip()}")
