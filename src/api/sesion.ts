// SEMANA 9: tokens de la sesión. Viven en memoria (rápido) y se copian a AsyncStorage
// para sobrevivir a un reinicio. Para producción usa expo-secure-store (ver README).
import AsyncStorage from '@react-native-async-storage/async-storage';

const CLAVE = 'constructora-sesion';

export interface Sesion {
  accessToken: string;
  refreshToken: string;
}

let actual: Sesion | null = null;

export const obtenerSesion = (): Sesion | null => actual;

export async function guardarSesion(sesion: Sesion | null): Promise<void> {
  actual = sesion;
  try {
    if (sesion) await AsyncStorage.setItem(CLAVE, JSON.stringify(sesion));
    else await AsyncStorage.removeItem(CLAVE);
  } catch {
    // Si el almacenamiento falla, la sesión sigue viva en memoria.
  }
}

async function cargarSesion(): Promise<void> {
  try {
    const crudo = await AsyncStorage.getItem(CLAVE);
    if (!crudo) return;
    const s = JSON.parse(crudo) as Partial<Sesion>;
    if (typeof s.accessToken === 'string' && typeof s.refreshToken === 'string') {
      actual = { accessToken: s.accessToken, refreshToken: s.refreshToken };
    }
  } catch {
    actual = null;
  }
}

/** Se resuelve cuando ya se leyó la sesión guardada: las peticiones la esperan. */
export const sesionLista: Promise<void> = cargarSesion();
