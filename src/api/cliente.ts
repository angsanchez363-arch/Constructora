// SEMANA 9: cliente HTTP resistente.
// - Corta las respuestas lentas (TIEMPO_MAXIMO_MS).
// - Ante un 401 renueva el token UNA sola vez, aunque fallen varias peticiones a la vez,
//   y repite la petición original sin que el usuario se entere (semana 8).
// - Los reintentos ante errores 500 o de red los hace TanStack Query (semana 5), ver App.tsx.
import { API_URL, RUTA_REFRESH, TIEMPO_MAXIMO_MS } from './config';
import { guardarSesion, obtenerSesion, sesionLista } from './sesion';

export class ErrorApi extends Error {
  readonly status: number; // 0 = sin conexión o tiempo agotado
  constructor(status: number, mensaje: string) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.status = status;
  }
}

interface Opciones {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
}

const texto = (v: unknown): string | undefined => (typeof v === 'string' && v ? v : undefined);

async function conTiempo(url: string, init: RequestInit): Promise<Response> {
  const control = new AbortController();
  const temporizador = setTimeout(() => control.abort(), TIEMPO_MAXIMO_MS);
  try {
    return await fetch(url, { ...init, signal: control.signal });
  } catch {
    throw new ErrorApi(0, control.signal.aborted ? 'El servidor tardó demasiado' : 'Sin conexión con el servidor');
  } finally {
    clearTimeout(temporizador);
  }
}

// Una sola renovación en vuelo: las demás peticiones esperan la misma promesa.
let renovando: Promise<boolean> | null = null;

function renovarToken(): Promise<boolean> {
  if (renovando) return renovando;
  renovando = (async () => {
    const sesion = obtenerSesion();
    if (!sesion) return false;
    try {
      const r = await conTiempo(`${API_URL}${RUTA_REFRESH}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ refreshToken: sesion.refreshToken }),
      });
      if (!r.ok) {
        // Refresh rechazado de verdad: la sesión murió. Un 500 aquí NO la borra (puede ser el jefe).
        if (r.status === 401 || r.status === 403) await guardarSesion(null);
        return false;
      }
      const d = (await r.json()) as Record<string, unknown>;
      const accessToken = texto(d.accessToken) ?? texto(d.access_token) ?? texto(d.token);
      if (!accessToken) return false;
      const refreshToken = texto(d.refreshToken) ?? texto(d.refresh_token) ?? sesion.refreshToken;
      await guardarSesion({ accessToken, refreshToken });
      return true;
    } catch {
      return false;
    }
  })().finally(() => {
    renovando = null;
  });
  return renovando;
}

export async function peticion<T>(ruta: string, opciones: Opciones = {}, yaRenovado = false): Promise<T> {
  await sesionLista;
  const { method = 'GET', body } = opciones;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const sesion = obtenerSesion();
  if (sesion) headers.Authorization = `Bearer ${sesion.accessToken}`;

  const r = await conTiempo(`${API_URL}${ruta}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (r.status === 401 && !yaRenovado && (await renovarToken())) {
    return peticion<T>(ruta, opciones, true);
  }
  if (!r.ok) {
    let mensaje = `Error ${r.status}`;
    try {
      mensaje = texto(((await r.json()) as { error?: unknown }).error) ?? mensaje;
    } catch {
      // la respuesta de error no era JSON
    }
    throw new ErrorApi(r.status, mensaje);
  }
  return (await r.json()) as T;
}
