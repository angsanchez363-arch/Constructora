// SEMANA 4 (corrección): Alert.alert con botones no funciona en la web (no muestra nada).
// Estas dos funciones usan Alert en el teléfono y los cuadros del navegador en la web.
import { Alert, Platform } from 'react-native';

// En la web existen confirm() y alert() del navegador; se tipan aquí para no depender de la librería DOM.
interface DialogosWeb {
  confirm: (mensaje: string) => boolean;
  alert: (mensaje: string) => void;
}
const web = globalThis as unknown as DialogosWeb;

interface OpcionesConfirmar {
  titulo: string;
  mensaje: string;
  textoConfirmar: string;
  destructivo?: boolean;
  onConfirmar: () => void;
}

/** Pregunta "¿seguro?" y ejecuta onConfirmar solo si la persona acepta. */
export function confirmar({ titulo, mensaje, textoConfirmar, destructivo = false, onConfirmar }: OpcionesConfirmar): void {
  if (Platform.OS === 'web') {
    if (web.confirm(`${titulo}\n\n${mensaje}`)) onConfirmar();
    return;
  }
  Alert.alert(titulo, mensaje, [
    { text: 'Cancelar', style: 'cancel' },
    { text: textoConfirmar, style: destructivo ? 'destructive' : 'default', onPress: onConfirmar },
  ]);
}

/** Muestra un aviso con un solo botón y ejecuta alAceptar al cerrarlo. */
export function avisar(titulo: string, mensaje: string, alAceptar?: () => void): void {
  if (Platform.OS === 'web') {
    web.alert(`${titulo}\n\n${mensaje}`);
    alAceptar?.();
    return;
  }
  Alert.alert(titulo, mensaje, [{ text: 'Aceptar', onPress: alAceptar }]);
}
