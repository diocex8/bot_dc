import { pathToFileURL } from "node:url";
import { type Client, Events } from "discord.js";
import { config as cargarDotenv } from "dotenv";
import { type Config, cargarConfig } from "../config";
import { crearLogger, type Logger } from "../logger";
import { crearCliente } from "./client";
import { comandoPing } from "./comandos/ping";
import { registrarComandos } from "./registrarComandos";

export interface ClienteDespliegue {
  readonly application: Client["application"];
  once: (evento: Events.ClientReady, listener: () => void) => unknown;
  login: (token: string) => Promise<string>;
  destroy: () => Promise<void> | void;
}

function esperarClienteListo(cliente: ClienteDespliegue): Promise<void> {
  return new Promise((resolver) => {
    cliente.once(Events.ClientReady, () => resolver());
  });
}

export async function desplegarComandos(
  cliente: ClienteDespliegue,
  config: Config,
  logger: Logger,
): Promise<void> {
  const clienteListo = esperarClienteListo(cliente);
  try {
    await cliente.login(config.discordToken);
    await clienteListo;
    await registrarComandos(cliente, config.discordGuildId, [comandoPing]);
    logger.info("Comandos registrados", {
      ambito: config.discordGuildId ?? "global",
      total: 1,
    });
  } catch (error) {
    logger.error("No se pudieron registrar comandos", {
      error: error instanceof Error ? error.message : "desconocido",
    });
    process.exitCode = 1;
  } finally {
    await cliente.destroy();
  }
}

async function ejecutarCli(): Promise<void> {
  cargarDotenv();
  const config = cargarConfig();
  const logger = crearLogger(config.logLevel);
  const cliente = crearCliente();
  await desplegarComandos(cliente, config, logger);
}

const entrada = process.argv[1];
if (entrada !== undefined && pathToFileURL(entrada).href === import.meta.url) {
  void ejecutarCli();
}
