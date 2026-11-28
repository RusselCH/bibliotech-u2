# Política de ramas y revisión · BiblioTech

## Ramas (Git Flow)

| Rama | Propósito | Quién escribe |
|---|---|---|
| `main` | Código en producción. Cada integración dispara el despliegue (cd.yml). | Solo por pull request desde `develop` (release). **Protegida.** |
| `develop` | Integración de funcionalidades terminadas. | Solo por pull request desde `feature/*`. |
| `feature/<tema>` | Una mejora concreta (p. ej. `feature/contenedores`). Nace de `develop`. | El autor. |

## Reglas

1. Nadie hace push directo a `main`: la rama tiene protección que exige pull request y que el check **CI** esté en verde.
2. Todo cambio entra por pull request con descripción (qué, por qué, cómo se probó).
3. Un PR solo se integra si el pipeline CI (backend, frontend, sistema y quality gate de SonarCloud) termina en verde.
4. Las ramas `feature/*` se eliminan después de integrarse.
5. Las versiones se marcan con etiquetas semánticas `vMAJOR.MINOR.PATCH` sobre `main`.

## Criterios de revisión de un PR

- [ ] El pipeline CI está en verde (pruebas de la Unidad 1 + cobertura ≥ 80 %).
- [ ] SonarCloud: quality gate aprobado, sin bugs ni vulnerabilidades nuevas.
- [ ] No hay contraseñas, tokens ni `.env` en el diff (solo `.env.example`).
- [ ] El cambio está documentado (README o docs/) y los nombres son claros.
- [ ] Si toca la API, Postman/Newman sigue pasando.

> Trabajo individual: GitHub no permite aprobar el propio PR, por lo que la revisión se registra con comentarios en el PR y la regla de protección exige el check de CI en lugar de una aprobación.
