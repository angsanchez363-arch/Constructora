# Runbook — Alerta "Respaldo diario" (sin latido)

**Alerta:** el monitor `Respaldo diario` (Uptime Kuma, tipo *Push*, ventana de 25 h) no recibió latido: el respaldo de anoche no terminó bien o no corrió.
**Quién lo atiende:** soporte N2 (operación del servidor). **Prioridad inicial:** P2 (sin respaldo reciente, el servicio sigue funcionando; si pasa más de un día, sube a P1).
**Tiempo objetivo:** primera acción el mismo día hábil.

Todos los comandos se ejecutan en el servidor, en la carpeta del proyecto (`/opt/constructora`).

## 1. Verifica

```bash
ls -lt respaldos | head -5
tail -20 respaldos/respaldar.log
crontab -l | grep respaldar
```

| Lo que ves | Caso |
|---|---|
| `crontab -l` no muestra `respaldar.sh` | **A. Tarea programada ausente** |
| `respaldar.log` muestra un error de Docker o de `pg_dump` | **B. El respaldo falló** |
| `respaldar.log` dice `latido enviado` pero Uptime Kuma sigue en rojo | **C. El latido no llega** |

## 2. Acciones

### A. Tarea programada ausente

1. Edita el crontab del administrador: `crontab -e`.
2. Agrega: `0 2 * * * cd /opt/constructora && bash scripts/respaldar.sh >> respaldos/respaldar.log 2>&1`
3. Corre el respaldo ahora: `bash scripts/respaldar.sh`.
4. **Resultado esperado:** aparece un archivo nuevo `respaldos/diario-*.dump` y el log dice `latido enviado`.

### B. El respaldo falló

1. Si el error es `no space left on device`: `df -h /`; libera espacio (respaldos antiguos, `docker system prune` solo de lo que no se usa) y repite.
2. Si dice que el contenedor `db` no está corriendo: sigue el runbook [`salud-en-rojo.md`](salud-en-rojo.md), caso B.
3. Si el archivo `.dump` quedó vacío (`ls -l`), bórralo y repite: `bash scripts/respaldar.sh`.
4. **Resultado esperado:** archivo `diario-*.dump` con tamaño mayor a cero y `latido enviado` en la salida.

### C. El latido no llega

1. Comprueba que `URL_LATIDO` esté definida en `.env` (entre comillas simples, con el token del monitor).
2. Prueba el latido a mano: `. ./.env && curl -fsS "$URL_LATIDO"`.
3. Si falla, confirma que el servidor llega a la máquina de Uptime Kuma (`curl -I <dirección de kuma>:3001`) y que el token es el del monitor correcto.
4. **Resultado esperado:** el monitor `Respaldo diario` vuelve a verde.

## 3. Comprueba que el respaldo sirve

Una vez al mes (calendario de mantenimiento) restaura el último respaldo en una base de prueba:

```bash
docker compose -f deploy/compose.prod.yaml --env-file .env exec -T db \
  pg_restore --list /respaldos/$(ls -t respaldos | grep ^diario | head -1) | head
```

Si `pg_restore --list` falla, el archivo está dañado: repite el respaldo.

## 4. Escala

Pasa a **N3** si el respaldo falla por una causa que no está en esta lista (por ejemplo, un error de `pg_dump` sobre los datos) o si pasaron 48 horas sin respaldo.

## 5. Cierre

- [ ] Existe un `respaldos/diario-*.dump` de las últimas 24 horas con tamaño mayor a cero.
- [ ] El monitor `Respaldo diario` está en verde.
- [ ] Queda un issue con la causa y la acción tomada.
