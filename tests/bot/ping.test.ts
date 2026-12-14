import { type ChatInputCommandInteraction, MessageFlags } from "discord.js";
import { describe, expect, it, vi } from "vitest";
import { ejecutarPing, formatearPing } from "../../src/bot/comandos/ping";

describe("formatearPing", () => {
  it("incluye la latencia redondeada", () => {
    expect(formatearPing(149.6)).toBe("Pong. Latencia: 150 ms");
  });

  it("nunca muestra latencia negativa", () => {
    expect(formatearPing(-5)).toBe("Pong. Latencia: 0 ms");
  });
});

describe("ejecutarPing", () => {
  it("responde de forma efimera con la latencia", async () => {
    const reply = vi.fn().mockResolvedValue(undefined);
    const interaccion = {
      createdTimestamp: Date.now() - 120,
      reply,
    } as unknown as ChatInputCommandInteraction;

    await ejecutarPing(interaccion);

    expect(reply).toHaveBeenCalledOnce();
    const argumentos = reply.mock.calls[0]?.[0] as { content: string; flags: number };
    expect(argumentos.content).toMatch(/^Pong\. Latencia: \d+ ms$/);
    expect(argumentos.flags).toBe(MessageFlags.Ephemeral);
  });
});
