import type { Client } from "discord.js";
import { describe, expect, it, vi } from "vitest";
import { comandoPing } from "../../src/bot/comandos/ping";
import { registrarComandos } from "../../src/bot/registrarComandos";

function clienteFalso(set: ReturnType<typeof vi.fn>): Pick<Client, "application"> {
  return { application: { commands: { set } } } as unknown as Pick<Client, "application">;
}

describe("registrarComandos", () => {
  it("registra globalmente si no hay guild", async () => {
    const set = vi.fn().mockResolvedValue(undefined);
    await registrarComandos(clienteFalso(set), null, [comandoPing]);
    expect(set).toHaveBeenCalledWith([expect.objectContaining({ name: "ping" })]);
  });

  it("registra en la guild cuando se indica", async () => {
    const set = vi.fn().mockResolvedValue(undefined);
    await registrarComandos(clienteFalso(set), "guild-1", [comandoPing]);
    expect(set).toHaveBeenCalledWith([expect.objectContaining({ name: "ping" })], "guild-1");
  });

  it("falla con un error claro si la aplicacion no esta disponible", async () => {
    await expect(
      registrarComandos({ application: null }, "guild-1", [comandoPing]),
    ).rejects.toThrow(/aplicación/i);
  });
});
