// SEMANA 4: tercer store. Materiales marcados como favoritos (persistido).
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface FavoritosState {
  materialIds: string[];
  toggleFavorito: (materialId: string) => void;
  /** Quita un id (p. ej. cuando se elimina el material). */
  quitarFavorito: (materialId: string) => void;
  /** Deja solo los ids que existen en `idsValidos` (limpia referencias huérfanas). */
  depurar: (idsValidos: string[]) => void;
  resetFavoritos: () => void;
}

export const useFavoritosStore = create<FavoritosState>()(
  persist(
    (set) => ({
      materialIds: [],
      toggleFavorito: (materialId) =>
        set((state) => ({
          materialIds: state.materialIds.includes(materialId)
            ? state.materialIds.filter((id) => id !== materialId)
            : [...state.materialIds, materialId],
        })),

      quitarFavorito: (materialId) =>
        set((state) =>
          state.materialIds.includes(materialId)
            ? { materialIds: state.materialIds.filter((id) => id !== materialId) }
            : state,
        ),

      depurar: (idsValidos) =>
        set((state) => {
          const validos = new Set(idsValidos);
          const limpios = state.materialIds.filter((id) => validos.has(id));
          return limpios.length === state.materialIds.length ? state : { materialIds: limpios };
        }),

      resetFavoritos: () => set({ materialIds: [] }),
    }),
    {
      name: 'constructora-favoritos',
      // v2: se sanea lo guardado por la v1 (arreglo válido y sin ids repetidos).
      version: 2,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ materialIds: state.materialIds }),
      migrate: (persisted) => {
        const ids = (persisted as { materialIds?: unknown } | null)?.materialIds;
        const lista = Array.isArray(ids) ? ids.filter((id): id is string => typeof id === 'string') : [];
        return { materialIds: Array.from(new Set(lista)) } as FavoritosState;
      },
    },
  ),
);
