#!/usr/bin/env bash
# Respaldo diario de la base del servidor, con latido para Uptime Kuma.
# Uso (en la carpeta del proyecto):   bash scripts/respaldar.sh
# Programación sugerida (crontab del administrador, todos los días a las 2:00 a. m.):
#   0 2 * * * cd /opt/constructora && bash scripts/respaldar.sh >> respaldos/respaldar.log 2>&1
#
# El latido se envía SOLO al final y SOLO si el respaldo quedó con contenido: si el script falla
# antes, o no corre, Uptime Kuma no recibe nada y alerta ("No heartbeat in the time window").
# Conserva los últimos 7 respaldos diarios; los "antes-de-*.dump" de desplegar.sh no se tocan.
set -euo pipefail
cd "$(dirname "$0")/.."
COMPOSE="docker compose -f deploy/compose.prod.yaml --env-file .env"
. ./.env

mkdir -p respaldos
ARCHIVO="respaldos/diario-$(date +%Y%m%d-%H%M%S).dump"
$COMPOSE exec -T db pg_dump -U "$POSTGRES_USER" -Fc "$POSTGRES_DB" > "$ARCHIVO"
[ -s "$ARCHIVO" ] || { echo "El respaldo quedó vacío." >&2; exit 1; }
echo "$(date -Is) respaldo: $ARCHIVO ($(du -h "$ARCHIVO" | cut -f1))"

ls -1t respaldos/diario-*.dump 2>/dev/null | tail -n +8 | xargs -r rm -f

if [ -n "${URL_LATIDO:-}" ]; then
  curl -fsS --max-time 10 "$URL_LATIDO" > /dev/null && echo "latido enviado"
fi
