# Bitácora

## Misión 9 — Jefe final: la API hostil

**Problema.** La API del jefe responde lento, devuelve errores 500 al azar y sus tokens duran 15 segundos.
La app tiene que seguir funcionando sin que el público lo note.

**Qué se hizo**

1. **Reintentos automáticos (semana 5).** El `QueryClient` de `App.tsx` usa `retry: 3` con espera creciente
   (0,5 s, 1 s, 2 s). Un 500 aislado se recupera solo en unos 3,5 s, sin mostrar error.
2. **Refresh de tokens (semana 8).** `src/api/cliente.ts` renueva el token cuando recibe un 401 y repite la
   petición original una vez. Si varias peticiones fallan a la vez, comparten una sola renovación.
   Un 500 durante el refresh no cierra la sesión; solo un 401/403 la borra.
3. **Respuestas lentas.** Cada petición se corta a los 8 s para que el reintento actúe en vez de quedar colgada.
4. **Crear y eliminar sin duplicados.** El id lo genera la app; si el reintento llega cuando el material ya
   existe (409) o ya no existe (404), se toma como éxito.
5. **Error visible solo si es necesario.** Si tras los reintentos la API sigue fallando, la lista muestra un aviso
   con **Reintentar** y conserva los datos guardados.

**Cómo se probó**

- [ ] `node reto.mjs jefe` y uso de la app (lista, detalle, favoritos, crear).
- [ ] `node reto.mjs verificar` → resultado: _(pega aquí lo que diga la terminal)_
- Tiempo hasta vencer al jefe: _(minutos)_

**Lo aprendido.** La trampa era `retry: false` en el `QueryClient`: apagaba los reintentos y obligaba a tocar
"Reintentar" a mano. El refresh de tokens y los reintentos resuelven problemas distintos y se complementan.
