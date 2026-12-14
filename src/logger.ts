import type { NivelLog } from "./config";

export type { NivelLog } from "./config";

export interface Logger {
  debug: (mensaje: string, contexto?: Record<string, unknown>) => void;
  info: (mensaje: string, contexto?: Record<string, unknown>) => void;
  warn: (mensaje: string, contexto?: Record<string, unknown>) => void;
  error: (mensaje: string, contexto?: Record<string, unknown>) => void;
}

interface EstadoRedaccion {
  profundidad: number;
  vistos: WeakSet<object>;
}

interface EntradaLog {
  nivel: NivelLog;
  mensaje: string;
  contexto: Record<string, unknown> | undefined;
  salida: (linea: string) => void;
}

const PESO_NIVEL: Record<NivelLog, number> = { debug: 0, info: 1, warn: 2, error: 3 };
const FRAGMENTOS_SENSIBLES = ["token", "secret", "key", "authorization", "cookie", "password"];
const EXCEPCIONES_METRICAS = new Set(["tokens_entrada", "tokens_salida", "token_count"]);
const PATRON_TOKEN_DISCORD = /[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{6,}\.[A-Za-z0-9_-]{20,}/g;
const PATRON_WEBHOOK = /https:\/\/(?:canary\.|ptb\.)?discord\.com\/api\/webhooks\/[^\s"']+/gi;
const PATRON_BEARER = /Bearer\s+[^\s"']+/gi;
const PATRON_QUERY_KEY = /([?&]key=)[^&\s"']+/gi;

function esClaveSensible(clave: string): boolean {
  const normalizada = clave.toLowerCase();
  if (EXCEPCIONES_METRICAS.has(normalizada)) return false;
  return FRAGMENTOS_SENSIBLES.some((fragmento) => normalizada.includes(fragmento));
}

function redactarTexto(texto: string): string {
  return texto
    .replace(PATRON_TOKEN_DISCORD, "[REDACTADO]")
    .replace(PATRON_WEBHOOK, "[REDACTADO]")
    .replace(PATRON_BEARER, "[REDACTADO]")
    .replace(PATRON_QUERY_KEY, "$1[REDACTADO]");
}

function redactarPrimitivo(valor: unknown): unknown {
  if (typeof valor === "string") return redactarTexto(valor);
  if (typeof valor === "bigint") return valor.toString();
  if (typeof valor === "function" || typeof valor === "symbol") return undefined;
  return valor;
}

function redactarEntradaObjeto(obj: object, estado: EstadoRedaccion): Record<string, unknown> {
  const resultado: Record<string, unknown> = {};
  const siguiente: EstadoRedaccion = {
    profundidad: estado.profundidad + 1,
    vistos: estado.vistos,
  };

  for (const [clave, valor] of Object.entries(obj)) {
    if (typeof valor === "function" || typeof valor === "symbol") continue;
    resultado[clave] = esClaveSensible(clave) ? "[REDACTADO]" : redactarInterno(valor, siguiente);
  }
  return resultado;
}

function redactarObjeto(obj: object, estado: EstadoRedaccion): unknown {
  if (estado.vistos.has(obj)) return "[CICLO]";
  if (estado.profundidad >= 5) return "[PROFUNDIDAD_MAXIMA]";
  if (obj instanceof Error) {
    return { name: obj.name, message: redactarTexto(obj.message) };
  }

  estado.vistos.add(obj);
  try {
    if (Array.isArray(obj)) {
      const siguiente = { profundidad: estado.profundidad + 1, vistos: estado.vistos };
      return obj.map((item) => redactarInterno(item, siguiente));
    }
    return redactarEntradaObjeto(obj, estado);
  } finally {
    estado.vistos.delete(obj);
  }
}

function redactarInterno(valor: unknown, estado: EstadoRedaccion): unknown {
  if (valor === null || typeof valor !== "object") return redactarPrimitivo(valor);
  return redactarObjeto(valor, estado);
}

export function redactar(valor: unknown, profundidad = 0): unknown {
  return redactarInterno(valor, { profundidad, vistos: new WeakSet<object>() });
}

function emitirLog({ nivel, mensaje, contexto, salida }: EntradaLog): void {
  const contextoRedactado = contexto ? (redactar(contexto) as Record<string, unknown>) : {};
  const registro = {
    ...contextoRedactado,
    nivel,
    mensaje: redactarTexto(mensaje),
    tiempo: new Date().toISOString(),
  };
  salida(JSON.stringify(registro));
}

export function crearLogger(
  nivelMinimo: NivelLog = "info",
  salida: (linea: string) => void = (linea) => process.stdout.write(`${linea}\n`),
): Logger {
  const registrar = (nivel: NivelLog, mensaje: string, contexto?: Record<string, unknown>) => {
    if (PESO_NIVEL[nivel] < PESO_NIVEL[nivelMinimo]) return;
    emitirLog({ nivel, mensaje, contexto, salida });
  };

  return {
    debug: (mensaje, contexto) => registrar("debug", mensaje, contexto),
    info: (mensaje, contexto) => registrar("info", mensaje, contexto),
    warn: (mensaje, contexto) => registrar("warn", mensaje, contexto),
    error: (mensaje, contexto) => registrar("error", mensaje, contexto),
  };
}
