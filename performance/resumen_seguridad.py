"""Tabla de hallazgos de Trivy (backend) y npm audit (frontend)."""
import json, sys

print("### Seguridad: dependencias\n")
try:
    datos = json.load(open(sys.argv[1]))
    vulns = [v for r in datos.get("Results", []) for v in (r.get("Vulnerabilities") or [])]
    print(f"**Backend (Trivy):** {len(vulns)} vulnerabilidades\n")
    if vulns:
        print("| Severidad | CVE | Paquete | Instalada | Corregida en |")
        print("|---|---|---|---|---|")
        orden = {"CRITICAL": 0, "HIGH": 1, "MEDIUM": 2, "LOW": 3}
        for v in sorted(vulns, key=lambda v: orden.get(v.get("Severity"), 9)):
            print(f"| {v.get('Severity')} | {v.get('VulnerabilityID')} | {v.get('PkgName')} | "
                  f"{v.get('InstalledVersion')} | {v.get('FixedVersion') or '-'} |")
except Exception as e:  # el resumen nunca debe romper el pipeline
    print(f"No se pudo leer el reporte de Trivy: {e}")
try:
    audit = json.load(open(sys.argv[2]))
    meta = audit.get("metadata", {}).get("vulnerabilities", {})
    print(f"\n**Frontend (npm audit, dependencias de producción):** {meta}")
except Exception as e:
    print(f"\nNo se pudo leer npm audit: {e}")
