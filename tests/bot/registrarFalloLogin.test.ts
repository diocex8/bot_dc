import { afterEach, describe, expect, it, vi } from "vitest";
import { registrarFalloLogin } from "../../src/bot/registrarFalloLogin";
import type { Logger } from "../../src/logger";

function loggerFalso(): Logger {
  return { debug: vi.fn(), info: vi.fn(), warn: vi.fn(), error: vi.fn() };
}

afterEach(() => {
  process.exitCode = 0;
});

describe("registrarFalloLogin", () => {
  it("registra solo el mensaje del error y marca el proceso como fallido", () => {
    const logger = loggerFalso();
    registrarFalloLogin(logger, new Error("token invalido"));

    expect(logger.error).toHaveBeenCalledWith("No se pudo iniciar sesión en Discord", {
      error: "token invalido",
    });
    expect(process.exitCode).toBe(1);
  });

  it("no asume que el error sea una instancia de Error", () => {
    const logger = loggerFalso();
    registrarFalloLogin(logger, "fallo raro");
    expect(logger.error).toHaveBeenCalledWith("No se pudo iniciar sesión en Discord", {
      error: "desconocido",
    });
  });
});
