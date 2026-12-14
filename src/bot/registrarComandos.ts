import type { Client } from "discord.js";
import type { ComandoSlash } from "./comandos/tipos";

export async function registrarComandos(
  cliente: Pick<Client, "application">,
  guildId: string | null,
  comandos: readonly ComandoSlash[],
): Promise<void> {
  if (cliente.application === null) {
    throw new Error("La aplicación de Discord no está disponible.");
  }

  const payload = comandos.map((comando) => comando.data.toJSON());
  if (guildId !== null) {
    await cliente.application.commands.set(payload, guildId);
    return;
  }

  await cliente.application.commands.set(payload);
}
