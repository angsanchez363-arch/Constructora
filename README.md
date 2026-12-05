# 🏗️ Constructora Cimientos — App móvil (React Native + Expo)

Proyecto del **Bootcamp React Native (bc-reactnative)** · Dominio asignado: **Constructora**
Entidades del dominio: `obras`, `materiales`.

Es **una sola app que evoluciona semana a semana**. Este entregable cubre las semanas 1 a 4 y 9 (la app móvil) y las semanas 5, 7, 8 y 9 de implantación (backend, pipeline, monitoreo, mantenimiento, ayudas, aceptación y entrega).

## ▶️ Cómo ejecutarla

Requisitos: Node.js 22+, pnpm (o npm) y la app **Expo Go** en tu celular.

```bash
cd constructora-rn
pnpm install              # o: npm install
npx expo install --fix    # alinea las versiones de Expo/React Native con tu SDK
npx expo start            # escanea el QR con Expo Go (o presiona a / i / w)
```

Verificación de tipos: `pnpm typecheck`.

> Si el `install` falla por alguna versión, borra `node_modules` y ejecuta
> `npx expo install expo react react-native` seguido de `npx expo install --fix`.

## 🗓️ Qué se construyó cada semana

| Semana | Tema | Dónde está | Qué demuestra |
| --- | --- | --- | --- |
| 1 | Core Components y Flexbox | `screens/HomeScreen.tsx`, `screens/ContactoScreen.tsx`, `components/StatCard.tsx`, `components/Badge.tsx`, `components/ProgressBar.tsx` | `View`, `Text`, `Image`, `ScrollView`, `Pressable`, `Linking`, `StyleSheet`, `flexDirection`, `flex`, `gap`, `flexWrap`, `justifyContent`, `alignItems` |
| 2 | Listas, inputs y estilos | `screens/ObrasListScreen.tsx`, `screens/MaterialesListScreen.tsx`, `screens/MaterialFormScreen.tsx`, `components/SearchInput.tsx`, `components/Chip.tsx`, `components/FormField.tsx` | `FlatList`, `keyExtractor`, `ListEmptyComponent`, `RefreshControl`, `TextInput` controlado, `Switch`, filtros con `useState` + `useMemo`, validación de formularios, `KeyboardAvoidingView` |
| 3 | React Navigation 7 | `navigation/*`, `types/navigation.ts`, `screens/ObraDetailScreen.tsx`, `screens/MaterialDetailScreen.tsx` | Bottom Tabs + Native Stack anidados, params tipados, `CompositeScreenProps`, `setOptions`, navegación entre tabs (obra ↔ material), pantalla modal |
| 4 | Estado global con Zustand | `stores/useMaterialsStore.ts`, `stores/useObrasStore.ts`, `stores/useFavoritosStore.ts` | `create`, acciones, selectores, `useShallow`, middleware `persist` + `AsyncStorage`, `partialize`, 3 stores independientes, estado compartido entre pantallas y tabs |

## 🧭 Mapa de navegación

```
RootTabs (Bottom Tabs)
├── InicioTab        → HomeScreen
├── ObrasTab         → ObrasStack
│     ├── ObrasList
│     └── ObraDetail      { obraId: string }
├── MaterialesTab    → MaterialesStack
│     ├── MaterialesList
│     ├── MaterialDetail  { materialId: string }
│     └── MaterialForm    (modal)
├── ContactoTab      → ContactoScreen
└── AyudaTab         → AyudaScreen   (semana 8: guía rápida, preguntas frecuentes, restablecer datos)
```

Desde una obra se puede saltar al detalle de un material (y viceversa) con
`navigation.navigate('MaterialesTab', { screen: 'MaterialDetail', params: { materialId } })`.

## 📁 Estructura

```
constructora-rn/
├── App.tsx                  # NavigationContainer + providers
├── index.ts                 # registerRootComponent
├── assets/                  # icono, splash y hero
└── src/
    ├── components/          # UI reutilizable
    ├── data/                # datos de ejemplo (obras y materiales)
    ├── navigation/          # Tabs y Stacks
    ├── screens/             # pantallas
    ├── stores/              # stores de Zustand (materiales, obras, favoritos) + hidratacion.ts
    ├── types/               # modelos y tipos de navegación
    ├── utils/               # formato de moneda y fechas, confirmar/avisar (compatible con web)
    └── theme.ts             # colores, espaciado y tipografía
```

## ✅ Checklist de entrega (adaptado a la rúbrica típica)

- [x] TypeScript estricto, sin `any`
- [x] Solo Core Components + React Navigation (sin librerías de UI de terceros)
- [x] Estilos con `StyleSheet`, sin estilos inline salvo valores dinámicos
- [x] Listas con `FlatList` y `keyExtractor`
- [x] Estados vacíos y de error (obra/material no encontrado)
- [x] Etiquetas de accesibilidad en botones e inputs
- [x] Todo el contenido refleja el dominio **constructora**

## 🗃️ Semana 4 — Estado global con Zustand

`MaterialsContext` se eliminó y se reemplazó por tres stores:

| Store | Estado | Acciones | Persistido |
| --- | --- | --- | --- |
| `useMaterialsStore` | `materials` | `addMaterial`, `adjustStock`, `removeMaterial`, `resetMaterials` | Sí |
| `useObrasStore` | `obras`, `filtro` | `setFiltro`, `setAvance`, `resetObras` | Solo `obras` |
| `useFavoritosStore` | `materialIds` | `toggleFavorito` | Sí |

Qué se puede probar en la app:
- Crear un material en el formulario → aparece en la lista y sobrevive al cerrar la app.
- En el detalle de un material: `+10 / −10` de stock (el Inicio actualiza "stock bajo" y valor del inventario al instante), marcar favorito y eliminar.
- En el detalle de una obra: `+10% / −10%` de avance; el estado cambia solo (planeación → en curso → finalizada).
- El filtro de obras se conserva al cambiar de tab porque vive en el store.

### Correcciones de la semana 4 (revisión)

| Detalle | Qué se hizo |
|---|---|
| `removeMaterial` dejaba ids huérfanos | Ahora también los quita de `useFavoritosStore` y de `obra.materialIds` (`quitarFavorito`, `quitarMaterial`). Al abrir la app, `sincronizarReferencias()` limpia lo que dejó la versión anterior |
| Parpadeo de datos de ejemplo al abrir | `App.tsx` espera la hidratación de los tres stores (`useHidratado`, con `hasHydrated` / `onFinishHydration`) y muestra un indicador de carga; si el almacenamiento no responde en 3 s, muestra la app igual |
| `version: 1` sin `migrate` | Los tres stores pasan a `version: 2` con `migrate` que sanea lo guardado por la v1. Regla: si cambias el modelo, sube la versión y agrega el paso en `migrate` |
| `Alert.alert` con botones no funciona en web | `utils/confirmar.ts` (`confirmar` y `avisar`): `Alert` en el teléfono, `confirm`/`alert` del navegador en la web. Se usa en `MaterialDetailScreen` y `MaterialFormScreen` |
| `resetMaterials` / `resetObras` sin uso | Botón **Restablecer datos** en la pestaña Ayuda (también `resetFavoritos`) |

## 🔜 Próximas semanas (ideas de evolución)

- ~~Consumir una API REST con **TanStack Query**~~ (hecho en la semana 9).
- Formularios con **React Hook Form + Zod**.
- Autenticación y persistencia con **SecureStore**.

## 🖥️ Semana 5 — Configuración y pruebas en servidor

Se agregó un backend (`server/`, Node 22 + PostgreSQL) para poder practicar la implantación.
La app móvil sigue usando sus datos locales; el backend es el que se despliega y migra.

| Pieza | Dónde |
|---|---|
| Variables de entorno completas (valores ficticios) | `.env.example` |
| Falla al arrancar con mensaje claro si falta configuración | `server/src/config.js` |
| Endpoint de salud (verifica PostgreSQL) | `GET /api/health` en `server/src/index.js` |
| Healthchecks, reinicio y rotación de logs | `deploy/compose.prod.yaml`, `server/Dockerfile` |
| Prueba de humo ampliada | `scripts/smoke-test.sh` |
| Migración con huellas y rollback | `scripts/migrar.sh`, `server/sql/validar.sql` |
| Entregable (sección 6 y evidencia 2.8) | `docs/entregable-s05-configuracion-y-verificacion.md` |

```bash
cp .env.example .env
docker compose -f deploy/compose.prod.yaml --env-file .env up -d --build --wait
bash scripts/smoke-test.sh
```

## 🔄 Semana 7 — CI/CD de despliegue y monitoreo

| Pieza | Dónde |
|---|---|
| Integración continua (prueba de humo de la API + tipos de la app) | [`.github/workflows/ci.yml`](.github/workflows/ci.yml) |
| Liberación por etiqueta `vX.Y.Z`, GHCR, Render y rollback | [`.github/workflows/release.yml`](.github/workflows/release.yml) |
| Blueprint de Render (imagen de `server/`) | [`deploy/render.yaml`](deploy/render.yaml) |
| Despliegue en el servidor con respaldo, migración, verificación y rollback automático | [`deploy/desplegar.sh`](deploy/desplegar.sh) |
| Respaldo diario con latido hacia el monitoreo | [`scripts/respaldar.sh`](scripts/respaldar.sh) |
| Uptime Kuma (salud, versión, latido del respaldo) | [`deploy/monitoreo/compose.yaml`](deploy/monitoreo/compose.yaml) |
| Entregable (sección 8 del Plan de Implantación) | [`docs/entregable-s07-pipeline-y-monitoreo.md`](docs/entregable-s07-pipeline-y-monitoreo.md) |

```bash
git tag v1.0.0 && git push origin v1.0.0        # libera: construye, prueba, publica y despliega
bash deploy/desplegar.sh 1.0.0                  # en el servidor
```

## 🛠️ Semana 8 — Mantenimiento, soporte y capacitación

| Pieza | Dónde |
|---|---|
| Dependabot (app, API, imagen Docker, acciones) | [`.github/dependabot.yml`](.github/dependabot.yml) |
| Formulario de reporte de fallas (sin issues en blanco) | [`.github/ISSUE_TEMPLATE/`](.github/ISSUE_TEMPLATE/reporte-de-falla.yml) |
| Runbooks | [`docs/runbooks/salud-en-rojo.md`](docs/runbooks/salud-en-rojo.md) · [`docs/runbooks/respaldo-no-corrio.md`](docs/runbooks/respaldo-no-corrio.md) |
| Ayudas: guía rápida y preguntas frecuentes | [`docs/ayuda/guia-rapida.md`](docs/ayuda/guia-rapida.md) · [`docs/ayuda/preguntas-frecuentes.md`](docs/ayuda/preguntas-frecuentes.md) |
| Ayuda dentro de la app | Pestaña **Ayuda** (`src/screens/AyudaScreen.tsx`, `src/data/ayuda.ts`) |
| Entregable (sección 9 del Plan de Implantación) | [`docs/entregable-s08-mantenimiento-soporte-y-capacitacion.md`](docs/entregable-s08-mantenimiento-soporte-y-capacitacion.md) |

## 👾 Semana 9 (app) — Jefe final: la API hostil

La app ahora consume la API (`server/`) y aguanta tokens de 15 s, respuestas lentas y errores 500 al azar.

| Pieza | Dónde |
|---|---|
| `QueryClient` con `retry: 3` y espera creciente | [`App.tsx`](App.tsx) |
| Cliente HTTP: tiempo máximo de 8 s, renovación de token ante 401 (una sola a la vez) y repetición de la petición | [`src/api/cliente.ts`](src/api/cliente.ts) |
| Sesión (tokens en memoria + AsyncStorage) | [`src/api/sesion.ts`](src/api/sesion.ts) |
| Lista, crear y eliminar materiales con TanStack Query | [`src/api/materiales.ts`](src/api/materiales.ts) |
| Pantallas conectadas | `MaterialesListScreen`, `MaterialFormScreen`, `MaterialDetailScreen` |
| Bitácora (sección "Misión 9") | [`docs/bitacora.md`](docs/bitacora.md) |

```bash
npm install                                   # trae @tanstack/react-query
EXPO_PUBLIC_API_URL=http://<ip-de-tu-pc>:8000 npx expo start
```

La app sigue siendo *local primero*: lo que creas o editas se ve al instante y se envía a la API con reintentos;
si la API falla, aparece un aviso con **Reintentar** y se muestran los datos guardados.

## 📦 Semana 9 (implantación) — Aceptación y entrega formal

| Pieza | Dónde |
|---|---|
| **Plan de Implantación consolidado** (secciones 1 a 10, versión 1.0) | [`docs/plan-implantacion.md`](docs/plan-implantacion.md) |
| Casos y criterios de aceptación (CA-01 a CA-16) | [`docs/aceptacion/casos-de-aceptacion.md`](docs/aceptacion/casos-de-aceptacion.md) |
| Registro del simulacro cruzado (lo llena el observador) | [`docs/simulacro/registro-del-simulacro.md`](docs/simulacro/registro-del-simulacro.md) |
| Acta de entrega (borrador sin firmas ni secretos) | [`docs/acta-de-entrega.md`](docs/acta-de-entrega.md) |
| Guion de socialización y lecciones aprendidas | [`docs/socializacion.md`](docs/socializacion.md) |
| Entregable (sección 10 del Plan de Implantación) | [`docs/entregable-s09-aceptacion-y-entrega.md`](docs/entregable-s09-aceptacion-y-entrega.md) |

Qué queda por hacer (solo lo puede hacer el equipo y otras personas): ejecutar las pruebas de aceptación con
alguien que haga de cliente, el simulacro cruzado con otro equipo, cerrar los pendientes de la sección 10.1
del plan y firmar el acta.

## 📚 Ayuda

- [Guía rápida](docs/ayuda/guia-rapida.md)
- [Preguntas frecuentes](docs/ayuda/preguntas-frecuentes.md)
- ¿Algo falla? Abre un *issue* con el formulario **Reporte de falla**.
