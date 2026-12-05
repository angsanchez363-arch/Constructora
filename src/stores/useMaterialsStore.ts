// SEMANA 4: store global de materiales con Zustand + persistencia en AsyncStorage.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { MATERIALS } from '../data/materials';
import type { Material } from '../types/models';
import { useFavoritosStore } from './useFavoritosStore';
import { useObrasStore } from './useObrasStore';

export type NuevoMaterial = Omit<Material, 'id' | 'emoji' | 'minStock'>;

interface MaterialsState {
  materials: Material[];
  addMaterial: (data: NuevoMaterial) => Material;
  adjustStock: (id: string, delta: number) => void;
  removeMaterial: (id: string) => void;
  resetMaterials: () => void;
  /** SEMANA 9: agrega los materiales de la API que aún no existen aquí (no pisa cambios locales). */
  mergeRemotos: (remotos: Material[]) => void;
}

export const useMaterialsStore = create<MaterialsState>()(
  persist(
    (set) => ({
      materials: MATERIALS,

      addMaterial: (data) => {
        const nuevo: Material = { ...data, id: `mat-${Date.now()}`, emoji: '📦', minStock: 10 };
        set((state) => ({ materials: [nuevo, ...state.materials] }));
        return nuevo;
      },

      // El stock nunca baja de 0
      adjustStock: (id, delta) =>
        set((state) => ({
          materials: state.materials.map((m) =>
            m.id === id ? { ...m, stock: Math.max(0, m.stock + delta) } : m,
          ),
        })),

      // Al borrar un material también se limpian sus referencias en favoritos y en las obras,
      // para que esos ids no se acumulen en el almacenamiento.
      removeMaterial: (id) => {
        set((state) => ({ materials: state.materials.filter((m) => m.id !== id) }));
        useFavoritosStore.getState().quitarFavorito(id);
        useObrasStore.getState().quitarMaterial(id);
      },

      resetMaterials: () => set({ materials: MATERIALS }),

      mergeRemotos: (remotos) =>
        set((state) => {
          const ids = new Set(state.materials.map((m) => m.id));
          const nuevos = remotos.filter((m) => !ids.has(m.id));
          return nuevos.length > 0 ? { materials: [...state.materials, ...nuevos] } : state;
        }),
    }),
    {
      name: 'constructora-materials',
      // v2: se sanea lo guardado por la v1. Si el modelo de Material cambia otra vez,
      // sube la versión y agrega aquí el paso de migración correspondiente.
      version: 2,
      storage: createJSONStorage(() => AsyncStorage),
      // Solo se persisten los datos, no las funciones
      partialize: (state) => ({ materials: state.materials }),
      migrate: (persisted) => {
        const guardado = (persisted as { materials?: unknown } | null)?.materials;
        return { materials: Array.isArray(guardado) ? (guardado as Material[]) : MATERIALS };
      },
    },
  ),
);

// Selectores reutilizables (se usan con useShallow cuando devuelven arrays nuevos)
export const selectStockBajo = (s: MaterialsState): Material[] =>
  s.materials.filter((m) => m.stock <= m.minStock);

export const selectValorInventario = (s: MaterialsState): number =>
  s.materials.reduce((sum, m) => sum + m.price * m.stock, 0);
