// SEMANA 4: segundo store. Guarda las obras y el filtro de estado seleccionado.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { OBRAS } from '../data/obras';
import type { EstadoObra, Obra } from '../types/models';

export type FiltroObras = 'todas' | EstadoObra;

interface ObrasState {
  obras: Obra[];
  filtro: FiltroObras;
  setFiltro: (filtro: FiltroObras) => void;
  /** Cambia el avance (0-100) y actualiza el estado de la obra según el valor. */
  setAvance: (id: string, avance: number) => void;
  /** Quita un material de todas las obras que lo usan. */
  quitarMaterial: (materialId: string) => void;
  /** Deja en cada obra solo los materiales que existen en `idsValidos`. */
  depurarMateriales: (idsValidos: string[]) => void;
  resetObras: () => void;
}

function estadoPorAvance(avance: number): EstadoObra {
  if (avance >= 100) return 'finalizada';
  if (avance > 0) return 'en_curso';
  return 'planeacion';
}

export const useObrasStore = create<ObrasState>()(
  persist(
    (set) => ({
      obras: OBRAS,
      filtro: 'todas',

      setFiltro: (filtro) => set({ filtro }),

      setAvance: (id, avance) => {
        const valor = Math.min(100, Math.max(0, Math.round(avance)));
        set((state) => ({
          obras: state.obras.map((o) =>
            o.id === id ? { ...o, avance: valor, estado: estadoPorAvance(valor) } : o,
          ),
        }));
      },

      quitarMaterial: (materialId) =>
        set((state) => ({
          obras: state.obras.map((o) =>
            o.materialIds.includes(materialId)
              ? { ...o, materialIds: o.materialIds.filter((id) => id !== materialId) }
              : o,
          ),
        })),

      depurarMateriales: (idsValidos) => {
        const validos = new Set(idsValidos);
        set((state) => {
          if (state.obras.every((o) => o.materialIds.every((id) => validos.has(id)))) return state;
          return {
            obras: state.obras.map((o) => ({ ...o, materialIds: o.materialIds.filter((id) => validos.has(id)) })),
          };
        });
      },

      resetObras: () => set({ obras: OBRAS, filtro: 'todas' }),
    }),
    {
      name: 'constructora-obras',
      // v2: se sanea lo guardado por la v1 (cada obra con su arreglo materialIds).
      // Si el modelo de Obra cambia otra vez, sube la versión y agrega aquí el paso de migración.
      version: 2,
      storage: createJSONStorage(() => AsyncStorage),
      // El filtro es estado de UI: se mantiene entre pantallas pero no se guarda en disco
      partialize: (state) => ({ obras: state.obras }),
      migrate: (persisted) => {
        const guardado = (persisted as { obras?: unknown } | null)?.obras;
        if (!Array.isArray(guardado)) return { obras: OBRAS };
        return {
          obras: (guardado as Obra[]).map((o) => ({
            ...o,
            materialIds: Array.isArray(o.materialIds) ? o.materialIds : [],
          })),
        };
      },
    },
  ),
);

export const selectObrasEnCurso = (s: ObrasState): Obra[] =>
  s.obras.filter((o) => o.estado === 'en_curso');

export const selectObrasFiltradas = (s: ObrasState): Obra[] =>
  s.filtro === 'todas' ? s.obras : s.obras.filter((o) => o.estado === s.filtro);
