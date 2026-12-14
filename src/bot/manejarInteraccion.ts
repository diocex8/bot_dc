import { type ChatInputCommandInteraction, type Interaction, MessageFlags } from "discord.js";
import type { Logger } from "../logger";
import type { ComandoSlash } from "./comandos/tipos";

async function notificarFalloComando(interaccion: ChatInputCommandInteraction): Promise<void> {
  if (interaccion.replied || interaccion.deferred) return;
  try {
    await interaccion.reply({
      content: "No se pudo completar el comando. Inténtalo de nuevo.",
      flags: MessageFlags.Ephemeral,
    });
  } catch {
    // Evita tumbar el proceso si la interaccion ya expiro o faltan permisos.
  }
}

export async function manejarInteraccion(
  interaccion: Interaction,
  comandos: ReadonlyMap<string, ComandoSlash>,
  logger: Logger,
): Promise<void> {
  if (!interaccion.isChatInputCommand()) return;

  const comando = comandos.get(interaccion.commandName);
  if (comando === undefined) {
    logger.warn("Comando desconocido", { comando: interaccion.commandName });
    return;
  }

  try {
    await comando.execute(interaccion);
  } catch (error) {
    const mensaje = error instanceof Error ? error.message : "desconocido";
    logger.error("Fallo al ejecutar comando", { comando: interaccion.commandName, error: mensaje });
    await notificarFalloComando(interaccion);
  }
}
