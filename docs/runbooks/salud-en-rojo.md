# Runbook — "Constructora — salud" en rojo

**Alerta:** el monitor `Constructora — salud` (Uptime Kuma, `GET /api/health` cada 60 s, 2 reintentos) pasó a rojo.
**Quién lo atiende:** soporte N2 (operación del servidor). **Prioridad inicial:** P1 si la API no responde.
**Tiempo objetivo:** primera acción en 30 minutos en horario de atención.

Todos los comandos se ejecutan en el servidor, en la carpeta del proyecto (`/opt/constructora`).

## 1. Verifica

```bash
docker compose -f deploy/compose.prod.yaml --env-file .env ps
curl -s -w " HTTP %{http_code}\n" http://127.0.0.1:8000/api/health
```

| Lo que ves | Caso |
|---|---|
| `api` sin aparecer o en `Exited` | **A. API detenida** |
| `db` sin aparecer o en `Exited`; `/api/health` da `503` y `"db":"no disponible"` | **B. Base detenida** |
| Ambos `healthy` pero el monitor sigue rojo | **D. Problema de red o del monitor** |
| En `despliegues.log` hay un despliegue en los últimos minutos | **C. Versión recién desplegada** |

```bash
tail -5 despliegues.log
```

## 2. Acciones

### A. API detenida

1. Mira por qué cayó: `docker compose -f deploy/compose.prod.yaml --env-file .env logs --since 15m api | tail -30`
2. Si el error es `ERROR DE CONFIGURACIÓN: faltan variables`, revisa `.env` (permisos 600) y completa lo que falte.
3. Levántala: `docker compose -f deploy/compose.prod.yaml --env-file .env up -d --wait api`
4. **Resultado esperado:** el servicio queda `healthy` y `/api/health` responde `200` con `"status":"ok"`.

### B. Base detenida

1. Revisa el disco: `df -h /` (si está al 100 %, libera espacio antes de seguir: respaldos viejos en `respaldos/`, `docker system df`).
2. Levántala: `docker compose -f deploy/compose.prod.yaml --env-file .env up -d --wait db`
3. Mira sus logs por errores: `docker compose -f deploy/compose.prod.yaml --env-file .env logs --since 15m db | tail -30`
4. La API se recupera sola cuando la base responde; si no, reinícala: `... up -d --wait api`.
5. **Resultado esperado:** `/api/health` responde `200`. Verifica los datos: `bash scripts/smoke-test.sh`.

### C. Versión recién desplegada que falla

1. `desplegar.sh` ya intenta volver solo a la versión anterior. Mira la última línea de `despliegues.log`:
   - `ROLLBACK: <versión> en servicio` → el servicio ya volvió; pasa al cierre y abre un reporte con la versión que falló.
   - `OK: <versión> en servicio` pero la salud está en rojo → haz el rollback a mano: `bash deploy/desplegar.sh <versión anterior>` (la anterior es la que aparece en la línea `inicio: A -> B`, es A).
2. **Resultado esperado:** `despliegues.log` termina en `OK: <versión anterior> en servicio` y la salud vuelve a verde.
3. Una migración ya aplicada **no** se deshace sola. Si el reporte menciona datos, escala a N3 antes de volver a desplegar.

### D. Ambos contenedores sanos pero el monitor en rojo

1. Revisa el monitor: ¿la máquina de Uptime Kuma tiene internet? ¿Cambió el dominio o el certificado HTTPS?
2. Desde otra red: `curl -s -w " HTTP %{http_code}\n" https://<dominio-publico>/api/health`.
3. Si responde `200` desde fuera, el problema está en el monitor: pausa y reanuda el monitor y revisa su configuración.

## 3. Escala

Pasa a **N3 (desarrollo)** si: la causa es un error de código, hay una migración con problemas, o no se resuelve en 60 minutos.
Al escalar escribe en el issue: qué alerta, desde cuándo, qué comprobaste (resultado de cada comando), versión en producción (`/api/version`) y a cuántas personas afecta.

## 4. Cierre

- [ ] `/api/health` responde `200` y el monitor volvió a verde (llega la alerta de recuperación).
- [ ] `bash scripts/smoke-test.sh` termina en `TODO EN VERDE`.
- [ ] Hay un issue con la causa y lo que se hizo. Si fue una falla de la versión, quedó etiquetado con su versión.
