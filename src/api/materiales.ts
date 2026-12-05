// SEMANA 9: materiales contra la API (TanStack Query). La API usa nombres en español y
// snake_case; la app usa el modelo de src/types/models.ts, por eso se traduce aquí.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Categoria, Material } from '../types/models';
import { ErrorApi, peticion } from './cliente';

interface MaterialApi {
  id: string;
  nombre: string;
  categoria: Categoria;
  unidad: string;
  precio: string | number; // NUMERIC llega como texto
  stock: number;
  stock_minimo: number;
  emoji: string | null;
  descripcion: string | null;
}

const aMaterial = (m: MaterialApi): Material => ({
  id: m.id,
  name: m.nombre,
  category: m.categoria,
  unit: m.unidad,
  price: Number(m.precio),
  stock: m.stock,
  minStock: m.stock_minimo,
  emoji: m.emoji ?? '📦',
  description: m.descripcion ?? '',
});

const aPayload = (m: Material) => ({
  id: m.id,
  nombre: m.name,
  categoria: m.category,
  unidad: m.unit,
  precio: m.price,
  stock: m.stock,
  stock_minimo: m.minStock,
  emoji: m.emoji,
  descripcion: m.description,
});

export const CLAVE_MATERIALES = ['materiales'] as const;

export function useMaterialesQuery() {
  return useQuery({
    queryKey: CLAVE_MATERIALES,
    queryFn: async () => (await peticion<MaterialApi[]>('/api/materiales')).map(aMaterial),
  });
}

// Crear es seguro de repetir: el id lo genera la app y la API responde 409 si ya existe,
// así que un reintento tras un 500 nunca duplica el material.
export function useCrearMaterialApi() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (m: Material) => {
      try {
        await peticion('/api/materiales', { method: 'POST', body: aPayload(m) });
      } catch (e) {
        if (!(e instanceof ErrorApi && e.status === 409)) throw e;
      }
    },
    retry: 3,
    onSettled: () => qc.invalidateQueries({ queryKey: CLAVE_MATERIALES }),
  });
}

export function useEliminarMaterialApi() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      try {
        await peticion(`/api/materiales/${encodeURIComponent(id)}`, { method: 'DELETE' });
      } catch (e) {
        if (!(e instanceof ErrorApi && e.status === 404)) throw e; // ya no existía: igual de bien
      }
    },
    retry: 3,
    onSettled: () => qc.invalidateQueries({ queryKey: CLAVE_MATERIALES }),
  });
}
