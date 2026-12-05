# Acta de Entrega — Constructora Cimientos

> **Borrador.** Personas por **rol** (sin nombres ni documentos de identidad): las firmas reales van en la
> copia impresa o firmada fuera del repositorio. Aquí nunca van contraseñas, llaves, tokens ni IPs: el acta
> dice **qué** acceso se transfiere y **cómo**, no el secreto. Lo marcado `PENDIENTE` no ha ocurrido todavía.

| Campo | Valor |
|---|---|
| Proyecto | Constructora Cimientos — app móvil y API |
| Cliente (organización) | _completar_ |
| Equipo que entrega | _completar_ |
| Fecha | _PENDIENTE_ |
| Lugar o medio | _PENDIENTE_ |

## 1. Alcance entregado

| Funcionalidad | Requisito | Caso de aceptación | Estado |
|---|---|---|---|
| Catálogo con búsqueda y filtros | RQ-01 | CA-01 a CA-03 | _PENDIENTE de ejecución_ |
| Registro de materiales | RQ-02 | CA-04, CA-05 | _PENDIENTE_ |
| Ajuste de existencias e indicadores del Inicio | RQ-03 | CA-06, CA-07 | _PENDIENTE_ |
| Favoritos | RQ-04 | CA-08 | _PENDIENTE_ |
| Eliminación de materiales | RQ-05 | CA-09 | _PENDIENTE_ |
| Obras y avance | RQ-06 | CA-10 | _PENDIENTE_ |
| Persistencia local | RQ-07 | CA-11 | _PENDIENTE_ |
| Ayuda y restablecer datos | RQ-08 | CA-12 | _PENDIENTE_ |
| Sincronización con la API y tolerancia a fallas | RQ-09 | CA-13 a CA-15 | _PENDIENTE_ |
| Contacto | RQ-10 | CA-16 | _PENDIENTE_ |

Fuera de alcance de 1.0.0: autenticación de usuarios en la API, publicación en tiendas de aplicaciones.

Versión del software: **1.0.0** · Etiqueta Git: `v1.0.0` (_PENDIENTE confirmar que existe_) · Imagen: `ghcr.io/<usuario>/constructora-api:1.0.0`

## 2. Ambientes

| Ambiente | Dónde | URL |
|---|---|---|
| Producción | Servidor propio (Ubuntu 24.04 + Docker) y/o Render + base gestionada | _PENDIENTE_ |
| Pruebas | _PENDIENTE (servidor del simulacro)_ | _PENDIENTE_ |
| Código fuente | Repositorio en GitHub | _PENDIENTE (URL)_ |
| Registro de imágenes | GitHub Container Registry (GHCR) | `ghcr.io/<usuario>/constructora-api` |

## 3. Documentación entregada

| Documento | Versión | Ubicación |
|---|---|---|
| Plan de Implantación | 1.0 | [`docs/plan-implantacion.md`](plan-implantacion.md) |
| Guía rápida y preguntas frecuentes | 1.0.0 | [`docs/ayuda/`](ayuda/guia-rapida.md) |
| Runbooks | 1.0.0 | [`docs/runbooks/`](runbooks/salud-en-rojo.md) |
| Casos de aceptación | 1.0.0 | [`docs/aceptacion/casos-de-aceptacion.md`](aceptacion/casos-de-aceptacion.md) |

## 4. Resultado de las pruebas de aceptación

Decisión: **_PENDIENTE_** (aceptado / aceptado con observaciones / rechazado)

| Defecto abierto | Severidad | Fecha de corrección comprometida |
|---|---|---|
| _PENDIENTE_ | | |

## 5. Resultado del simulacro cruzado

| Campo | Valor |
|---|---|
| Equipo que instaló | _PENDIENTE_ |
| Duración | _PENDIENTE_ |
| Huellas | _PENDIENTE (idénticas / diferentes)_ |
| Desviaciones corregidas en la versión del plan | _PENDIENTE_ |

## 6. Transferencia de accesos

| Acceso | Cómo se transfiere | Fecha | ¿Rotado después? |
|---|---|---|:---:|
| Repositorio y registro de imágenes | Invitación a la organización o transferencia del repositorio | _PENDIENTE_ | — |
| Servidor (cuentas y llaves del cliente) | El cliente agrega sus llaves SSH y se retiran las del equipo | _PENDIENTE_ | _PENDIENTE_ |
| Contraseñas (base de datos, panel de monitoreo, panel de la nube) | Gestor de contraseñas del cliente, por un canal distinto al de este documento | _PENDIENTE_ | _PENDIENTE_ |
| Dominio y proveedores (Render, base gestionada, monitoreo) | Cambio de titular de la cuenta o invitación como propietario | _PENDIENTE_ | _PENDIENTE_ |

## 7. Niveles de servicio acordados

> Propuesta basada en lo que el equipo puede cumplir con el servidor propio y los planes gratuitos de la
> nube. Solo se firma lo que se puede cumplir; los números se confirman con el cliente.

| Nivel de servicio | Compromiso | Cómo se mide |
|---|---|---|
| Disponibilidad mensual | 99 % (unas 7 horas sin servicio al mes) **solo en el servidor propio**, fuera de ventanas de mantenimiento. En la nube gratuita: sin compromiso numérico (el proveedor puede suspender el servicio por inactividad) | Monitor de salud en Uptime Kuma |
| Horario de soporte | Lunes a viernes, 8:00 a. m. a 5:00 p. m. | — |
| Primera respuesta / solución P1 (nadie puede usar la aplicación) | 30 min / 4 horas, o rollback | Fechas del formulario de reporte de falla |
| Primera respuesta / solución P2 (función importante sin alternativa) | 2 horas / 1 día hábil | Ídem |
| Primera respuesta / solución P3 (falla con alternativa) | 1 día hábil / 5 días hábiles | Ídem |
| Primera respuesta / solución P4 (molestia menor o mejora) | 3 días hábiles / se planea en una versión | Ídem |
| RPO / RTO | 24 h / 4 h (el RTO se confirma con el tiempo medido en el simulacro) | Restauración de prueba mensual |
| Ventana de mantenimiento | Primer sábado de cada mes, 6:00 a 8:00 p. m., máximo 30 minutos sin servicio; aviso con 3 días | Registro de mantenimiento |

Los tiempos P1 a P4 son los de la matriz de prioridad del plan (sección 9.2).

## 8. Garantía

| Campo | Valor |
|---|---|
| Duración | 30 días desde la firma (_propuesta_) |
| Cubre | Corrección sin costo de defectos de la versión 1.0.0 reportados por el formulario de falla |
| No cubre | Funcionalidades nuevas, cambios hechos por terceros, fallas de proveedores externos (Render, base gestionada, GitHub), pérdida de datos por no seguir el plan de respaldo |

Lo que no está en esta acta queda fuera de la garantía.

## 9. Pendientes

| Pendiente | Responsable (rol) | Fecha |
|---|---|---|
| Autenticación de la API (riesgo conocido, plan sección 7) | Desarrollo (N3) | _PENDIENTE_ |
| Roles de base de datos de mínimo privilegio | Desarrollo (N3) | _PENDIENTE_ |
| Respaldos cifrados y copia externa (plan sección 3) | Administrador del servidor (N2) | _PENDIENTE_ |
| Proxy inverso con HTTPS en el servidor propio | Administrador del servidor (N2) | _PENDIENTE_ |
| Capacitación a usuarios, soporte N1 y operación N2 (plan sección 9.3) | Desarrollo (N3) | _PENDIENTE_ |

## 10. Firmas

| Rol | Firma | Fecha |
|---|---|---|
| Entrega (equipo) | | |
| Recibe (cliente) | | |
| Testigo (instructor) | | |
