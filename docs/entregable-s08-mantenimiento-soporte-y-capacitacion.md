# Entregable S08 — Mantenimiento, Soporte y Capacitación

| Campo | Valor |
|---|---|
| Proyecto | Constructora Cimientos (app React Native + API `server/`) |
| Equipo | _completar_ |
| Versión del software | 1.0.0 |
| Fecha | _completar_ |

> ⚠️ **Qué está hecho y qué falta.** La configuración, los runbooks y las ayudas ya están en el repositorio. Lo que depende de otras personas o de tu servidor está marcado `PENDIENTE` (quién cubre cada nivel, el cronograma real, la prueba por otro equipo y la auditoría con herramientas). Personas por rol, nunca con datos personales.

---

## 9.1 Plan de mantenimiento

### Calendario

| Tarea | Tipo | Frecuencia | Automática / manual | Responsable (rol) | ¿Requiere ventana? |
|---|---|---|---|---|:---:|
| Parches de seguridad del SO | Preventivo | Diaria | Automática (`unattended-upgrades`, solo `-security`) | Administrador del servidor | No |
| Reinicio para parches del kernel | Preventivo | Mensual | Manual | Administrador del servidor | Sí |
| Revisión de pull requests de Dependabot | Preventivo | Semanal | Manual | Desarrollo (N3) | No |
| Restauración de prueba del respaldo | Preventivo | Mensual | Manual (`pg_restore --list` del último `diario-*.dump`) | Administrador del servidor | No |
| Revisión de espacio en disco y logs (`df -h /`, `docker system df`) | Preventivo | Semanal | Manual | Administrador del servidor | No |
| Revisión de alertas y de la tabla de fin de soporte | Preventivo | Trimestral | Manual | Desarrollo (N3) | No |
| Subir versión de Node (imagen del Dockerfile) a una LTS vigente | Adaptativo | Una vez por año | Manual | Desarrollo (N3) | Sí |

Ventana de mantenimiento propuesta: primer sábado de cada mes, 6:00 a 8:00 p. m., máximo 30 minutos sin servicio; aviso a las personas usuarias con 3 días de anticipación. _(Se acuerda con el cliente en el acta de la semana 9.)_

Para activar los parches automáticos en el servidor:

```bash
sudo apt-get install -y unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades     # elegir "Yes"
sudo unattended-upgrade --dry-run --debug | tail -5  # comprueba que funciona
```

### Fin de soporte

Consulta del equipo de desarrollo: **2 de diciembre de 2026.**

| Componente | Versión | Fin de soporte | Fuente y fecha de consulta | Acción planeada |
|---|---|---|---|---|
| Node.js (imagen `node:22-alpine` y `engines`) | 22 (LTS) | **30 de abril de 2027** (solo correcciones de seguridad desde el 21 de oct. de 2025) | endoflife.date/nodejs, 2/12/2026 | **Es el que llega primero (≈5 meses).** Planear el paso a Node 24 LTS: probar en una rama, subir `FROM node:24-alpine` y `engines`, liberar antes de marzo de 2027 |
| PostgreSQL | 17 (`postgres:17-alpine`) | 8 de noviembre de 2029 | endoflife.date/postgresql, 2/12/2026 | Planear el salto a la 18 (o 19) durante 2028, con respaldo y migración de prueba |
| Ubuntu Server (servidor propio) | 24.04 LTS | Abril–mayo de 2029 (soporte estándar) | ubuntu.com/about/release-cycle, 2/12/2026 | Planear el paso a 26.04 LTS durante 2028 |
| Expo SDK / React Native | SDK 57 / RN 0.86 | _PENDIENTE: consultar docs.expo.dev_ | _completar_ | Subir de SDK con `npx expo install expo@latest` y `npx expo install --fix`, no con Dependabot |

### Política de actualizaciones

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

## 9.2 Soporte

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

<!-- 📝 Estos tiempos son una propuesta: se acuerdan con el cliente en el acta de la semana 9. Ajústalos a las personas que de verdad tienes. -->

### Runbooks

| Runbook | Alerta o síntoma | Probado por (rol, otro equipo) | Correcciones tras la prueba |
|---|---|---|---|
| [`docs/runbooks/salud-en-rojo.md`](runbooks/salud-en-rojo.md) | "Constructora — salud" en rojo en Uptime Kuma | _PENDIENTE_ | _PENDIENTE_ |
| [`docs/runbooks/respaldo-no-corrio.md`](runbooks/respaldo-no-corrio.md) | "Respaldo diario" sin latido | _PENDIENTE_ | _PENDIENTE_ |

## 9.3 Capacitación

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

## 9.4 Ayudas en línea

| Ayuda | Enlace | Versión del software | Probada por (rol) |
|---|---|---|---|
| Guía rápida | [`docs/ayuda/guia-rapida.md`](ayuda/guia-rapida.md) y pestaña **Ayuda** de la aplicación | 1.0.0 | _PENDIENTE (otro equipo)_ |
| Preguntas frecuentes | [`docs/ayuda/preguntas-frecuentes.md`](ayuda/preguntas-frecuentes.md) y pestaña **Ayuda** | 1.0.0 | _PENDIENTE (otro equipo)_ |

Dónde se enlazan: [`README.md`](../README.md) del repositorio; dentro de la aplicación (pestaña **Ayuda**, que muestra la misma guía y las mismas preguntas desde `src/data/ayuda.ts`); y el formulario de reporte de fallas pide la versión que aparece al final de esa pestaña.

Regla de mantenimiento: cuando cambie un texto de botón, campo o pantalla, se actualizan en el mismo *pull request* `docs/ayuda/*.md` y `src/data/ayuda.ts`.

---

## ✅ Checklist de cierre (S08)

- [x] Calendario de mantenimiento, tabla de fin de soporte y política de actualizaciones
- [ ] Dependabot activo en GitHub y auditoría del proyecto con decisiones
- [x] Niveles de soporte, canal, matriz de prioridad y tiempos propuestos (falta nombrar los roles)
- [ ] Runbooks probados por otra persona
- [x] Plan de capacitación por público (falta el cronograma real)
- [ ] Guía rápida y preguntas frecuentes probadas por otra persona
- [x] Ayudas enlazadas desde el README y dentro de la aplicación
- [x] Ningún secreto ni dato personal real en el repositorio o el entregable
