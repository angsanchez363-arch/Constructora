// SEMANA 8: contenido de la ayuda dentro de la app (N0 del modelo de soporte).
// Es el mismo contenido de docs/ayuda/*.md; si cambias uno, actualiza el otro.
// Los nombres de botones y campos son EXACTAMENTE los de la pantalla.

export interface Tarea {
  titulo: string;
  antes?: string;
  pasos: string[];
  siSaleMal?: string[];
}

export interface Pregunta {
  pregunta: string;
  respuesta: string;
}

export const TAREAS: Tarea[] = [
  {
    titulo: 'Registrar un material nuevo',
    antes: 'Ten a mano el nombre, la unidad de venta (por ejemplo, "bulto 50 kg"), el precio y las existencias.',
    pasos: [
      'Abre la pestaña Materiales y pulsa el botón + de arriba a la derecha.',
      'Escribe el Nombre (mínimo 3 letras) y elige la Categoría.',
      'Escribe la Unidad de venta, el Precio (COP) y el Stock inicial.',
      'Pulsa Guardar material y luego Aceptar. El material aparece al inicio de la lista.',
    ],
    siSaleMal: [
      'Si ves un texto en rojo debajo de un campo, corrígelo y vuelve a pulsar Guardar material.',
      'El Stock inicial debe ser un número entero, sin decimales.',
    ],
  },
  {
    titulo: 'Ajustar las existencias de un material',
    pasos: [
      'En Materiales, toca el material (puedes usar Buscar material).',
      'Pulsa +10 para sumar o −10 para restar. El número de disponibles cambia al instante.',
      'En Inicio, "Con stock bajo" y "Valor del inventario" se actualizan solos.',
    ],
    siSaleMal: ['Las existencias nunca bajan de 0: si ya está en 0, el botón −10 no resta más.'],
  },
  {
    titulo: 'Actualizar el avance de una obra',
    pasos: [
      'Abre la pestaña Obras y toca la obra.',
      'En "Avance de obra" pulsa +10% o −10%.',
      'El estado cambia solo: 0% es planeación, de 1% a 99% es en curso y 100% es finalizada.',
    ],
  },
  {
    titulo: 'Marcar un material como favorito',
    pasos: [
      'Abre el material y pulsa ☆ Favorito. El botón cambia a ★ Favorito.',
      'Para ver solo tus favoritos, en la lista de Materiales activa Solo favoritos.',
    ],
  },
  {
    titulo: 'Eliminar un material',
    pasos: [
      'Abre el material, baja hasta el final y pulsa Eliminar material.',
      'Confirma con Eliminar. El material desaparece también de favoritos y de las obras.',
    ],
    siSaleMal: ['Eliminar no se puede deshacer. Si te equivocas, vuelve a registrarlo o usa Restablecer datos.'],
  },
];

export const PREGUNTAS: Pregunta[] = [
  {
    pregunta: 'Creé un material y no lo encuentro en la lista',
    respuesta:
      'Revisa que no tengas activos Solo con existencias o Solo favoritos, y que el filtro de categoría de arriba esté en Todos. También puedes escribirlo en Buscar material.',
  },
  {
    pregunta: 'Un material con 0 disponibles sigue apareciendo',
    respuesta:
      'Es normal: se muestra como Agotado para que lo repongas. Para ocultarlo de la lista, activa Solo con existencias.',
  },
  {
    pregunta: 'Cambié el avance de una obra y ahora dice "En curso", yo no lo cambié',
    respuesta:
      'El estado se calcula con el avance: más de 0% y menos de 100% es "En curso". Al llegar a 100% pasa a "Finalizada".',
  },
  {
    pregunta: '¿Mis cambios se guardan si cierro la aplicación?',
    respuesta:
      'Sí. Materiales, avances y favoritos se guardan en este dispositivo. No se comparten con otros teléfonos ni con la oficina.',
  },
  {
    pregunta: 'Abrí la aplicación y los datos volvieron a ser los de ejemplo',
    respuesta:
      'Pasa si se borraron los datos de la aplicación desde los ajustes del teléfono, o si pulsaste Restablecer datos. Vuelve a cargar tus cambios; si sigue ocurriendo, repórtalo desde Contacto.',
  },
  {
    pregunta: '¿Cómo reporto una falla o hago una pregunta?',
    respuesta:
      'Escribe al correo de la pestaña Contacto, indicando la versión de la aplicación (aparece abajo en esta pantalla), qué hacías y qué pasó. No envíes contraseñas ni datos de clientes.',
  },
];
