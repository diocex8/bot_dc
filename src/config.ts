const ENTORNOS = ["development", "test", "production"] as const;
const NIVELES = ["debug", "info", "warn", "error"] as const;

export type Entorno = (typeof ENTORNOS)[number];
export type NivelLog = (typeof NIVELES)[number];

export interface Config {
  readonly discordToken: string;
  readonly discordGuildId: string | null;
  readonly nodeEnv: Entorno;
  readonly logLevel: NivelLog;
}

export class ErrorConfiguracion extends Error {
  readonly problemas: readonly string[];

  constructor(problemas: readonly string[]) {
    super(`Configuración inválida:\n- ${problemas.join("\n- ")}`);
    this.name = "ErrorConfiguracion";
    this.problemas = problemas;
  }
}

function leerTextoOpcional(valor: string | undefined): string | null {
  const limpio = valor?.trim() ?? "";
  return limpio.length > 0 ? limpio : null;
}

function validarOpcion<T extends string>(
  valor: string | undefined,
  permitidos: readonly T[],
  porDefecto: T,
): T | null {
  const limpio = leerTextoOpcional(valor);
  if (limpio === null) return porDefecto;
  return permitidos.includes(limpio as T) ? (limpio as T) : null;
}

export function cargarConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const problemas: string[] = [];
  const discordToken = leerTextoOpcional(env.DISCORD_TOKEN);
  const discordGuildId = leerTextoOpcional(env.DISCORD_GUILD_ID);
  const nodeEnv = validarOpcion(env.NODE_ENV, ENTORNOS, "development");
  const logLevel = validarOpcion(env.LOG_LEVEL, NIVELES, "info");

  if (discordToken === null) problemas.push("Falta DISCORD_TOKEN.");
  if (nodeEnv === null) {
    problemas.push("NODE_ENV debe ser development, test o production.");
  }
  if (logLevel === null) {
    problemas.push("LOG_LEVEL debe ser debug, info, warn o error.");
  }

  if (problemas.length > 0 || discordToken === null || nodeEnv === null || logLevel === null) {
    throw new ErrorConfiguracion(problemas);
  }

  return { discordToken, discordGuildId, nodeEnv, logLevel };
}
