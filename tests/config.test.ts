import { describe, expect, it } from "vitest";
import { cargarConfig, ErrorConfiguracion } from "../src/config";

const ENTORNO_VALIDO = { DISCORD_TOKEN: "token-de-prueba" };

describe("cargarConfig", () => {
  it("falla si falta DISCORD_TOKEN", () => {
    expect(() => cargarConfig({})).toThrow(ErrorConfiguracion);
  });

  it("acumula todos los problemas en una sola excepcion", () => {
    try {
      cargarConfig({ NODE_ENV: "produccion", LOG_LEVEL: "verbose" });
      expect.unreachable("Debio lanzar ErrorConfiguracion");
    } catch (error) {
      expect(error).toBeInstanceOf(ErrorConfiguracion);
      expect((error as ErrorConfiguracion).problemas).toHaveLength(3);
    }
  });

  it("devuelve valores por defecto con un token valido", () => {
    expect(cargarConfig(ENTORNO_VALIDO)).toEqual({
      discordToken: "token-de-prueba",
      discordGuildId: null,
      nodeEnv: "development",
      logLevel: "info",
    });
  });

  it("recorta espacios y convierte una guild vacia en null", () => {
    const config = cargarConfig({
      DISCORD_TOKEN: "  token  ",
      DISCORD_GUILD_ID: "   ",
      LOG_LEVEL: "debug",
    });
    expect(config.discordToken).toBe("token");
    expect(config.discordGuildId).toBeNull();
    expect(config.logLevel).toBe("debug");
  });

  it("rechaza LOG_LEVEL desconocido", () => {
    expect(() => cargarConfig({ ...ENTORNO_VALIDO, LOG_LEVEL: "verbose" })).toThrow(/LOG_LEVEL/);
  });
});
