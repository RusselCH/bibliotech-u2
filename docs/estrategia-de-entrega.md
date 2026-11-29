# Estrategia de entrega · BiblioTech

## Elección: blue-green

BiblioTech lo usan cientos de estudiantes en momentos concretos (inicio de clases, préstamos de la mañana).
Interesa que una versión nueva entre **de golpe y sin mezclar versiones**, y poder **volver atrás en segundos**:

| Estrategia | ¿Por qué sí / no para BiblioTech? |
|---|---|
| Rolling | Mezcla 1.0.0 y 1.0.1 durante la actualización; con un solo contenedor gratuito no hay réplicas que rotar. |
| **Blue-green** | Dos entornos completos; el tráfico pasa de *blue* (actual) a *green* (nuevo) en un solo cambio y se revierte igual de rápido. **Elegida.** |
| Canary | Útil con mucho tráfico y métricas por versión; exige enrutamiento por porcentaje que el plan gratuito no ofrece. |

## Cómo se aplica

- Cada integración en `main` publica `ghcr.io/russelch/bibliotech-{backend,frontend}:latest` y `:sha-<commit>`;
  una etiqueta `vX.Y.Z` publica además `:X.Y.Z` (versionado semántico).
- **Blue** = versión en servicio; **green** = misma infraestructura con la imagen nueva.
  En Render (`render.yaml`), cada integración en `main` construye el contenedor nuevo (*green*) mientras el anterior (*blue*)
  sigue atendiendo, y **solo cambia el tráfico cuando el health check responde** (`/api/libros`); si el nuevo falla, blue sigue en servicio.
- La base de datos es compartida: los cambios de esquema deben ser compatibles hacia atrás (agregar columnas, nunca borrar en el mismo release).

## Rollback

1. **Inmediato (segundos):** Render → servicio `bibliotech-api` / `bibliotech-web` → *Events* → deploy anterior en verde → **Rollback**. El tráfico vuelve a la versión anterior sin reconstruir nada (es el "volver a blue").
2. **En Git:** `git revert` del merge en `main` mediante PR; Render vuelve a desplegar automáticamente esa versión.
3. **Local / otra máquina:** `docker pull ghcr.io/russelch/bibliotech-backend:1.0.0` (y frontend) y `VERSION=1.0.0 docker compose up -d`.
4. Verificar `https://<frontend>/api/libros` y la pantalla de préstamos; luego corregir en `feature/*` y publicar `v1.0.1`.
