import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { crearLogger } from "../../src/logger";
import {
  ejecutarSincronizacion,
  type PuertoGuildEstructura,
} from "../../src/servidor/aplicarEstructura";
import type { EstructuraServidor } from "../../src/servidor/esquemaServidor";
import type { SnapshotServidor } from "../../src/servidor/snapshot";

const carpetasTemporales: string[] = [];

afterEach(() => {
  for (const carpeta of carpetasTemporales.splice(0)) {
    rmSync(carpeta, { recursive: true, force: true });
  }
});

const ESTRUCTURA_DEMO: EstructuraServidor = {
  roles: [{ nombre: "Staff", color: "#8b1e3f", hoist: true, mencionable: false }],
  categorias: [
    {
      nombre: "umbral",
      acceso: "solo_lectura",
      canales: [
        {
          nombre: "reglas",
          tipo: "texto",
          acceso: "solo_lectura",
          nsfw: false,
          conservarDesde: [],
        },
        {
          nombre: "chat-general",
          tipo: "texto",
          acceso: "comunidad",
          nsfw: false,
          conservarDesde: ["general"],
        },
      ],
    },
  ],
};

function crearSnapshotBase(): SnapshotServidor {
  return {
    guildId: "g-1",
    guildNombre: "Pruebas",
    capturadoEn: "2026-12-14T10:00:00.000Z",
    roles: [],
    canales: [
      { id: "c-gen", nombre: "general", tipo: "texto", categoriaId: null, tema: null, nsfw: false },
    ],
  };
}

function crearPuertoMock(tienePermisos = true): {
  puerto: PuertoGuildEstructura;
  llamadas: string[];
} {
  const llamadas: string[] = [];
  let contadorSnaps = 0;

  const puerto: PuertoGuildEstructura = {
    obtenerSnapshot: vi.fn(async () => {
      contadorSnaps += 1;
      return {
        ...crearSnapshotBase(),
        capturadoEn: `2026-12-14T10:00:0${contadorSnaps}.000Z`,
      };
    }),
    tienePermisosEstructura: vi.fn(() => tienePermisos),
    crearRol: vi.fn(async (rol) => {
      llamadas.push(`rol:${rol.nombre}`);
      return "rol-1";
    }),
    crearCategoria: vi.fn(async (cat) => {
      llamadas.push(`cat:${cat.nombre}`);
      return "cat-1";
    }),
    crearCanal: vi.fn(async (entrada) => {
      llamadas.push(`crear:${entrada.canal.nombre}`);
      return "ch-nuevo";
    }),
    actualizarCanal: vi.fn(async (entrada) => {
      llamadas.push(`actualizar:${entrada.idExistente}->${entrada.canal.nombre}`);
    }),
  };
  return { puerto, llamadas };
}

describe("ejecutarSincronizacion", () => {
  it("modo snapshot guarda respaldo previo sin mutar nada", async () => {
    const dir = mkdtempSync(join(tmpdir(), "bot-dc-m1-"));
    carpetasTemporales.push(dir);
    const { puerto, llamadas } = crearPuertoMock();

    const resultado = await ejecutarSincronizacion({
      modo: "snapshot",
      estructura: ESTRUCTURA_DEMO,
      puerto,
      logger: crearLogger("error", () => {}),
      directorioSnapshots: dir,
    });

    expect(resultado.rutaSnapshotPrevio).toContain("snapshot-g-1");
    expect(llamadas).toEqual([]);
    expect(readdirSync(dir)).toHaveLength(1);
  });

  it("modo dry-run calcula el plan y guarda snapshot sin mutar el servidor", async () => {
    const dir = mkdtempSync(join(tmpdir(), "bot-dc-m1-"));
    carpetasTemporales.push(dir);
    const { puerto, llamadas } = crearPuertoMock();

    const resultado = await ejecutarSincronizacion({
      modo: "dry-run",
      estructura: ESTRUCTURA_DEMO,
      puerto,
      logger: crearLogger("error", () => {}),
      directorioSnapshots: dir,
    });

    expect(resultado.plan?.rolesACrear).toHaveLength(1);
    expect(resultado.plan?.canalesAActualizar).toHaveLength(1);
    expect(llamadas).toEqual([]);
  });

  it("modo apply falla antes de mutar si faltan ManageChannels o ManageRoles", async () => {
    const dir = mkdtempSync(join(tmpdir(), "bot-dc-m1-"));
    carpetasTemporales.push(dir);
    const { puerto, llamadas } = crearPuertoMock(false);

    await expect(
      ejecutarSincronizacion({
        modo: "apply",
        estructura: ESTRUCTURA_DEMO,
        puerto,
        logger: crearLogger("error", () => {}),
        directorioSnapshots: dir,
      }),
    ).rejects.toThrow(/ManageChannels.*ManageRoles/);
    expect(llamadas).toEqual([]);
  });

  it("modo apply ejecuta en orden y guarda snapshot antes y despues", async () => {
    const dir = mkdtempSync(join(tmpdir(), "bot-dc-m1-"));
    carpetasTemporales.push(dir);
    const { puerto, llamadas } = crearPuertoMock(true);

    const resultado = await ejecutarSincronizacion({
      modo: "apply",
      estructura: ESTRUCTURA_DEMO,
      puerto,
      logger: crearLogger("error", () => {}),
      directorioSnapshots: dir,
    });

    expect(llamadas).toEqual([
      "rol:Staff",
      "cat:umbral",
      "actualizar:c-gen->chat-general",
      "crear:reglas",
    ]);
    expect(resultado.rutaSnapshotPosterior).toBeDefined();
    expect(readdirSync(dir)).toHaveLength(2);
  });
});
