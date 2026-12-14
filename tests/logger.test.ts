import { describe, expect, it } from "vitest";
import { crearLogger, redactar } from "../src/logger";

describe("redactar", () => {
  it("redacta claves sensibles exactas, compuestas y respeta metricas", () => {
    expect(
      redactar({
        token: "secreto",
        tokens_entrada: 12,
        tokens_salida: 34,
        token_count: 46,
        llm_api_key: "k",
        discordToken: "d",
        cookieSesion: "c",
      }),
    ).toEqual({
      token: "[REDACTADO]",
      tokens_entrada: 12,
      tokens_salida: 34,
      token_count: 46,
      llm_api_key: "[REDACTADO]",
      discordToken: "[REDACTADO]",
      cookieSesion: "[REDACTADO]",
    });
  });

  it("redacta en objetos anidados y arreglos", () => {
    expect(
      redactar({ peticion: { headers: { authorization: "Bearer x" } }, lista: [{ apiKey: "k" }] }),
    ).toEqual({
      peticion: { headers: { authorization: "[REDACTADO]" } },
      lista: [{ apiKey: "[REDACTADO]" }],
    });
  });

  it("redacta secretos dentro de strings", () => {
    const tokenSintetico = [
      "MTIzNDU2Nzg5MDEyMzQ1Njc4",
      "GaRsXy",
      "abcdefghijklmnopqrstuvwxyz0123456",
    ].join(".");
    const texto = redactar({
      mensaje: `token ${tokenSintetico}`,
      url: "https://discord.com/api/webhooks/123456789/abcdef",
      auth: "Bearer abcdef123456",
      query: "https://api.test/v1?key=abc123&otra=1",
    }) as Record<string, string>;

    expect(texto.mensaje).not.toContain("GaRsXy");
    expect(texto.mensaje).toContain("[REDACTADO]");
    expect(texto.url).toBe("[REDACTADO]");
    expect(texto.auth).toBe("[REDACTADO]");
    expect(texto.query).toBe("https://api.test/v1?key=[REDACTADO]&otra=1");
  });

  it("serializa Error, convierte BigInt y corta ciclos", () => {
    const ciclico: Record<string, unknown> = { nombre: "raiz" };
    ciclico.yo = ciclico;

    const resultado = redactar({
      fallo: new Error("Bearer secreto_en_error"),
      grande: 10n,
      ciclico,
    }) as Record<string, unknown>;

    expect(resultado.fallo).toEqual({ name: "Error", message: "[REDACTADO]" });
    expect(resultado.grande).toBe("10");
    expect(JSON.stringify(resultado)).toContain("[CICLO]");
  });

  it("corta profundidad mayor a 5 y omite funciones o simbolos", () => {
    const profundo = { a: { b: { c: { d: { e: { f: "lejos" } } } } } };
    const resultado = redactar({
      profundo,
      fn: () => "x",
      sim: Symbol("s"),
    }) as Record<string, unknown>;

    expect(JSON.stringify(resultado.profundo)).toContain("[PROFUNDIDAD_MAXIMA]");
    expect("fn" in resultado).toBe(false);
    expect("sim" in resultado).toBe(false);
  });
});

describe("crearLogger", () => {
  it("filtra por nivel minimo, emite JSON y protege campos fijos", () => {
    const lineas: string[] = [];
    const logger = crearLogger("info", (linea) => lineas.push(linea));

    logger.debug("oculto");
    logger.info("visible", { token: "secreto", tokens_entrada: 12, nivel: "debug" });

    expect(lineas).toHaveLength(1);
    const registro = JSON.parse(lineas[0] as string) as Record<string, unknown>;
    expect(registro.nivel).toBe("info");
    expect(registro.mensaje).toBe("visible");
    expect(registro.token).toBe("[REDACTADO]");
    expect(registro.tokens_entrada).toBe(12);
    expect(typeof registro.tiempo).toBe("string");
    expect(lineas[0]).not.toContain("secreto");
  });
});
