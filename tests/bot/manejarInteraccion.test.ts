import { type Interaction, MessageFlags } from "discord.js";
import { describe, expect, it, vi } from "vitest";
import { comandoPing } from "../../src/bot/comandos/ping";
import { manejarInteraccion } from "../../src/bot/manejarInteraccion";
import { crearLogger } from "../../src/logger";

function loggerSilencioso() {
  return crearLogger("error", () => {});
}

describe("manejarInteraccion", () => {
  it("ejecuta el comando correspondiente", async () => {
    const execute = vi.fn().mockResolvedValue(undefined);
    const comandos = new Map([["ping", { data: comandoPing.data, execute }]]);
    const interaccion = {
      isChatInputCommand: () => true,
      commandName: "ping",
    } as unknown as Interaction;

    await manejarInteraccion(interaccion, comandos, loggerSilencioso());

    expect(execute).toHaveBeenCalledWith(interaccion);
  });

  it("ignora interacciones que no son comandos", async () => {
    const execute = vi.fn();
    const comandos = new Map([["ping", { data: comandoPing.data, execute }]]);
    const interaccion = { isChatInputCommand: () => false } as unknown as Interaction;

    await manejarInteraccion(interaccion, comandos, loggerSilencioso());

    expect(execute).not.toHaveBeenCalled();
  });

  it("registra advertencia ante comando desconocido sin fallar", async () => {
    const lineas: string[] = [];
    const logger = crearLogger("warn", (linea) => lineas.push(linea));
    const comandos = new Map([[comandoPing.data.name, comandoPing]]);
    const interaccion = {
      isChatInputCommand: () => true,
      commandName: "desconocido",
    } as unknown as Interaction;

    await manejarInteraccion(interaccion, comandos, logger);

    expect(lineas).toHaveLength(1);
    expect(lineas[0]).toContain("Comando desconocido");
  });

  it("no propaga errores del comando y responde efimero si no hubo reply", async () => {
    const execute = vi.fn().mockRejectedValue(new Error("fallo simulado"));
    const reply = vi.fn().mockResolvedValue(undefined);
    const comandos = new Map([["ping", { data: comandoPing.data, execute }]]);
    const interaccion = {
      isChatInputCommand: () => true,
      commandName: "ping",
      replied: false,
      deferred: false,
      reply,
    } as unknown as Interaction;

    await expect(
      manejarInteraccion(interaccion, comandos, loggerSilencioso()),
    ).resolves.toBeUndefined();
    expect(reply).toHaveBeenCalledWith(
      expect.objectContaining({ content: expect.any(String), flags: MessageFlags.Ephemeral }),
    );
    expect(JSON.stringify(reply.mock.calls)).not.toContain("fallo simulado");
  });

  it("no intenta responder si la interaccion ya fue diferida o respondida", async () => {
    const execute = vi.fn().mockRejectedValue(new Error("fallo simulado"));
    const reply = vi.fn().mockResolvedValue(undefined);
    const comandos = new Map([["ping", { data: comandoPing.data, execute }]]);
    const interaccion = {
      isChatInputCommand: () => true,
      commandName: "ping",
      replied: false,
      deferred: true,
      reply,
    } as unknown as Interaction;

    await manejarInteraccion(interaccion, comandos, loggerSilencioso());

    expect(reply).not.toHaveBeenCalled();
  });

  it("no propaga si falla el reply de error", async () => {
    const execute = vi.fn().mockRejectedValue(new Error("fallo simulado"));
    const reply = vi.fn().mockRejectedValue(new Error("sin permiso"));
    const comandos = new Map([["ping", { data: comandoPing.data, execute }]]);
    const interaccion = {
      isChatInputCommand: () => true,
      commandName: "ping",
      replied: false,
      deferred: false,
      reply,
    } as unknown as Interaction;

    await expect(
      manejarInteraccion(interaccion, comandos, loggerSilencioso()),
    ).resolves.toBeUndefined();
  });
});
