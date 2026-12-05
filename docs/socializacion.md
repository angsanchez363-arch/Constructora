# Socialización — guion de 10 minutos

Presentación de resultados de la implantación al cliente y a los demás equipos. Se muestran **resultados con
evidencia** (tiempos, huellas, enlaces a ejecuciones), no una lista de tecnologías. Mostrar un problema
encontrado y cómo se resolvió genera más confianza que una demostración perfecta.

| Min | Contenido | Qué mostrar |
|---|---|---|
| 1 | Qué es el software y para quién | La app en el teléfono: Inicio, Materiales, Obras. Personal de obra y oficina de la constructora |
| 2 | Dónde y cómo corre | El diagrama de la sección 1 del plan; servidor propio y nube; `docker compose ps` con todo `healthy` |
| 2 | Demostración en vivo | Crear un material en la app y verlo en `GET /api/materiales`; detener la API y mostrar el aviso con **Reintentar**; el monitor de salud en Uptime Kuma |
| 2 | Resultado del simulacro | Tiempo total frente al máximo, huellas idénticas, desviaciones y qué se corrigió en la versión 1.1 del plan _(PENDIENTE: llenar con el registro real)_ |
| 2 | Riesgos y pendientes | La lista 10.1 del plan: autenticación de la API, respaldos cifrados con copia externa, HTTPS en el servidor propio |
| 1 | Preguntas | — |

## Lecciones aprendidas (las completa el equipo después de la socialización)

| Qué funcionó | Qué no funcionó | Qué haríamos distinto |
|---|---|---|
| | | |

## Retroalimentación recibida

| Observación (concreta, sobre el plan o el software) | Qué se hizo con ella |
|---|---|
| | |
