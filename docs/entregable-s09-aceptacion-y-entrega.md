# Entregable S09 — Aceptación y Entrega (sección 10 del plan)

| Campo | Valor |
|---|---|
| Proyecto | Constructora Cimientos (app React Native + API `server/`) |
| Equipo | _completar_ |
| Versión del plan | 1.0 |
| Versión del software | 1.0.0 |
| Fecha | 2026-12 |

> ⚠️ **Qué está hecho y qué falta.** Están escritos el plan consolidado, los casos de aceptación, el borrador
> del acta y el guion de socialización. **No se han ejecutado** las pruebas de aceptación ni el simulacro
> cruzado (los hace otra persona y otro equipo), así que las decisiones y los resultados están marcados
> `PENDIENTE`. No los inventes: el plan no se acepta sin un simulacro superado.

---

## 10.1 Consolidación

Plan único: [`docs/plan-implantacion.md`](plan-implantacion.md). Revisión con la lista de completitud:

| Sección | Completa según la lista | Observaciones |
|---|:---:|---|
| 1. Ficha técnica | Parcial | Arquitectura y versiones listas; falta la salida real de la verificación de requisitos y medir los mínimos |
| 2. Migración | Parcial | Método, huellas y rollback documentados con `scripts/migrar.sh`; falta la evidencia ejecutada (2.1) |
| 3. Respaldo | Parcial | RPO/RTO, herramienta y restauración escritos; falta probar la restauración, cifrar y tener copia externa |
| 4. Hosting y dominio | Parcial | Servidor propio y nube definidos; falta el proxy con HTTPS y la decisión del dominio |
| 5. Instalación | Parcial | Pasos numerados con verificación, servidor y nube; sin ejecutar desde cero todavía |
| 6. Configuración | Sí | Variables, servicios, salud y pruebas; falta pegar la salida real de la prueba de humo y de F-01 a F-07 |
| 7. Seguridad | Parcial | Medidas y riesgos documentados; sin autenticación en la API, base con un solo usuario, firewall sin verificar |
| 8. Pipeline y monitoreo | Parcial | Workflows y scripts listos; faltan las evidencias de Actions y las reglas de protección |
| 9. Mantenimiento, soporte y capacitación | Parcial | Falta nombrar roles, cronograma real, auditoría y pruebas de runbooks/ayudas por otro equipo |

Revisiones hechas al consolidar:

| Revisión | Resultado |
|---|---|
| Versiones | Todas las secciones hablan de la versión 1.0.0, Node 22, PostgreSQL 17 y Ubuntu 24.04 |
| Autonomía | Se quitaron las referencias al bootcamp; el plan se lee sin haberlo cursado |
| Secretos | Sin contraseñas, tokens ni IPs reales; `.env.example` solo trae valores ficticios |
| Enlaces | Los enlaces relativos a scripts y documentos del repositorio resuelven |
| Ejecutabilidad | Pendiente: solo se comprueba de verdad con el simulacro |

Registro de cambios del plan:

| Versión | Fecha | Cambios |
|---|---|---|
| 1.0 | 2026-12 | Consolidación de las secciones 1-9 y sección 10 |
| 1.1 | _pendiente_ | Correcciones del simulacro: … |

## 10.2 Pruebas de aceptación

| Campo | Valor |
|---|---|
| Casos ejecutados / total | _0 / 16 (PENDIENTE)_ |
| Criterios de salida acordados | Propuestos: 100 % ejecutados, 0 bloqueantes y 0 mayores abiertos, menores con fecha. _PENDIENTE: acordar y firmar antes de ejecutar_ |
| Defectos (bloqueantes / mayores / menores / cosméticos) | _PENDIENTE_ |
| Decisión | _PENDIENTE_ |

Enlace al detalle de casos y resultados: [`docs/aceptacion/casos-de-aceptacion.md`](aceptacion/casos-de-aceptacion.md)

## 10.3 Simulacro cruzado

| Campo | Valor |
|---|---|
| Equipo que instaló | _PENDIENTE_ |
| Duración / tiempo máximo | _PENDIENTE_ / sugerido 90 min |
| Huellas | _PENDIENTE_ |
| Prueba de humo | _PENDIENTE_ |
| Resultado | _PENDIENTE (Superado / No superado)_ |
| Desviaciones y corrección aplicada | _PENDIENTE_ |

Enlace al registro firmado por el observador: [`docs/simulacro/registro-del-simulacro.md`](simulacro/registro-del-simulacro.md)

## 10.4 Acta de entrega

Enlace: [`docs/acta-de-entrega.md`](acta-de-entrega.md) (sin firmas reales ni secretos)

## 10.5 Socialización y lecciones aprendidas

Guion de 10 minutos y tabla de lecciones: [`docs/socializacion.md`](socializacion.md)

| Qué funcionó | Qué no funcionó | Qué haríamos distinto |
|---|---|---|
| _PENDIENTE: después de socializar_ | | |

Retroalimentación recibida en la socialización y qué se hizo con ella: _PENDIENTE_

---

## ✅ Checklist de cierre (S09)

- [x] Plan consolidado y versionado (1.0)
- [ ] Plan revisado sin pendientes críticos (ver 10.1 del plan)
- [x] Casos de aceptación escritos a partir de los requisitos
- [ ] Criterios de salida firmados, casos ejecutados y decisión documentada
- [ ] Simulacro cruzado superado (instalación, huellas idénticas, prueba de humo, dentro del tiempo)
- [ ] Plan corregido con las desviaciones del simulacro (versión 1.1)
- [x] Borrador del acta sin secretos, con niveles de servicio cumplibles
- [ ] Acta firmada
- [ ] Socialización hecha y lecciones aprendidas registradas
