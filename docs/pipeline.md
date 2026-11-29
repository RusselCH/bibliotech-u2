# Pipeline CI/CD de BiblioTech

```mermaid
flowchart LR
    dev[feature/*] -- PR --> develop
    develop -- PR de release --> main
    subgraph CI [ci.yml · cada push y PR]
      B[Backend<br/>mvn verify + JaCoCo 80%] --> S[Sistema<br/>docker compose + Newman]
      F[Frontend<br/>ng test + build] --> S
    end
    subgraph Q [SonarCloud]
      G[Quality Gate]
    end
    subgraph CD [cd.yml · main y tags v*.*.*]
      I[Imágenes a GHCR<br/>1.0.0 · 1.0 · latest · sha] --> V[Verificar URL HTTPS]
    end
    R[Render Blueprint<br/>autoDeploy desde main]
    dev --> CI
    develop --> CI
    CI --> Q
    main --> CD
    main --> R
    R --> V
```

| Etapa | Archivo | Disparador | Bloquea el merge |
|---|---|---|---|
| Pruebas backend (61) y cobertura | `.github/workflows/ci.yml` | push y PR | Sí (check requerido) |
| Pruebas frontend (22) y build | `.github/workflows/ci.yml` | push y PR | Sí |
| Contenedores + Newman | `.github/workflows/ci.yml` | push y PR | Sí |
| Análisis estático | SonarCloud (Automatic Analysis) | push y PR | Quality Gate |
| Imágenes versionadas | `.github/workflows/cd.yml` | push a `main`, tag `v*.*.*` | — |
| Despliegue | `render.yaml` | merge a `main` | — |
| Carga y dependencias | `.github/workflows/calidad.yml` | push a `main`, manual | — |
