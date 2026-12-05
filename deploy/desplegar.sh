#!/usr/bin/env bash
# Despliegue "pull" en el servidor: trae una versión publicada en el registro, respalda la base,
# aplica las migraciones, cambia la API y la verifica. Si la verificación falla, vuelve sola
# a la versión anterior.
#
# Uso (en el servidor, en la carpeta del proyecto: junto a deploy/, scripts/ y .env):
#   bash deploy/desplegar.sh 1.2.0      # desplegar una versión
#   bash deploy/desplegar.sh 1.1.0      # rollback manual = desplegar la versión anterior
#
# Lee de .env: APP_VERSION (la versión actual; este script la reescribe), IMAGEN, POSTGRES_USER,
# POSTGRES_DB y URL_APP (dónde correr la prueba de humo).
# Deja el historial en despliegues.log y los respaldos previos en respaldos/.

set -euo pipefail
cd "$(dirname "$0")/.."

NUEVA="${1:?Uso: bash deploy/desplegar.sh <versión>, por ejemplo 1.2.0}"
NUEVA="${NUEVA#v}"
COMPOSE="docker compose -f deploy/compose.prod.yaml --env-file .env"

# Sin exportar: Compose lee .env por su cuenta. Exportar APP_VERSION aquí la fijaría en la
# versión anterior aunque el script cambie el archivo.
. ./.env
ANTERIOR="$APP_VERSION"
URL="${URL_APP:-http://127.0.0.1:8000}"

registrar() { echo "$(date -Is) $*" | tee -a despliegues.log; }
usar_version() { sed -i "s/^APP_VERSION=.*/APP_VERSION=$1/" .env; }

registrar "inicio: $ANTERIOR -> $NUEVA"
trap 'registrar "FALLO antes del cambio: $ANTERIOR sigue en servicio"' ERR

# 1. Traer la imagen. Si la versión no existe en el registro, se detiene aquí sin tocar nada.
APP_VERSION="$NUEVA" $COMPOSE pull api

# 2. La base debe estar arriba, y se respalda antes de cambiar nada.
$COMPOSE up -d --wait db
mkdir -p respaldos
ARCHIVO="respaldos/antes-de-$NUEVA-$(date +%Y%m%d-%H%M%S).dump"
$COMPOSE exec -T db pg_dump -U "$POSTGRES_USER" -Fc "$POSTGRES_DB" > "$ARCHIVO"
[ -s "$ARCHIVO" ] || { echo "El respaldo quedó vacío: no se continúa." >&2; exit 1; }
registrar "respaldo: $ARCHIVO"

# 3. Migraciones con la versión nueva, mientras la anterior sigue atendiendo.
#    Si fallan, el script se detiene y la versión anterior sigue en servicio.
APP_VERSION="$NUEVA" $COMPOSE run --rm --no-deps api node src/migrate.js

# 4. Cambiar la API y verificar. Si algo falla, rollback automático.
trap - ERR
usar_version "$NUEVA"
if $COMPOSE up -d --no-build --wait api \
   && bash scripts/smoke-test.sh "$URL" \
   && curl -fsS "$URL/api/version" | grep -q "\"$NUEVA\""; then
  registrar "OK: $NUEVA en servicio"
else
  registrar "FALLO: $NUEVA no pasó la verificación, volviendo a $ANTERIOR"
  usar_version "$ANTERIOR"
  $COMPOSE up -d --no-build --wait api
  registrar "ROLLBACK: $ANTERIOR en servicio"
  exit 1
fi
