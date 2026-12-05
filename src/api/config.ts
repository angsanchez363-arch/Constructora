// SEMANA 9: configuración del cliente de la API.
// En el celular físico "localhost" no sirve: define EXPO_PUBLIC_API_URL con la IP de tu
// computador (p. ej. http://192.168.1.20:8000) en un archivo .env o al iniciar Expo.
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000').replace(/\/$/, '');

// Ruta que renueva el token de acceso. AJÚSTALA a la que use tu API del reto (misión 8).
export const RUTA_REFRESH = process.env.EXPO_PUBLIC_API_REFRESH_PATH ?? '/api/auth/refresh';

// Una respuesta lenta no debe dejar la app colgada: se corta y el reintento automático actúa.
export const TIEMPO_MAXIMO_MS = 8000;
