# Pruebas de aceptación — Constructora Cimientos 1.0.0

Las pruebas técnicas (prueba de humo, CI) responden "¿funciona como lo construimos?". Estas responden
"¿hace lo que la constructora necesita?" y las ejecuta una persona que hace de cliente.

## Plan de pruebas

| Elemento | Contenido |
|---|---|
| Alcance | Requisitos RQ-01 a RQ-10 de la tabla siguiente. **Fuera de alcance:** autenticación de usuarios (la API no la tiene en 1.0.0) y publicación en tiendas de aplicaciones |
| Ambiente | Instalación igual a producción, versión **1.0.0**, con la app apuntando a esa API (`EXPO_PUBLIC_API_URL`) |
| Datos | Los datos de ejemplo del proyecto (12 materiales y 5 obras, sintéticos). Nunca datos reales de clientes |
| Participantes | Ejecuta: persona que hace de cliente (_completar rol_). Acompaña: desarrollo (N3). Decide: cliente |
| Criterios de entrada | CI en verde, prueba de humo en verde, guía rápida entregada a quien ejecuta |
| Registro | Resultado por caso, evidencia (captura o nota) y defectos encontrados |

### Criterios de salida (se firman **antes** de ejecutar)

> Propuesta del equipo. Se acuerdan con el cliente y se anota la fecha de acuerdo antes de probar.

- 100 % de los casos ejecutados
- 0 defectos bloqueantes y 0 mayores abiertos
- Defectos menores y cosméticos con fecha de corrección acordada

Fecha del acuerdo: ____________ · Acordado por (roles): ____________

### Severidad de los defectos

| Severidad | Significado | Ejemplo en este proyecto |
|---|---|---|
| Bloqueante | Impide una tarea principal, sin alternativa | No se puede registrar un material |
| Mayor | Una tarea falla y la alternativa es costosa | Las existencias bajan de 0 |
| Menor | Molestia; la tarea se completa | Mensaje de error poco claro |
| Cosmético | Visual, sin efecto en la tarea | Error de ortografía |

## Requisitos

| ID | Requisito |
|---|---|
| RQ-01 | Consultar el catálogo de materiales con búsqueda y filtros (categoría, con existencias, favoritos) |
| RQ-02 | Registrar un material nuevo con validación de los datos |
| RQ-03 | Ajustar las existencias de un material y ver el efecto en el Inicio |
| RQ-04 | Marcar materiales como favoritos |
| RQ-05 | Eliminar un material con confirmación |
| RQ-06 | Consultar las obras y actualizar su avance |
| RQ-07 | Conservar los datos al cerrar y volver a abrir la aplicación |
| RQ-08 | Tener ayuda dentro de la aplicación y poder restablecer los datos de ejemplo |
| RQ-09 | Sincronizar con la API y seguir usable cuando la API falla |
| RQ-10 | Contactar a la constructora desde la aplicación |

## Casos de aceptación

Formato *Dado / Cuando / Entonces*. Las columnas de resultado las llena quien ejecuta.

| ID | Req. | Caso | Resultado (Pasa / Falla) | Severidad si falla | Evidencia |
|---|---|---|:---:|:---:|---|
| CA-01 | RQ-01 | **Dado** que estoy en **Materiales**, **cuando** escribo "cemento" en **Buscar material**, **entonces** veo solo los materiales cuyo nombre lo contiene (p. ej. "Cemento gris") | | | |
| CA-02 | RQ-01 | **Dado** que estoy en **Materiales**, **cuando** elijo la categoría **Acero**, **entonces** solo veo materiales de acero (varilla y malla) | | | |
| CA-03 | RQ-01 | **Dado** que existe un material con 0 existencias ("Tubo conduit PVC 3/4\""), **cuando** activo **Solo con existencias**, **entonces** ese material no aparece | | | |
| CA-04 | RQ-02 | **Dado** que abro el formulario con **+**, **cuando** lleno nombre, categoría, unidad, precio y stock válidos y pulso **Guardar material**, **entonces** el material aparece al inicio de la lista | | | |
| CA-05 | RQ-02 | **Dado** el formulario abierto, **cuando** escribo un nombre de menos de 3 letras o un stock con decimales, **entonces** veo un texto en rojo bajo el campo y el material no se guarda | | | |
| CA-06 | RQ-03 | **Dado** un material con existencias, **cuando** pulso **+10** y **−10**, **entonces** el número cambia al instante y **nunca baja de 0** | | | |
| CA-07 | RQ-03 | **Dado** que ajusto las existencias de un material, **cuando** vuelvo a **Inicio**, **entonces** "Con stock bajo" y "Valor del inventario" reflejan el cambio | | | |
| CA-08 | RQ-04 | **Dado** un material, **cuando** pulso **☆ Favorito** y luego activo **Solo favoritos** en la lista, **entonces** el material aparece en esa vista | | | |
| CA-09 | RQ-05 | **Dado** un material marcado como favorito, **cuando** pulso **Eliminar material** y confirmo, **entonces** desaparece de la lista, de favoritos y de las obras que lo usaban | | | |
| CA-10 | RQ-06 | **Dado** una obra en planeación (0 %), **cuando** pulso **+10 %**, **entonces** el avance sube y el estado pasa a "en curso"; al llegar a 100 % pasa a "finalizada" | | | |
| CA-11 | RQ-07 | **Dado** que registré un material y ajusté existencias, **cuando** cierro la aplicación por completo y la abro de nuevo, **entonces** los cambios siguen ahí | | | |
| CA-12 | RQ-08 | **Dado** que modifiqué datos, **cuando** abro **Ayuda** y pulso **Restablecer datos**, **entonces** vuelven los datos de ejemplo y la guía y las preguntas frecuentes se leen | | | |
| CA-13 | RQ-09 | **Dado** que la API está disponible, **cuando** registro un material en la app, **entonces** también aparece en la respuesta de `GET /api/materiales` | | | |
| CA-14 | RQ-09 | **Dado** que la API está detenida, **cuando** abro **Materiales** o arrastro para actualizar, **entonces** veo el aviso "No se pudo actualizar desde el servidor", el botón **Reintentar** y los datos guardados | | | |
| CA-15 | RQ-09 | **Dado** que la API devuelve un error 500 aislado, **cuando** abro **Materiales**, **entonces** la lista carga sin mostrar error porque la app reintenta sola | | | |
| CA-16 | RQ-10 | **Dado** que estoy en **Contacto**, **cuando** toco el teléfono o el correo, **entonces** se abre la aplicación de llamadas o de correo | | | |

## Resultado

| Campo | Valor |
|---|---|
| Fecha de ejecución | |
| Quién ejecutó (rol) | |
| Casos ejecutados / total | _0 / 16_ |
| Defectos (bloqueantes / mayores / menores / cosméticos) | |
| **Decisión** | _PENDIENTE: aceptado / aceptado con observaciones / rechazado_ |

### Defectos encontrados

| # | Caso | Severidad | Descripción | Corrección comprometida (fecha) |
|---|---|---|---|---|
| | | | | |

Regla de decisión: **aceptado** si cumple todos los criterios de salida; **aceptado con observaciones**
si solo hay menores o cosméticos con plan de corrección; **rechazado** si queda algún bloqueante o mayor
abierto (se corrige y se repiten los casos afectados).
