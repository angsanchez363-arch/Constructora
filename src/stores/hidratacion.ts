// SEMANA 4 (corrección): espera a que los tres stores lean AsyncStorage antes de pintar,
// para que no se vea un parpadeo de los datos de ejemplo antes de los guardados.
import { useEffect, useState } from 'react';
import { useFavoritosStore } from './useFavoritosStore';
import { useMaterialsStore } from './useMaterialsStore';
import { useObrasStore } from './useObrasStore';

/** Si el almacenamiento no responde, la app se muestra igual pasado este tiempo. */
const TIEMPO_MAXIMO_MS = 3000;

const todosHidratados = (): boolean =>
  useMaterialsStore.persist.hasHydrated() &&
  useObrasStore.persist.hasHydrated() &&
  useFavoritosStore.persist.hasHydrated();

/**
 * Quita de favoritos y de las obras los ids de materiales que ya no existen.
 * Limpia lo que haya dejado una versión anterior de la app (idempotente).
 */
export function sincronizarReferencias(): void {
  const ids = useMaterialsStore.getState().materials.map((m) => m.id);
  useFavoritosStore.getState().depurar(ids);
  useObrasStore.getState().depurarMateriales(ids);
}

/** true cuando los tres stores persistidos ya cargaron lo guardado en el dispositivo. */
export function useHidratado(): boolean {
  const [listo, setListo] = useState(false);

  useEffect(() => {
    let terminado = false;
    const terminar = () => {
      if (terminado) return;
      terminado = true;
      sincronizarReferencias();
      setListo(true);
    };
    const revisar = () => {
      if (todosHidratados()) terminar();
    };

    const cancelar = [
      useMaterialsStore.persist.onFinishHydration(revisar),
      useObrasStore.persist.onFinishHydration(revisar),
      useFavoritosStore.persist.onFinishHydration(revisar),
    ];
    revisar();
    const temporizador = setTimeout(terminar, TIEMPO_MAXIMO_MS);

    return () => {
      clearTimeout(temporizador);
      cancelar.forEach((c) => c());
    };
  }, []);

  return listo;
}
