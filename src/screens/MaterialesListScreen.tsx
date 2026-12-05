// SEMANA 2: FlatList, TextInput (búsqueda), Switch, chips de filtro y pull-to-refresh.
// SEMANA 9: el pull-to-refresh y la carga inicial piden los materiales a la API con TanStack Query.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useMaterialesQuery } from '../api/materiales';
import Chip from '../components/Chip';
import EmptyState from '../components/EmptyState';
import MaterialCard from '../components/MaterialCard';
import SearchInput from '../components/SearchInput';
import { useFavoritosStore } from '../stores/useFavoritosStore';
import { useMaterialsStore } from '../stores/useMaterialsStore';
import { CATEGORIAS } from '../data/materials';
import { colors, font, spacing } from '../theme';
import type { Categoria } from '../types/models';
import type { MaterialesStackScreenProps } from '../types/navigation';

type Filtro = 'Todos' | Categoria;

export default function MaterialesListScreen({ navigation }: MaterialesStackScreenProps<'MaterialesList'>) {
  const materials = useMaterialsStore((s) => s.materials);
  const favoritos = useFavoritosStore((s) => s.materialIds);
  const [query, setQuery] = useState('');
  const [categoria, setCategoria] = useState<Filtro>('Todos');
  const [soloDisponibles, setSoloDisponibles] = useState(false);
  const [soloFavoritos, setSoloFavoritos] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const mergeRemotos = useMaterialsStore((s) => s.mergeRemotos);
  const { data: remotos, isError, refetch } = useMaterialesQuery();

  // Lo que llega de la API se suma al catálogo local; los cambios locales no se pisan.
  useEffect(() => {
    if (remotos) mergeRemotos(remotos);
  }, [remotos, mergeRemotos]);

  const data = useMemo(() => {
    const q = query.trim().toLowerCase();
    return materials.filter((m) => {
      if (categoria !== 'Todos' && m.category !== categoria) return false;
      if (soloDisponibles && m.stock === 0) return false;
      if (soloFavoritos && !favoritos.includes(m.id)) return false;
      if (q && !m.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [materials, favoritos, query, categoria, soloDisponibles, soloFavoritos]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  return (
    <View style={styles.screen}>
      {isError && (
        <View style={styles.aviso} accessibilityRole="alert">
          <Text style={styles.avisoTexto}>No se pudo actualizar desde el servidor. Se muestran los datos guardados.</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Reintentar" onPress={() => void refetch()}>
            <Text style={styles.avisoAccion}>Reintentar</Text>
          </Pressable>
        </View>
      )}
      <View style={styles.filters}>
        <SearchInput value={query} onChangeText={setQuery} placeholder="Buscar material" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {(['Todos', ...CATEGORIAS] as Filtro[]).map((c) => (
            <Chip key={c} label={c} selected={categoria === c} onPress={() => setCategoria(c)} />
          ))}
        </ScrollView>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Solo con existencias</Text>
          <Switch
            value={soloDisponibles}
            onValueChange={setSoloDisponibles}
            trackColor={{ false: colors.line, true: colors.accent }}
            thumbColor={colors.surface}
          />
        </View>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Solo favoritos</Text>
          <Switch
            value={soloFavoritos}
            onValueChange={setSoloFavoritos}
            trackColor={{ false: colors.line, true: colors.accent }}
            thumbColor={colors.surface}
          />
        </View>
      </View>

      <FlatList
        data={data}
        extraData={favoritos}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <MaterialCard
            material={item}
            favorito={favoritos.includes(item.id)}
            onPress={() => navigation.navigate('MaterialDetail', { materialId: item.id })}
          />
        )}
        ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <EmptyState icon="search-outline" title="Sin resultados" message="Cambia la búsqueda o quita algún filtro." />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  aviso: { backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.line, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  avisoTexto: { flex: 1, fontSize: font.sm, color: colors.ink },
  avisoAccion: { fontSize: font.sm, fontWeight: '700', color: colors.blueprint },
  filters: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, gap: spacing.md },
  chips: { gap: spacing.sm },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  switchLabel: { fontSize: font.md, color: colors.ink },
  list: { padding: spacing.lg, paddingBottom: spacing.xxl, flexGrow: 1 },
});
