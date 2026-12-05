import { NavigationContainer } from '@react-navigation/native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import RootTabs from './src/navigation/RootTabs';
import { useHidratado } from './src/stores/hidratacion';
import { colors } from './src/theme';

// SEMANA 9 (jefe final): la API puede tardar o devolver errores 500 al azar.
// Con `retry: 3` TanStack Query repite solo la consulta fallida, con espera creciente
// (0,5 s → 1 s → 2 s: unos 3,5 s en total), y el usuario no ve ningún error.
// OJO: `retry: false` apaga esos reintentos y deja el mensaje de error hasta tocar "Reintentar".
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 3,
      retryDelay: (intento) => Math.min(500 * 2 ** intento, 4000),
      staleTime: 30_000,
    },
  },
});

export default function App() {
  // SEMANA 4: no se pinta nada hasta que los stores lean lo guardado (evita el parpadeo).
  const listo = useHidratado();

  if (!listo) {
    return (
      <View style={styles.cargando} accessibilityLabel="Cargando datos">
        <StatusBar style="light" />
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <NavigationContainer>
          <StatusBar style="light" />
          <RootTabs />
        </NavigationContainer>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}

const styles = StyleSheet.create({
  cargando: { flex: 1, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
});
