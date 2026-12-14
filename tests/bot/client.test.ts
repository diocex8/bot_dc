import { GatewayIntentBits } from "discord.js";
import { describe, expect, it } from "vitest";
import { crearCliente } from "../../src/bot/client";

describe("crearCliente", () => {
  it("pide solo el intent Guilds", () => {
    const cliente = crearCliente();
    expect(cliente.options.intents.has(GatewayIntentBits.Guilds)).toBe(true);
    expect(cliente.options.intents.has(GatewayIntentBits.MessageContent)).toBe(false);
    expect(cliente.options.intents.has(GatewayIntentBits.GuildMembers)).toBe(false);
  });
});
