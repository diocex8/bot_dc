import "dotenv/config";
import { Events } from "discord.js";
import { crearCliente } from "./bot/client";
import { comandoPing } from "./bot/comandos/ping";
import type { ComandoSlash } from "./bot/comandos/tipos";
import { manejarInteraccion } from "./bot/manejarInteraccion";
import { registrarFalloLogin } from "./bot/registrarFalloLogin";
import { cargarConfig } from "./config";
import { crearLogger } from "./logger";

function construirMapaComandos(lista: readonly ComandoSlash[]): ReadonlyMap<string, ComandoSlash> {
  return new Map(lista.map((comando) => [comando.data.name, comando]));
}

async function iniciarBot(): Promise<void> {
  const config = cargarConfig();
  const logger = crearLogger(config.logLevel);
  const cliente = crearCliente();
  const comandos = construirMapaComandos([comandoPing]);

  cliente.once(Events.ClientReady, (clienteListo) => {
    logger.info("Bot conectado", {
      usuario: clienteListo.user.tag,
      guilds: clienteListo.guilds.cache.size,
    });
  });

  cliente.on(Events.InteractionCreate, (interaccion) => {
    void manejarInteraccion(interaccion, comandos, logger);
  });

  try {
    await cliente.login(config.discordToken);
  } catch (error) {
    registrarFalloLogin(logger, error);
  }
}

void iniciarBot();
