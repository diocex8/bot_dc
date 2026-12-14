import { afterEach, describe, expect, it, vi } from "vitest";
import { type ClienteDespliegue, desplegarComandos } from "../../src/bot/deployComandos";
import type { Config } from "../../src/config";
import type { Logger } from "../../src/logger";

const CONFIG_BASE: Config = {
  discordToken: "token-secreto",
  discordGuildId: "guild-1",
  nodeEnv: "test",
  logLevel: "info",
};

function loggerFalso(): Logger {
  return { debug: vi.fn(), info: vi.fn(), warn: vi.fn(), error: vi.fn() };
}

afterEach(() => {
  process.exitCode = 0;
});

describe("desplegarComandos", () => {
  it("inicia sesion, espera ClientReady, registra comandos y destruye el cliente", async () => {
    let onReady: (() => void) | undefined;
    const set = vi.fn().mockResolvedValue(undefined);
    const destroy = vi.fn().mockResolvedValue(undefined);
    const cliente: ClienteDespliegue = {
      application: { commands: { set } } as unknown as ClienteDespliegue["application"],
      once: (_evento, listener) => {
        onReady = listener;
      },
      login: vi.fn(async () => {
        onReady?.();
        return "ok";
      }),
      destroy,
    };
    const logger = loggerFalso();

    await desplegarComandos(cliente, CONFIG_BASE, logger);

    expect(cliente.login).toHaveBeenCalledWith("token-secreto");
    expect(set).toHaveBeenCalledWith([expect.objectContaining({ name: "ping" })], "guild-1");
    expect(logger.info).toHaveBeenCalledWith("Comandos registrados", {
      ambito: "guild-1",
      total: 1,
    });
    expect(destroy).toHaveBeenCalledOnce();
    expect(process.exitCode ?? 0).toBe(0);
  });

  it("registra error controlado y destruye el cliente si falla el login o el registro", async () => {
    const destroy = vi.fn().mockResolvedValue(undefined);
    const cliente: ClienteDespliegue = {
      application: null,
      once: vi.fn(),
      login: vi.fn().mockRejectedValue(new Error("login fallido token-secreto")),
      destroy,
    };
    const logger = loggerFalso();

    await desplegarComandos(cliente, CONFIG_BASE, logger);

    expect(logger.error).toHaveBeenCalledOnce();
    expect(destroy).toHaveBeenCalledOnce();
    expect(process.exitCode).toBe(1);
  });
});
