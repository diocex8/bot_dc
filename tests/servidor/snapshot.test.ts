import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { construirSnapshot, guardarSnapshot } from "../../src/servidor/snapshot";

const carpetasTemporales: string[] = [];

afterEach(() => {
  for (const carpeta of carpetasTemporales.splice(0)) {
    rmSync(carpeta, { recursive: true, force: true });
  }
});

describe("snapshot", () => {
  it("construye y guarda un archivo JSON sin PII en el directorio indicado", () => {
    const carpeta = mkdtempSync(join(tmpdir(), "bot-dc-snap-"));
    carpetasTemporales.push(carpeta);

    const snapshot = construirSnapshot({
      guildId: "1234567890",
      guildNombre: "Servidor Pruebas",
      roles: [{ id: "r1", nombre: "Staff", color: "#8b1e3f", hoist: true, mencionable: false }],
      canales: [
        {
          id: "c1",
          nombre: "general",
          tipo: "texto",
          categoriaId: null,
          tema: null,
          nsfw: false,
        },
      ],
    });

    const ruta = guardarSnapshot(snapshot, join(carpeta, "snapshots"));
    expect(basename(ruta)).toMatch(/^snapshot-1234567890-.*\.json$/);

    const leido = JSON.parse(readFileSync(ruta, "utf8")) as Record<string, unknown>;
    expect(leido.guildId).toBe("1234567890");
    expect(leido.roles).toHaveLength(1);
    expect(leido.canales).toHaveLength(1);
  });
});
