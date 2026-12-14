import type { ChatInputCommandInteraction, SlashCommandBuilder } from "discord.js";

export interface ComandoSlash {
  data: SlashCommandBuilder;
  execute: (interaccion: ChatInputCommandInteraction) => Promise<void>;
}
