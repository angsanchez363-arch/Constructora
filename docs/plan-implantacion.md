# 📘 Plan de Implantación — Constructora Cimientos

> Plan consolidado de la API (`server/`) y de la app móvil del proyecto. Es el único documento que
> sigue el equipo que instala en el simulacro cruzado. No contiene IPs, usuarios, contraseñas ni
> datos personales reales: donde hace falta un secreto, dice **cuál** es y **dónde** se guarda.
>
> Lo que **no** se ha ejecutado todavía está marcado `PENDIENTE`. No se rellena con datos
> inventados: sin la evidencia real, el plan no está listo para el simulacro (ver sección 10).

| Campo | Valor |
|---|---|
| Proyecto | Constructora Cimientos — app móvil (React Native + Expo) y API (`server/`, Node 22 + PostgreSQL 17) |
| Equipo | _completar_ |
| Versión del plan | 1.0 |
| Versión del software | 1.0.0 |
| Fecha | 2026-12 |

Registro de cambios del plan:

| Versión | Fecha | Cambios |
|---|---|---|
| 1.0 | 2026-12 | Consolidación de las secciones 1 a 9 y creación de la sección 10 |
| 1.1 | _pendiente_ | Correcciones del simulacro cruzado |

## Índice

1. [Ficha técnica y requisitos mínimos](#1-ficha-técnica-y-requisitos-mínimos)
2. [Plan de migración de datos](#2-plan-de-migración-de-datos)
3. [Plan de respaldo y restauración](#3-plan-de-respaldo-y-restauración)
4. [Hosting y dominio](#4-hosting-y-dominio)
5. [Plan de instalación](#5-plan-de-instalación)
6. [Configuración y verificación](#6-configuración-y-verificación)
7. [Seguridad, usuarios y permisos](#7-seguridad-usuarios-y-permisos)
8. [Pipeline de despliegue y monitoreo](#8-pipeline-de-despliegue-y-monitoreo)
9. [Mantenimiento, soporte y capacitación](#9-mantenimiento-soporte-y-capacitación)
10. [Aceptación y entrega](#10-aceptación-y-entrega)

---

## 1. Ficha técnica y requisitos mínimos

```
 Teléfono / navegador            Servidor propio (Docker Compose)                 Nube
 ┌──────────────────┐   HTTPS    ┌──────────────┐   ┌───────────────┐       ┌──────────────────────────┐
 │ App Expo (RN)    │ ─────────► │ Proxy inverso│──►│ API Node 22   │──────►│ Render (API) + Neon o    │
 │ EXPO_PUBLIC_API_ │            │ (PENDIENTE)  │   │ puerto 8000   │  pg   │ Supabase (PostgreSQL)    │
 │ URL → la API     │            └──────────────┘   └──────┬────────┘       └──────────────────────────┘
 └──────────────────┘                                      │ red interna
                                                    ┌──────▼────────┐
                                                    │ PostgreSQL 17 │ volumen `datos`
                                                    └───────────────┘
```

| Componente | Tecnología | Versión |
|---|---|---|
| App móvil | React Native 0.86 + Expo SDK 57, TanStack Query 5, Zustand | 1.0.0 |
| API | Node.js (módulo `http` + `pg`), imagen `constructora-api:<versión>` | Node 22 (`node:22-alpine`) |
| Base de datos | PostgreSQL (`postgres:17-alpine`) | 17 |
| Sistema operativo del servidor | Ubuntu Server LTS | 24.04 |
| Contenedores | Docker Engine + Compose v2 | Engine 24 o superior |
| Proxy inverso y HTTPS | _PENDIENTE: elegir (Caddy, Nginx…); el repositorio no incluye su configuración_ | — |

| Recurso | Mínimo (propuesto) |
|---|---|
| CPU | 1 núcleo |
| RAM | 1024 MB |
| Disco libre | 10 GB |
| Puertos | `8000` solo en `127.0.0.1` (la API); 80 y 443 para el proxy |

> **PENDIENTE:** los mínimos son una propuesta; mídelos con `docker stats` en tu servidor durante la
> prueba de humo y ajusta la tabla.

Verificación de requisitos (debe imprimir las versiones pedidas y terminar sin errores):

```bash
lsb_release -ds                        # Ubuntu 24.04 o superior
docker --version && docker compose version
free -m | awk 'NR==2{print "RAM libre (MB):", $7}'
df -h / | awk 'NR==2{print "Disco libre:", $4}'
ss -ltn | grep -E ':(80|443|8000)\b' || echo "puertos 80, 443 y 8000 libres"
```

Resultado en el servidor: `PENDIENTE: pega aquí la salida real`.

La app móvil no necesita instalación en el servidor: se ejecuta con Expo Go (`npx expo start`) o en el
navegador, apuntando a la API con `EXPO_PUBLIC_API_URL`. En el repositorio no hay configuración de EAS
ni de tiendas de aplicaciones; la distribución en tiendas queda fuera de la versión 1.0.0
(**PENDIENTE:** confirmarlo con el cliente en el acta).

## 2. Plan de migración de datos

| Campo | Valor |
|---|---|
| Origen | PostgreSQL 17 del servidor propio (contenedor `db`) |
| Destino | Base gestionada en la nube (Neon o Supabase) — _completar proveedor, versión y región en 2.1_ |
| Método | `pg_dump -Fc` → `pg_restore --no-owner --no-acl`, automatizado en [`scripts/migrar.sh`](../scripts/migrar.sh) |
| Validación | Huella por tabla ([`server/sql/validar.sql`](../server/sql/validar.sql): filas y `md5` de cada tabla) idéntica en origen y destino |
| Ventana | La API se detiene (`stop api`) desde el volcado hasta el corte: no hay escrituras durante la copia |
| Rollback | Antes del corte, el origen no se modifica: `docker compose … start api` y la API vuelve a la base original |
| Si las huellas difieren | El script termina con error y **no** se corta |

Procedimiento (resumen; el script lo hace en este orden): congelar → volcar → restaurar en el destino →
huellas → corte (cambiar `DATABASE_URL` a la nube y `DB_SSL=true`, levantar la API, prueba de humo).

```bash
read -s NUBE_URL; export NUBE_URL     # pega la cadena del destino: no queda en el historial ni en archivos
bash scripts/migrar.sh
```

### 2.1 Evidencia de migración ejecutada

> ⚠️ **Esta sección debes completarla tú.** Requiere ejecutar la migración con tus propias bases
> (Docker en tu equipo y tu cuenta de Neon/Supabase). No inventes datos: sin las huellas de origen
> y destino, la migración no está demostrada.

| Campo | Valor |
|---|---|
| Origen (tipo y versión) | PostgreSQL 17 (`postgres:17-alpine`, contenedor `db`) |
| Destino (proveedor, versión, región) | _completar_ |
| Diferencias resueltas (dueño, versión, SSL…) | _completar_ (esperado: `--no-owner --no-acl`, `sslmode=require`, `DB_SSL=true`) |

Registro de la ventana:

| Paso | Hora inicio | Hora fin | Resultado |
|---|---|---|---|
| Congelar | | | |
| Volcado | | | |
| Restauración | | | |
| Validación | | | |
| Corte | | | |
| Verificación | | | |

Huellas:

```
<!-- pega huella-origen.txt y huella-destino.txt -->
```

Prueba de humo después del corte:

```
<!-- pega aquí -->
```

¿Fue necesario el rollback? ¿Por qué?

## 3. Plan de respaldo y restauración

| Campo | Valor |
|---|---|
| Qué se respalda | La base de datos (volcado lógico). El código y la imagen se reconstruyen desde Git y el registro |
| RPO / RTO | 24 h / 4 h (objetivo; el RTO se mide en el simulacro, ver 10.3) |
| Herramienta | `pg_dump -Fc` desde [`scripts/respaldar.sh`](../scripts/respaldar.sh) |
| Horario | Diario, 2:00 a. m. (`crontab` del administrador del servidor) |
| Retención | Últimos 7 respaldos `diario-*.dump`; los `antes-de-*.dump` de `desplegar.sh` no se borran solos |
| Dónde quedan | `respaldos/` en el servidor (montado en el contenedor `db` como `/respaldos`) |
| Verificación | Latido a Uptime Kuma al terminar con éxito + restauración de prueba mensual (sección 9) |

**Brechas conocidas frente a una copia 3-2-1** (decisión pendiente con el cliente):

| Brecha | Riesgo | Propuesta |
|---|---|---|
| Los respaldos **no están cifrados** | Quien lea el disco lee los datos | Cifrar con `restic` o `age` antes de sacarlos del servidor |
| Solo hay **una copia, en el mismo servidor** | Si el servidor se pierde, se pierden datos y respaldos | Copia externa (otro proveedor o equipo) con retención propia |
| El respaldo **no guarda la huella** de la base | La restauración no se puede comparar con el origen | Guardar `huella` junto a cada `.dump` (misma consulta de `validar.sql`) |

Hasta cerrar estas brechas, el plan **no** promete protección contra la pérdida total del servidor.

### 3.1 Qué se necesita para restaurar

- Un archivo `diario-*.dump` (o `antes-de-*.dump`) y, si existe, la huella tomada en el origen
- La instalación de la sección 5 hecha hasta el paso 5.3 (código y `.env`)
- La contraseña de la base (`POSTGRES_PASSWORD`), entregada por un canal distinto al del respaldo

### 3.2 Procedimiento

En la carpeta de la instalación (`/opt/constructora`), con el respaldo copiado a `respaldos/`:

1. Levantar **solo** la base, sin la API (así la API no crea tablas vacías):

   ```bash
   docker compose -f deploy/compose.prod.yaml --env-file .env up -d --wait db
   ```

2. Restaurar el volcado (cambia el nombre del archivo por el tuyo):

   ```bash
   docker compose -f deploy/compose.prod.yaml --env-file .env exec -T db \
     sh -c 'pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --no-owner /respaldos/diario-AAAAMMDD-HHMMSS.dump'
   ```

3. Calcular la huella de lo restaurado y compararla con la del origen:

   ```bash
   docker compose -f deploy/compose.prod.yaml --env-file .env exec -T db \
     sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -tA -f /sql/validar.sql' > huella-restaurada.txt
   diff huella-origen.txt huella-restaurada.txt && echo "HUELLAS IDÉNTICAS"
   ```

4. Levantar la API y verificar (paso 5.5 de la instalación):

   ```bash
   docker compose -f deploy/compose.prod.yaml --env-file .env up -d --wait api
   bash scripts/smoke-test.sh
   ```

Si las huellas no coinciden: **no** poner en servicio; revisar qué tabla difiere y si el respaldo es el
esperado.

> **PENDIENTE:** este procedimiento está escrito a partir de los scripts del repositorio, pero **no se ha
> ejecutado de principio a fin**. Hazlo una vez en un servidor limpio y pega aquí la salida (la
> restauración de prueba es requisito de la sección 3 y se repite en el simulacro).

```
<!-- PENDIENTE: salida de la restauración de prueba, huellas y prueba de humo -->
```

## 4. Hosting y dominio

| Campo | Valor |
|---|---|
| Servidor propio | Ubuntu Server 24.04 LTS con Docker + Compose, carpeta `/opt/constructora` |
| Nube | Render (servicio web, plan gratuito, [`deploy/render.yaml`](../deploy/render.yaml)) + Neon o Supabase (PostgreSQL) |
| Dominio | En la nube, el subdominio que asigna el proveedor. Dominio propio: _PENDIENTE (decidir con el cliente)_ |
| HTTPS | Obligatorio en producción. Nube: lo da el proveedor. Servidor propio: proxy inverso con certificado (_PENDIENTE: elegir y documentar_) |
| Transferencia de archivos | `git clone` del repositorio y `scp`/`rsync` sobre SSH con llave para los respaldos |

> Los servicios gratuitos de Render suelen suspenderse tras un tiempo sin tráfico y tardan en volver a
> responder (confirma las condiciones vigentes en la documentación del proveedor). Por eso la
> disponibilidad del acta se compromete solo para el servidor propio (sección 10 y acta).

## 5. Plan de instalación

Instalación en un servidor Linux con Docker. Cada paso termina con una verificación.

### 5.1 Prerrequisitos

- Requisitos de la sección 1 verificados
- Acceso al repositorio (lectura) y `git`, `curl` instalados
- Las contraseñas, entregadas por un canal distinto al del paquete

### 5.2 Código

```bash
sudo mkdir -p /opt/constructora && sudo chown "$USER" /opt/constructora
git clone <URL-del-repositorio> /opt/constructora && cd /opt/constructora
git checkout v1.0.0
```

Verificación: `git describe --tags` imprime `v1.0.0`.

### 5.3 Configuración

```bash
cp .env.example .env && chmod 600 .env
```

Edita `.env` (las variables están en 6.1): cambia `POSTGRES_PASSWORD` y repite la misma clave dentro de
`DATABASE_URL`; deja `APP_VERSION=1.0.0`.

Verificación: `grep -c "cambia-esta-clave" .env` imprime `0` y `stat -c %a .env` imprime `600`.

### 5.4 Arranque

```bash
docker compose -f deploy/compose.prod.yaml --env-file .env up -d --build --wait
```

La API aplica sola las migraciones al arrancar (crea las tablas y carga 5 obras y 12 materiales de ejemplo
si la base está vacía).

Verificación: `docker compose -f deploy/compose.prod.yaml --env-file .env ps` muestra `db` y `api` en
`healthy`.

### 5.5 Verificación final

```bash
bash scripts/smoke-test.sh          # debe terminar con código 0
curl -s http://127.0.0.1:8000/api/version     # {"version":"1.0.0"}
```

### 5.6 Proxy inverso y HTTPS

_PENDIENTE: documentar el proxy elegido en la sección 4._ La API solo escucha en `127.0.0.1:8000`; sin
proxy no es accesible desde fuera del servidor (es lo deseado hasta tener HTTPS).

### 5.7 Actualizaciones y rollback

`bash deploy/desplegar.sh <versión>` (ver 8.4). Para volver atrás se despliega la versión anterior.

### 5.8 Nube (Render + Neon o Supabase)

1. Crear la base en Neon o Supabase y copiar su cadena de conexión (es un secreto).
2. Con el servidor propio levantado, migrar los datos: `read -s NUBE_URL; export NUBE_URL; bash scripts/migrar.sh` (sección 2).
3. En Render, crear el servicio desde el *blueprint* [`deploy/render.yaml`](../deploy/render.yaml) y cargar `DATABASE_URL` a mano en el panel (no se guarda en el repositorio).
4. Verificar: `bash scripts/smoke-test.sh https://<servicio>.onrender.com`.


## 6. Configuración y verificación

### 6.1 Inventario de configuración

| Variable | ¿Secreto? | Desarrollo | Servidor | Nube | Si falta… |
|---|:---:|---|---|---|---|
| `DATABASE_URL` | Sí | `.env` local | `/opt/constructora/.env` (permisos 600) | Panel del proveedor (Neon / Render) | La API no arranca: mensaje claro y código de salida 1 |
| `POSTGRES_PASSWORD` | Sí | `.env` local | `/opt/constructora/.env` (600) | No aplica (la gestiona el proveedor) | `docker compose` se detiene con "Define POSTGRES_PASSWORD" |
| `POSTGRES_USER` | No | `.env` local | `.env` (600) | No aplica | `docker compose` se detiene con mensaje |
| `POSTGRES_DB` | No | `.env` local | `.env` (600) | No aplica | `docker compose` se detiene con mensaje |
| `DB_SSL` | No | `false` | `false` | `true` | Asume `false`; la nube rechaza la conexión |
| `PORT` | No | `8000` | `8000` | Lo asigna el proveedor | Asume `8000`; si no es válido, no arranca |
| `APP_VERSION` | No | `dev` | `1.0.0` | `1.0.0` | Asume `dev`; la prueba de humo lo marca como fallo |
| `IMAGEN` | No | `constructora-api` | `ghcr.io/<usuario>/constructora-api` | No aplica (Render usa la imagen del registro) | Asume `constructora-api` (imagen local) |
| `URL_APP` | No | `http://127.0.0.1:8000` | `.env` (600) | No aplica | Asume `http://127.0.0.1:8000` |
| `URL_LATIDO` | Sí | No aplica | `.env` (600), solo si hay monitoreo | No aplica | `scripts/respaldar.sh` no envía latido |
| `NUBE_URL` | Sí | No aplica | Solo en la terminal durante la migración | No aplica | `scripts/migrar.sh` se detiene |

### 6.2 Servicios

| Servicio | Imagen / versión | Depende de | Política de reinicio | Healthcheck | Rotación de logs |
|---|---|---|---|---|---|
| `db` | `postgres:17-alpine` | — | `unless-stopped` | `pg_isready` cada 5 s | 3 × 10 MB |
| `api` | `constructora-api:1.0.0` | `db` (`service_healthy`) | `unless-stopped` | `/api/health` cada 10 s | 3 × 10 MB |

Definidos en `deploy/compose.prod.yaml`.

### 6.3 Endpoint de salud

| Campo | Valor |
|---|---|
| Ruta | `GET /api/health` |
| Dependencias que verifica | Solo PostgreSQL (`SELECT 1`). Es la única dependencia crítica |
| Respuesta si está sano | `200` `{"status":"ok","db":"ok","version":"1.0.0"}` |
| Respuesta si falla una dependencia | `503` `{"status":"degradado","db":"no disponible"}` (sin cadenas de conexión ni detalles internos) |

### 6.4 Pruebas

#### Prueba de humo (`scripts/smoke-test.sh [URL]`)

| # | Verificación | Resultado esperado |
|---|---|---|
| 1 | `GET /api/health` | 200 |
| 2 | Content-Type de `/api/health` (propia) | `application/json` |
| 3 | `/api/version` distinta de `dev` (propia) | Versión real desplegada |
| 4 | `GET /api/materiales` | Arreglo JSON con datos |
| 5 | `POST /api/materiales` válido | 201 |
| 6 | Mismo `POST` repetido / `POST` inválido | 409 / 422 |
| 7 | `DELETE` del material de prueba | 200 (no deja basura) |

Salida contra el servidor y contra la nube:

```
<!-- PENDIENTE: pega aquí la salida real de ejecutar el script en tu servidor y en la nube -->
```

#### Casos funcionales

| ID | Caso | Pasos | Resultado esperado | Resultado obtenido |
|---|---|---|---|---|
| F-01 | Crear material válido | `POST /api/materiales` con todos los campos | 201 y aparece en el listado | |
| F-02 | Id duplicado | Repetir el mismo `POST` | 409 "ya existe un material con ese id" | |
| F-03 | Datos inválidos | `POST` sin `nombre` o con categoría inexistente | 422, no se inserta | |
| F-04 | Persistencia tras reinicio | `docker compose restart api` y listar | Los materiales siguen | |
| F-05 | Datos iniciales | Listar obras y materiales tras la primera migración | 5 obras y 12 materiales | |
| F-06 | Base caída | `docker compose stop db` y consultar `/api/health` | 503; `api` queda `unhealthy` y no se reinicia sola | |
| F-07 | Configuración faltante | Iniciar la API sin `DATABASE_URL` | Mensaje claro y código de salida 1 | |

### 6.5 Lista de verificación posterior al despliegue

- [ ] Todos los servicios `healthy` (`docker compose ps`)
- [ ] `bash scripts/smoke-test.sh <URL pública>` en verde
- [ ] `/api/version` coincide con la versión desplegada
- [ ] Sin errores nuevos en `docker compose logs --since 10m`
- [ ] HTTPS válido en el proxy inverso (certificado vigente, redirección desde HTTP)
- [ ] Casos funcionales F-01 a F-07 ejecutados
- [ ] Resultado registrado (fecha, versión, quién, resultado)

## 7. Seguridad, usuarios y permisos

| Capa | Medida | Estado |
|---|---|---|
| Red | La API publica el puerto solo en `127.0.0.1`; la base no publica ningún puerto | En el repositorio (`deploy/compose.prod.yaml`) |
| Firewall | UFW: permitir solo 22, 80 y 443 | _PENDIENTE verificar en el servidor (`sudo ufw status`)_ |
| SSH | Solo llave, sin `root` | _PENDIENTE verificar (`sshd -T \| grep -E 'permitrootlogin\|passwordauthentication'`)_ |
| Contenedor de la API | Corre como usuario no privilegiado (`USER node`); imagen sin dependencias de desarrollo | En `server/Dockerfile` |
| Consultas SQL | Siempre con parámetros (`$1`, `$2`…), nunca concatenadas | En `server/src/index.js` |
| Errores | La API responde mensajes genéricos; los detalles solo van al registro del servidor | En `server/src/index.js` |
| Secretos | `.env` con permisos `600`, ignorado por Git; `.env.example` solo trae valores ficticios | En el repositorio |
| Dependencias | Dependabot (app, API, imagen Docker y acciones) | `.github/dependabot.yml` (activar en GitHub) |

Usuarios y roles (personas por rol, no por nombre):

| Rol | Qué puede hacer | Qué no |
|---|---|---|
| Administrador del servidor (N2) | Acceso SSH, `docker`, despliegues, respaldos, `.env` | Cambiar código sin revisión |
| Desarrollo (N3) | Fusionar en `main` por *pull request*, crear etiquetas `v*` | Acceder al `.env` de producción sin motivo |
| Cliente | Recibe las claves rotadas en la entrega (ver acta, sección 6) | — |
| Persona usuaria de la app | Usar la aplicación | Acceso al servidor o a la base |

**Pendientes y riesgos conocidos (se dicen aquí para que nadie los descubra en producción):**

| Riesgo | Detalle | Decisión propuesta |
|---|---|---|
| **La API no tiene autenticación** | Cualquiera que alcance la API puede listar, crear y borrar materiales (`GET/POST/DELETE /api/materiales`). La app incluye renovación de token (`src/api/cliente.ts`), pero el servidor aún no emite ni valida tokens | Versión 1.1: autenticación en la API. Mientras tanto, no exponer la API a Internet sin una protección delante (VPN, lista de IP o autenticación del proxy) |
| La base usa un único usuario con todos los permisos | El usuario creado por la imagen de PostgreSQL es superusuario y lo usan las migraciones y la API | Versión 1.1: roles separados (propietario para migraciones, aplicación con permisos mínimos, respaldo de solo lectura) |
| Respaldos sin cifrar y sin copia externa | Ver 3 | Cerrar antes de manejar datos reales del cliente |


## 8. Pipeline de despliegue y monitoreo

> ⚠️ **Qué está hecho y qué falta.** Los archivos del pipeline, del despliegue y del monitoreo ya están en el repositorio (secciones 8.1, 8.2, 8.4 y 8.5). Las **evidencias de ejecución** (8.3, la alerta real de 8.5 y el `despliegues.log`) solo existen cuando lo ejecutas en GitHub y en tu servidor: están marcadas `PENDIENTE`. No las inventes.

---

### 8.1 Pipeline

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

### 8.2 Secretos y variables del pipeline

| Nombre | Tipo | Ámbito | Para qué | Quién lo rota |
|---|---|---|---|---|
| `RENDER_DEPLOY_HOOK_URL` | Secreto | Ambiente `produccion` | Pedir el despliegue a Render | _completar (rol)_ |
| `PRODUCCION_URL` | Variable | Ambiente `produccion` | Dirección pública de la API para verificar | No es secreto |
| `GITHUB_TOKEN` | Automático | Cada ejecución | Publicar en GHCR y leer el repositorio | GitHub (por ejecución) |
| `DATABASE_URL` | Secreto | Panel de Render | Conexión a la base en la nube (Neon/Supabase) | _completar (rol)_ |
| `DATABASE_URL`, `POSTGRES_PASSWORD` | Secreto | `.env` del servidor (permisos 600) | Conexión y clave de PostgreSQL local | _completar (rol)_ |
| `URL_LATIDO` | Secreto | `.env` del servidor | Latido del respaldo hacia Uptime Kuma | _completar (rol)_ |

Ningún secreto está en los workflows ni en el repositorio: `.env` está en `.gitignore` y `.env.example` solo trae valores ficticios.

### 8.3 Evidencia de ejecución

> **PENDIENTE:** completa esta tabla con los enlaces reales a las ejecuciones de la pestaña **Actions**.

| Evento | Enlace a la ejecución | Duración | Resultado |
|---|---|---|---|
| Pull request con regresión (p. ej. cambiar el `201` de `POST /api/materiales` por `200` en `server/src/index.js`) | | | Esperado: rechazado, con una línea `FALLO POST /api/materiales debía dar 201` |
| Liberación `v1.0.0` (solo `git tag` + `git push`) | | | |
| Rollback a una versión anterior (`Run workflow`) | | | |

### 8.4 Procedimiento de despliegue y rollback

#### En la nube

1. Crear la etiqueta desde `main` ya verde: `git tag v1.1.0 && git push origin v1.1.0`.
2. En **Actions → Release**, aprobar el despliegue si el ambiente `produccion` pide revisor.
3. Esperar a que `desplegar` termine en verde (la prueba de humo corre contra `PRODUCCION_URL`).
4. **Rollback:** **Actions → Release → Run workflow**, escribir la versión anterior (sin la `v`). No reconstruye nada: vuelve a desplegar la imagen que ya está en GHCR.

#### En el servidor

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

#### Migraciones compatibles hacia atrás

Regla del equipo: **expandir primero, contraer después.** Una migración nueva solo agrega (tablas o columnas con valor por defecto o que aceptan `NULL`); borrar o renombrar algo se hace en una versión posterior, cuando ninguna versión desplegada lo usa. Así la versión anterior sigue funcionando con el esquema nuevo y el rollback es posible.

Estado actual: las migraciones existentes (`001_esquema`, `002_datos_iniciales` en `server/src/migrate.js`) solo crean tablas e insertan datos; **ninguna impide volver a la versión anterior**. `desplegar.sh` no deshace migraciones: si una futura migración fuera destructiva, el rollback exige restaurar el respaldo `antes-de-<versión>-*.dump`.

### 8.5 Monitoreo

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

## 9. Mantenimiento, soporte y capacitación

> ⚠️ **Qué está hecho y qué falta.** La configuración, los runbooks y las ayudas ya están en el repositorio. Lo que depende de otras personas o de tu servidor está marcado `PENDIENTE` (quién cubre cada nivel, el cronograma real, la prueba por otro equipo y la auditoría con herramientas). Personas por rol, nunca con datos personales.

---

### 9.1 Plan de mantenimiento

#### Calendario

| Tarea | Tipo | Frecuencia | Automática / manual | Responsable (rol) | ¿Requiere ventana? |
|---|---|---|---|---|:---:|
| Parches de seguridad del SO | Preventivo | Diaria | Automática (`unattended-upgrades`, solo `-security`) | Administrador del servidor | No |
| Reinicio para parches del kernel | Preventivo | Mensual | Manual | Administrador del servidor | Sí |
| Revisión de pull requests de Dependabot | Preventivo | Semanal | Manual | Desarrollo (N3) | No |
| Restauración de prueba del respaldo | Preventivo | Mensual | Manual (`pg_restore --list` del último `diario-*.dump`) | Administrador del servidor | No |
| Revisión de espacio en disco y logs (`df -h /`, `docker system df`) | Preventivo | Semanal | Manual | Administrador del servidor | No |
| Revisión de alertas y de la tabla de fin de soporte | Preventivo | Trimestral | Manual | Desarrollo (N3) | No |
| Subir versión de Node (imagen del Dockerfile) a una LTS vigente | Adaptativo | Una vez por año | Manual | Desarrollo (N3) | Sí |

Ventana de mantenimiento propuesta: primer sábado de cada mes, 6:00 a 8:00 p. m., máximo 30 minutos sin servicio; aviso a las personas usuarias con 3 días de anticipación. _(Se acuerda con el cliente en el acta de entrega.)_

Para activar los parches automáticos en el servidor:

```bash
sudo apt-get install -y unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades     # elegir "Yes"
sudo unattended-upgrade --dry-run --debug | tail -5  # comprueba que funciona
```

#### Fin de soporte

Consulta del equipo de desarrollo: **2 de diciembre de 2026.**

| Componente | Versión | Fin de soporte | Fuente y fecha de consulta | Acción planeada |
|---|---|---|---|---|
| Node.js (imagen `node:22-alpine` y `engines`) | 22 (LTS) | **30 de abril de 2027** (solo correcciones de seguridad desde el 21 de oct. de 2025) | endoflife.date/nodejs, 2/12/2026 | **Es el que llega primero (≈5 meses).** Planear el paso a Node 24 LTS: probar en una rama, subir `FROM node:24-alpine` y `engines`, liberar antes de marzo de 2027 |
| PostgreSQL | 17 (`postgres:17-alpine`) | 8 de noviembre de 2029 | endoflife.date/postgresql, 2/12/2026 | Planear el salto a la 18 (o 19) durante 2028, con respaldo y migración de prueba |
| Ubuntu Server (servidor propio) | 24.04 LTS | Abril–mayo de 2029 (soporte estándar) | ubuntu.com/about/release-cycle, 2/12/2026 | Planear el paso a 26.04 LTS durante 2028 |
| Expo SDK / React Native | SDK 57 / RN 0.86 | _PENDIENTE: consultar docs.expo.dev_ | _completar_ | Subir de SDK con `npx expo install expo@latest` y `npx expo install --fix`, no con Dependabot |

#### Política de actualizaciones

| Tipo | Plazo | Cómo se decide |
|---|---|---|
| Parche de seguridad (Dependabot security, `unattended-upgrades`) | Días (≤ 7) | CI en verde → fusionar → versión de parche (`vX.Y.Z+1`) |
| Actualización menor o parche (grupos `app-menores`, `api-menores`) | Revisión semanal | CI en verde (`prueba-de-humo` y `tipos-app`) y lectura del cambio → fusionar → incluir en la siguiente versión |
| Versión mayor de una dependencia o de la imagen base | Planeada (trimestre) | Rama propia, pruebas manuales, revisión de pares; nunca el mismo día de una liberación |
| Expo / React / React Native | Cuando se publica un SDK nuevo, planeada | Todo junto con `npx expo install --fix` y prueba en el teléfono |

Enlace a `dependabot.yml`: [`.github/dependabot.yml`](../.github/dependabot.yml) (npm de la app y de `server/`, imagen Docker de `server/`, acciones de GitHub).

Resultado de la auditoría (herramientas, hallazgos y decisión por hallazgo):

> **PENDIENTE:** ejecuta las herramientas y completa. Sugeridas: `npm audit` en la raíz y en `server/`, y `trivy image ghcr.io/<usuario>/constructora-api:1.0.0`. Nota: `server/` no tiene `package-lock.json` y el Dockerfile usa `npm install`; para builds repetibles y auditoría exacta, genera el lock (`cd server && npm install`), súbelo y cambia el Dockerfile a `npm ci`.

| Herramienta | Hallazgo | Severidad | ¿En la imagen desplegada? | Decisión |
|---|---|---|:---:|---|
| | | | | |

### 9.2 Soporte

| Nivel | Quién (rol) | Resuelve | Horario |
|---|---|---|---|
| N0 | Ayudas en línea (pestaña **Ayuda** y `docs/ayuda/`) | Dudas de uso | Siempre |
| N1 | _completar (mesa de ayuda del cliente o del equipo)_ | Clasifica el reporte, aplica la guía y las preguntas frecuentes, escala con datos completos | _completar_ |
| N2 | _completar (administrador del servidor)_ | Incidentes de operación: caídas, despliegues, respaldos (runbooks) | _completar_ |
| N3 | _completar (desarrollo)_ | Errores de código, migraciones, cambios | _completar_ |

Canal único de reporte: formulario **Reporte de falla** del repositorio ([`.github/ISSUE_TEMPLATE/reporte-de-falla.yml`](../.github/ISSUE_TEMPLATE/reporte-de-falla.yml); no admite issues en blanco) y el correo de la pestaña **Contacto** para quien no use GitHub; N1 lo registra en el formulario.

Matriz de prioridad (impacto × urgencia) y tiempos **propuestos**:

| Prioridad | Primera respuesta | Solución o alternativa |
|---|---|---|
| P1 — Nadie puede usar la API/aplicación | 30 min (horario de atención) | 4 horas, o rollback |
| P2 — Función importante sin alternativa | 2 horas | 1 día hábil |
| P3 — Falla con forma de sortearla | 1 día hábil | 5 días hábiles |
| P4 — Molestia menor o solicitud de mejora | 3 días hábiles | Se planea en una versión |

<!-- Estos tiempos son una propuesta: se acuerdan con el cliente en el acta de entrega. Ajústalos a las personas que de verdad tienes. -->

#### Runbooks

| Runbook | Alerta o síntoma | Probado por (rol, otro equipo) | Correcciones tras la prueba |
|---|---|---|---|
| [`docs/runbooks/salud-en-rojo.md`](runbooks/salud-en-rojo.md) | "Constructora — salud" en rojo en Uptime Kuma | _PENDIENTE_ | _PENDIENTE_ |
| [`docs/runbooks/respaldo-no-corrio.md`](runbooks/respaldo-no-corrio.md) | "Respaldo diario" sin latido | _PENDIENTE_ | _PENDIENTE_ |

### 9.3 Capacitación

| Público | Objetivos observables | Sesión (duración, modalidad) | Materiales | Cómo se evalúa |
|---|---|---|---|---|
| Usuarios finales (personal de obra y oficina) | Registrar un material nuevo y ajustar sus existencias sin ayuda en menos de 3 minutos; encontrar un material con **Buscar material** y los filtros | 45 min, presencial, con teléfonos propios | Guía rápida, pestaña **Ayuda**, datos de ejemplo | Tarea de verificación sin ayuda + encuesta de 3 preguntas |
| Soporte N1 | Clasificar 4 reportes de ejemplo con la matriz de prioridad y escalar uno con la información completa | 45 min, presencial | Formulario de falla, matriz, preguntas frecuentes | Ejercicio de clasificación con respuestas esperadas |
| Operación N2 | Desplegar una versión y hacer rollback con `desplegar.sh`; resolver una alerta de salud en rojo siguiendo el runbook | 90 min, práctica en el servidor de pruebas | `docs/runbooks/`, `deploy/desplegar.sh` | Ejecutarlos cronometrados, sin ayuda |

Cronograma:

| Fecha | Público | Responsable (rol) | Participantes esperados |
|---|---|---|---|
| _PENDIENTE_ | Usuarios finales | Desarrollo (N3) | _completar_ |
| _PENDIENTE_ | Soporte N1 | Desarrollo (N3) | _completar_ |
| _PENDIENTE_ | Operación N2 | Desarrollo (N3) | _completar_ |

### 9.4 Ayudas en línea

| Ayuda | Enlace | Versión del software | Probada por (rol) |
|---|---|---|---|
| Guía rápida | [`docs/ayuda/guia-rapida.md`](ayuda/guia-rapida.md) y pestaña **Ayuda** de la aplicación | 1.0.0 | _PENDIENTE (otro equipo)_ |
| Preguntas frecuentes | [`docs/ayuda/preguntas-frecuentes.md`](ayuda/preguntas-frecuentes.md) y pestaña **Ayuda** | 1.0.0 | _PENDIENTE (otro equipo)_ |

Dónde se enlazan: [`README.md`](../README.md) del repositorio; dentro de la aplicación (pestaña **Ayuda**, que muestra la misma guía y las mismas preguntas desde `src/data/ayuda.ts`); y el formulario de reporte de fallas pide la versión que aparece al final de esa pestaña.

Regla de mantenimiento: cuando cambie un texto de botón, campo o pantalla, se actualizan en el mismo *pull request* `docs/ayuda/*.md` y `src/data/ayuda.ts`.

## 10. Aceptación y entrega

| Campo | Resultado |
|---|---|
| Pruebas de aceptación | Casos y criterios de salida en [`docs/aceptacion/casos-de-aceptacion.md`](aceptacion/casos-de-aceptacion.md). **PENDIENTE: ejecutar con una persona que haga de cliente y registrar la decisión** |
| Simulacro cruzado | Registro en [`docs/simulacro/registro-del-simulacro.md`](simulacro/registro-del-simulacro.md). **PENDIENTE: lo hace otro equipo, solo con este plan** |
| Acta de entrega | [`docs/acta-de-entrega.md`](acta-de-entrega.md) (borrador sin firmas ni secretos) |
| Socialización | Guion de 10 minutos en [`docs/socializacion.md`](socializacion.md) |
| Resumen y checklist | [`docs/entregable-s09-aceptacion-y-entrega.md`](entregable-s09-aceptacion-y-entrega.md) |

### 10.1 Pendientes antes del simulacro

El plan se acepta solo cuando otro equipo lo instala sin ayuda. Estos puntos lo impedirían o lo debilitan;
ciérralos antes (y súbelos de versión):

| # | Pendiente | Sección |
|---|---|---|
| 1 | Elegir y documentar el proxy inverso con HTTPS | 4, 5.6 |
| 2 | Ejecutar la restauración de prueba completa y pegar la salida | 3.2 |
| 3 | Pegar la salida real de la verificación de requisitos y de la prueba de humo | 1, 6.4 |
| 4 | Ejecutar la migración y completar las huellas y la bitácora | 2.1 |
| 5 | Evidencias de Actions, `despliegues.log` y reglas de protección | 8.1, 8.3, 8.4 |
| 6 | Nombrar los roles de soporte (N1, N2, N3) y el cronograma de capacitación | 9.2, 9.3 |
| 7 | Auditoría de dependencias (`npm audit`, `trivy`) con decisiones | 9.1 |
| 8 | Decidir autenticación de la API y cifrado/copia externa de respaldos | 3, 7 |
| 9 | Revisar el plan sin secretos ni IPs y comprobar los enlaces | todas |
