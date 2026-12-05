# Entregable S07 — Pipeline de Despliegue y Monitoreo

| Campo | Valor |
|---|---|
| Proyecto | Constructora Cimientos (app React Native + API `server/`) |
| Equipo | _completar_ |
| Versión del software | 1.0.0 |
| Fecha | _completar_ |

> ⚠️ **Qué está hecho y qué falta.** Los archivos del pipeline, del despliegue y del monitoreo ya están en el repositorio (secciones 8.1, 8.2, 8.4 y 8.5). Las **evidencias de ejecución** (8.3, la alerta real de 8.5 y el `despliegues.log`) solo existen cuando lo ejecutas en GitHub y en tu servidor: están marcadas `PENDIENTE`. No las inventes.

---

## 8.1 Pipeline

```
 git push / pull request ──► CI ──► check "prueba-de-humo" ──► (regla de main) ──► fusionar
                                         │ falla: no se puede fusionar
 git tag vX.Y.Z + push ──► Release
        publicar:  construir imagen ─► levantar y probar (la MISMA imagen) ─► publicar en GHCR
        desplegar: (ambiente produccion) verificar imagen ─► Render ─► esperar versión ─► prueba de humo
                                         │ falla: la versión queda publicada pero no verificada → rollback
 Actions > Release > Run workflow (versión) ──► desplegar sin reconstruir  (= rollback)
```

| Workflow | Evento | Etapas | Resultado |
|---|---|---|---|
| `ci.yml` (job `prueba-de-humo`) | push a `main`, pull request | construir API + PostgreSQL con `deploy/compose.prod.yaml` → `scripts/smoke-test.sh` | check `prueba-de-humo` |
| `ci.yml` (job `tipos-app`) | push a `main`, pull request | `npm ci` → `npx tsc --noEmit` | check `tipos-app` (no es el que exige `main`) |
| `release.yml` (job `publicar`) | etiqueta `vX.Y.Z` | construir con `APP_VERSION` → probar la imagen construida → publicar en GHCR | `ghcr.io/<usuario>/constructora-api:X.Y.Z` |
| `release.yml` (job `desplegar`) | tras `publicar`, o `workflow_dispatch` con la versión | verificar imagen en GHCR → pedir despliegue a Render → esperar `/api/version` → prueba de humo | versión X.Y.Z en producción, verificada |

Enlaces a los workflows: [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) · [`.github/workflows/release.yml`](../.github/workflows/release.yml) · blueprint de Render: [`deploy/render.yaml`](../deploy/render.yaml)

Reglas de protección (se configuran en GitHub; **PENDIENTE de configurar y capturar**):

| Regla | Configuración |
|---|---|
| Rama `main` | Pull request obligatorio; check `prueba-de-humo` obligatorio |
| Ambiente `produccion` | Revisores: _completar (rol, no nombre)_ |
| Etiquetas | Ruleset que limita quién puede crear etiquetas `v*.*.*` (_completar: quiénes_) |

**¿Qué pasa si alguien etiqueta un commit que no pasó por `main`?** `release.yml` igualmente construye y prueba esa imagen con la prueba de humo, pero el commit no tuvo revisión. Por eso las etiquetas se restringen a quienes pueden fusionar en `main` y el ambiente `produccion` pide un revisor antes de desplegar.

## 8.2 Secretos y variables del pipeline

| Nombre | Tipo | Ámbito | Para qué | Quién lo rota |
|---|---|---|---|---|
| `RENDER_DEPLOY_HOOK_URL` | Secreto | Ambiente `produccion` | Pedir el despliegue a Render | _completar (rol)_ |
| `PRODUCCION_URL` | Variable | Ambiente `produccion` | Dirección pública de la API para verificar | No es secreto |
| `GITHUB_TOKEN` | Automático | Cada ejecución | Publicar en GHCR y leer el repositorio | GitHub (por ejecución) |
| `DATABASE_URL` | Secreto | Panel de Render | Conexión a la base en la nube (Neon/Supabase) | _completar (rol)_ |
| `DATABASE_URL`, `POSTGRES_PASSWORD` | Secreto | `.env` del servidor (permisos 600) | Conexión y clave de PostgreSQL local | _completar (rol)_ |
| `URL_LATIDO` | Secreto | `.env` del servidor | Latido del respaldo hacia Uptime Kuma | _completar (rol)_ |

Ningún secreto está en los workflows ni en el repositorio: `.env` está en `.gitignore` y `.env.example` solo trae valores ficticios.

## 8.3 Evidencia de ejecución

> **PENDIENTE:** completa esta tabla con los enlaces reales a las ejecuciones de la pestaña **Actions**.

| Evento | Enlace a la ejecución | Duración | Resultado |
|---|---|---|---|
| Pull request con regresión (p. ej. cambiar el `201` de `POST /api/materiales` por `200` en `server/src/index.js`) | | | Esperado: rechazado, con una línea `FALLO POST /api/materiales debía dar 201` |
| Liberación `v1.0.0` (solo `git tag` + `git push`) | | | |
| Rollback a una versión anterior (`Run workflow`) | | | |

## 8.4 Procedimiento de despliegue y rollback

### En la nube

1. Crear la etiqueta desde `main` ya verde: `git tag v1.1.0 && git push origin v1.1.0`.
2. En **Actions → Release**, aprobar el despliegue si el ambiente `produccion` pide revisor.
3. Esperar a que `desplegar` termine en verde (la prueba de humo corre contra `PRODUCCION_URL`).
4. **Rollback:** **Actions → Release → Run workflow**, escribir la versión anterior (sin la `v`). No reconstruye nada: vuelve a desplegar la imagen que ya está en GHCR.

### En el servidor

`deploy/desplegar.sh` vive en el repositorio clonado en el servidor (`/opt/constructora`) y lo ejecuta el **administrador del servidor** (usuario con permiso para `docker`). Se entera de una versión nueva por el aviso de **Actions** (correo o canal de alertas del equipo) cuando `release.yml` termina en verde.

```bash
cd /opt/constructora
bash deploy/desplegar.sh 1.1.0      # desplegar
bash deploy/desplegar.sh 1.0.0      # rollback manual = desplegar la versión anterior
```

Qué hace, en orden: trae la imagen del registro (si no existe, se detiene sin tocar nada) → levanta la base y hace un respaldo `respaldos/antes-de-<versión>-*.dump` → aplica migraciones con la versión nueva → cambia la API → corre la prueba de humo y comprueba `/api/version` → si algo falla, vuelve solo a la versión anterior. Todo queda en `despliegues.log`.

Requisito en el `.env` del servidor: `IMAGEN=ghcr.io/<usuario-en-minúsculas>/constructora-api`, `APP_VERSION=<versión actual>` y `URL_APP` (ver `.env.example`).

```
<!-- PENDIENTE: pega aquí el fragmento de despliegues.log de un despliegue exitoso y de uno detenido -->
```

### Migraciones compatibles hacia atrás

Regla del equipo: **expandir primero, contraer después.** Una migración nueva solo agrega (tablas o columnas con valor por defecto o que aceptan `NULL`); borrar o renombrar algo se hace en una versión posterior, cuando ninguna versión desplegada lo usa. Así la versión anterior sigue funcionando con el esquema nuevo y el rollback es posible.

Estado actual: las migraciones existentes (`001_esquema`, `002_datos_iniciales` en `server/src/migrate.js`) solo crean tablas e insertan datos; **ninguna impide volver a la versión anterior**. `desplegar.sh` no deshace migraciones: si una futura migración fuera destructiva, el rollback exige restaurar el respaldo `antes-de-<versión>-*.dump`.

## 8.5 Monitoreo

| Monitor | Tipo | Objetivo | Intervalo | Reintentos | Qué hace quien recibe la alerta |
|---|---|---|---|---|---|
| Constructora — salud | HTTP(s) | `/api/health` | 60 s | 2 | Runbook [`salud-en-rojo.md`](runbooks/salud-en-rojo.md) |
| Constructora — versión | HTTP(s) palabra clave | `/api/version`, palabra = versión desplegada | 60 s | 0 | Si no fue un despliegue anunciado, revisar `despliegues.log` y el runbook de salud, caso C |
| Respaldo diario | Push (latido) | Latido de `scripts/respaldar.sh` | 25 h | 0 | Runbook [`respaldo-no-corrio.md`](runbooks/respaldo-no-corrio.md) |

El monitor de salud revisa la base de datos (el endpoint responde `503` si PostgreSQL no contesta): detecta una base caída aunque la API siga viva.

| Campo | Valor |
|---|---|
| Dónde corre Uptime Kuma | Máquina distinta de la que vigila: `deploy/monitoreo/compose.yaml` (`docker compose -f deploy/monitoreo/compose.yaml up -d --wait`) · _completar: en qué máquina_ |
| Canal de alertas y quién lo lee | _completar (Telegram, Discord, Slack o correo) y rol que lo lee_ |
| Horario de atención de alertas | _completar_ |

Evidencia de una alerta y su recuperación:

```
<!-- PENDIENTE: pega aquí la captura o el texto de una alerta real y de su recuperación -->
```

---

## ✅ Checklist de cierre (S07)

- [ ] CI en verde y regla de `main` activa, con un *pull request* rechazado como evidencia
- [ ] Una versión liberada solo con una etiqueta, publicada y verificada en producción
- [ ] Rollback ejecutado y cronometrado
- [ ] Despliegue en el servidor con `desplegar.sh`, incluido un fallo detenido
- [ ] Monitores y canal de alertas, con una alerta real recibida y su recuperación
- [ ] Ningún secreto en el repositorio, los workflows ni el entregable
