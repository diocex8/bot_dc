import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { cargarEstructuraServidor } from "../../src/servidor/esquemaServidor";
import {
  formatearResumenPlan,
  normalizarClaveSemantica,
  planificarCambios,
} from "../../src/servidor/planificador";
import type { SnapshotCanal, SnapshotServidor } from "../../src/servidor/snapshot";

function cargarConfigReal() {
  return cargarEstructuraServidor(resolve(process.cwd(), "config/servidor.yaml"));
}

describe("planificarCambios", () => {
  it("planifica todos los roles, categorias y canales en un servidor vacio", () => {
    const estructura = cargarConfigReal();
    const snapshotVacio: SnapshotServidor = {
      guildId: "g1",
      guildNombre: "Pruebas",
      capturadoEn: "2026-12-14T00:00:00.000Z",
      roles: [],
      canales: [],
    };

    const plan = planificarCambios(estructura, snapshotVacio);

    expect(plan.rolesACrear).toHaveLength(4);
    expect(plan.categoriasACrear).toHaveLength(9);
    expect(plan.canalesACrear).toHaveLength(22);
    expect(plan.canalesAActualizar).toEqual([]);
  });

  it("conserva y reubica los canales existentes sin borrar canales extra", () => {
    const estructura = cargarConfigReal();
    const canalesExistentes: SnapshotCanal[] = [
      { id: "1", nombre: "general", tipo: "texto", categoriaId: null, tema: null, nsfw: false },
      { id: "2", nombre: "memes", tipo: "texto", categoriaId: null, tema: null, nsfw: false },
      { id: "3", nombre: "comandos", tipo: "texto", categoriaId: null, tema: null, nsfw: false },
      { id: "4", nombre: "multimedia", tipo: "texto", categoriaId: null, tema: null, nsfw: false },
      { id: "5", nombre: "arte", tipo: "texto", categoriaId: null, tema: null, nsfw: false },
      { id: "6", nombre: "General", tipo: "voz", categoriaId: null, tema: null, nsfw: false },
      {
        id: "7",
        nombre: "plantilla-fichas",
        tipo: "texto",
        categoriaId: null,
        tema: null,
        nsfw: false,
      },
    ];
    const snapshot: SnapshotServidor = {
      guildId: "g1",
      guildNombre: "Real",
      capturadoEn: "2026-12-14T00:00:00.000Z",
      roles: [],
      canales: canalesExistentes,
    };

    const plan = planificarCambios(estructura, snapshot);

    expect(plan.canalesAActualizar.map((c) => c.idExistente).sort()).toEqual([
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
    ]);
    expect(plan.canalesACrear).toHaveLength(16);
    expect(JSON.stringify(plan)).not.toContain("plantilla-fichas");
  });

  it("es idempotente: una segunda pasada sobre el servidor sincronizado produce cero cambios", () => {
    const estructura = cargarConfigReal();
    const roles = estructura.roles.map((rol, i) => ({
      id: `r-${i}`,
      nombre: rol.nombre,
      color: rol.color,
      hoist: rol.hoist,
      mencionable: rol.mencionable,
    }));

    const canales: SnapshotCanal[] = [];
    estructura.categorias.forEach((cat, idxCat) => {
      const idCat = `cat-${idxCat}`;
      canales.push({
        id: idCat,
        nombre: cat.nombre,
        tipo: "categoria",
        categoriaId: null,
        tema: null,
        nsfw: false,
      });
      cat.canales.forEach((ch, idxCh) => {
        canales.push({
          id: `ch-${idxCat}-${idxCh}`,
          nombre: ch.nombre,
          tipo: ch.tipo,
          categoriaId: idCat,
          tema: ch.tema ?? null,
          nsfw: ch.nsfw,
        });
      });
    });

    const plan = planificarCambios(estructura, {
      guildId: "g1",
      guildNombre: "Sincronizado",
      capturadoEn: "2026-12-14T00:00:00.000Z",
      roles,
      canales,
    });

    expect(plan.rolesACrear).toEqual([]);
    expect(plan.rolesAActualizar).toEqual([]);
    expect(plan.categoriasACrear).toEqual([]);
    expect(plan.categoriasAActualizar).toEqual([]);
    expect(plan.canalesACrear).toEqual([]);
    expect(plan.canalesAActualizar).toEqual([]);
    expect(plan.totalCambios).toBe(0);
    expect(formatearResumenPlan(plan)).toContain("Cambios totales: 0");
  });

  it("normaliza tipografias Unicode con NFKD para resolver claves semanticas", () => {
    expect(normalizarClaveSemantica("𝐒𝐭𝐚𝐟𝐟")).toBe("staff");
    expect(normalizarClaveSemantica("𝐕𝐞𝐫𝐢𝐟𝐢𝐜𝐚𝐝𝐨")).toBe("verificado");
    expect(normalizarClaveSemantica("𝔪𝔢𝔯𝔠𝔞𝔡𝔬")).toBe("mercado");
  });

  it("renombra en sitio roles, categorias y canales previos hacia la nueva tipografia sin duplicar", () => {
    const estructura = cargarConfigReal();
    const rolesPrevios = ["Staff", "Verificado", "Miembro", "Bots"].map((nombre, i) => ({
      id: `r-${i}`,
      nombre,
      color: "#000000",
      hoist: false,
      mencionable: false,
    }));
    const nombresCatPrevios = [
      "· 🕯️ umbral ·",
      "· 🗝️ registro ·",
      "· 🌑 plaza ·",
      "· 🪙 mercado ·",
      "· 🗡️ plano · ceniza ·",
      "· 🛰️ plano · nexo ·",
      "· 🩸 abismo ·",
      "· 🔒 consejo ·",
      "· 🎫 tickets ·",
    ];
    const categoriasPrevias: SnapshotCanal[] = nombresCatPrevios.map((nombre, i) => ({
      id: `cat-${i}`,
      nombre,
      tipo: "categoria",
      categoriaId: null,
      tema: null,
      nsfw: false,
    }));
    const canalesPrevios: SnapshotCanal[] = [
      {
        id: "c1",
        nombre: "│·📜·bienvenida",
        tipo: "texto",
        categoriaId: "cat-0",
        tema: null,
        nsfw: false,
      },
      {
        id: "c2",
        nombre: "│·⚖️·reglas",
        tipo: "texto",
        categoriaId: "cat-0",
        tema: null,
        nsfw: false,
      },
      {
        id: "c3",
        nombre: "│·📣·anuncios",
        tipo: "texto",
        categoriaId: "cat-0",
        tema: null,
        nsfw: false,
      },
      {
        id: "c4",
        nombre: "│·💬·general",
        tipo: "texto",
        categoriaId: "cat-2",
        tema: null,
        nsfw: false,
      },
      {
        id: "c5",
        nombre: "│·🔊·general",
        tipo: "voz",
        categoriaId: "cat-2",
        tema: null,
        nsfw: false,
      },
    ];

    const plan = planificarCambios(estructura, {
      guildId: "g1",
      guildNombre: "Pruebas",
      capturadoEn: "2026-12-14T20:00:00.000Z",
      roles: rolesPrevios,
      canales: [...categoriasPrevias, ...canalesPrevios],
    });

    expect(plan.rolesACrear).toEqual([]);
    expect(plan.rolesAActualizar).toHaveLength(4);
    expect(plan.categoriasACrear).toEqual([]);
    expect(plan.categoriasAActualizar).toHaveLength(9);
    expect(plan.canalesAActualizar).toHaveLength(5);
    expect(plan.canalesACrear).toHaveLength(17);
  });

  it("migra la categoria mercado de moneda a diamante sin duplicarla", () => {
    const estructura = cargarConfigReal();
    const plan = planificarCambios(estructura, {
      guildId: "g1",
      guildNombre: "Pruebas",
      capturadoEn: "2026-12-15T00:15:00.000Z",
      roles: [],
      canales: [
        {
          id: "cat-mercado",
          nombre: "· 🪙 𝔪𝔢𝔯𝔠𝔞𝔡𝔬 ·",
          tipo: "categoria",
          categoriaId: null,
          tema: null,
          nsfw: false,
        },
      ],
    });

    expect(plan.categoriasAActualizar).toEqual([
      expect.objectContaining({
        idExistente: "cat-mercado",
        nombreAnterior: "· 🪙 𝔪𝔢𝔯𝔠𝔞𝔡𝔬 ·",
        categoria: expect.objectContaining({ nombre: "· 💎 𝔪𝔢𝔯𝔠𝔞𝔡𝔬 ·" }),
      }),
    ]);
    expect(plan.categoriasACrear).toHaveLength(8);
  });
});
