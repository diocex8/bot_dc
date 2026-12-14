import { type ChatInputCommandInteraction, MessageFlags, SlashCommandBuilder } from "discord.js";
import type { ComandoSlash } from "./tipos";

export const definicionPing = new SlashCommandBuilder()
  .setName("ping")
  .setDescription("Mide la latencia del bot");

export function formatearPing(latenciaMs: number): string {
  const redondeado = Math.max(0, Math.round(latenciaMs));
  return `Pong. Latencia: ${redondeado} ms`;
}

export async function ejecutarPing(interaccion: ChatInputCommandInteraction): Promise<void> {
  const latencia = Date.now() - interaccion.createdTimestamp;
  await interaccion.reply({
    content: formatearPing(latencia),
    flags: MessageFlags.Ephemeral,
  });
}

export const comandoPing: ComandoSlash = {
  data: definicionPing,
  execute: ejecutarPing,
};
