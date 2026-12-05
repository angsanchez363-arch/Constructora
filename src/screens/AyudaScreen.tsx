// SEMANA 8: ayudas en línea dentro de la app (guía rápida + preguntas frecuentes)
// y la acción "Restablecer datos", que usa resetMaterials, resetObras y resetFavoritos (semana 4).
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import packageJson from '../../package.json';
import { PREGUNTAS, TAREAS } from '../data/ayuda';
import { useFavoritosStore } from '../stores/useFavoritosStore';
import { useMaterialsStore } from '../stores/useMaterialsStore';
import { useObrasStore } from '../stores/useObrasStore';
import { colors, font, radius, spacing } from '../theme';
import { avisar, confirmar } from '../utils/confirmar';

export default function AyudaScreen() {
  const resetMaterials = useMaterialsStore((s) => s.resetMaterials);
  const resetObras = useObrasStore((s) => s.resetObras);
  const resetFavoritos = useFavoritosStore((s) => s.resetFavoritos);
  const [abierta, setAbierta] = useState<number | null>(null);

  const restablecer = () =>
    confirmar({
      titulo: 'Restablecer datos',
      mensaje: 'Se borrarán tus cambios en materiales, obras y favoritos y volverán los datos de ejemplo.',
      textoConfirmar: 'Restablecer',
      destructivo: true,
      onConfirmar: () => {
        resetMaterials();
        resetObras();
        resetFavoritos();
        avisar('Datos restablecidos', 'La aplicación volvió a los datos de ejemplo.');
      },
    });

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Guía rápida</Text>
      <Text style={styles.subtitle}>Lo que puedes hacer en la aplicación, paso a paso.</Text>

      {TAREAS.map((t) => (
        <View key={t.titulo} style={styles.card}>
          <Text style={styles.taskTitle}>{t.titulo}</Text>
          {t.antes ? <Text style={styles.before}>Antes de empezar: {t.antes}</Text> : null}
          {t.pasos.map((p, i) => (
            <Text key={p} style={styles.step}>
              {i + 1}. {p}
            </Text>
          ))}
          {t.siSaleMal?.map((m) => (
            <Text key={m} style={styles.problem}>
              Si algo sale mal: {m}
            </Text>
          ))}
        </View>
      ))}

      <Text style={styles.sectionTitle}>Preguntas frecuentes</Text>
      <View style={styles.card}>
        {PREGUNTAS.map((q, i) => {
          const esAbierta = abierta === i;
          return (
            <View key={q.pregunta} style={[styles.faqItem, i === PREGUNTAS.length - 1 && styles.noBorder]}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: esAbierta }}
                onPress={() => setAbierta(esAbierta ? null : i)}
                style={styles.faqHeader}
              >
                <Text style={styles.faqQuestion}>{q.pregunta}</Text>
                <Ionicons name={esAbierta ? 'chevron-up' : 'chevron-down'} size={20} color={colors.muted} />
              </Pressable>
              {esAbierta ? <Text style={styles.faqAnswer}>{q.respuesta}</Text> : null}
            </View>
          );
        })}
      </View>

      <Text style={styles.sectionTitle}>Datos de la aplicación</Text>
      <Pressable
        style={styles.resetBtn}
        accessibilityRole="button"
        accessibilityLabel="Restablecer datos de ejemplo"
        onPress={restablecer}
      >
        <Text style={styles.resetText}>Restablecer datos</Text>
      </Pressable>
      <Text style={styles.version}>Versión {packageJson.version}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl },
  title: { fontSize: font.xxl, fontWeight: '800', color: colors.ink },
  subtitle: { fontSize: font.md, color: colors.muted, lineHeight: 22 },
  sectionTitle: { fontSize: font.lg, fontWeight: '700', color: colors.ink, marginTop: spacing.md },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.lg, gap: spacing.sm },
  taskTitle: { fontSize: font.lg, fontWeight: '700', color: colors.blueprint },
  before: { fontSize: font.sm, color: colors.muted, lineHeight: 20 },
  step: { fontSize: font.md, color: colors.ink, lineHeight: 22 },
  problem: { fontSize: font.sm, color: colors.warn, lineHeight: 20 },
  faqItem: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line, paddingVertical: spacing.sm },
  noBorder: { borderBottomWidth: 0 },
  faqHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  faqQuestion: { flex: 1, fontSize: font.md, fontWeight: '700', color: colors.ink },
  faqAnswer: { fontSize: font.md, color: colors.muted, lineHeight: 22, marginTop: spacing.sm },
  resetBtn: { borderWidth: 1, borderColor: colors.warn, borderRadius: radius.md, paddingVertical: spacing.md, alignItems: 'center' },
  resetText: { fontSize: font.md, fontWeight: '700', color: colors.warn },
  version: { fontSize: font.sm, color: colors.muted, textAlign: 'center' },
});
