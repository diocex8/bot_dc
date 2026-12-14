import { Client, GatewayIntentBits } from "discord.js";

export function crearCliente(): Client {
  return new Client({ intents: [GatewayIntentBits.Guilds] });
}
