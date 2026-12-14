import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { ErrorConfiguracion } from "../../src/config";
import {
  cargarEstructuraServidor,
  parsearEstructuraServidor,
} from "../../src/servidor/esquemaServidor";

const YAML_MINIMO_VALIDO = `
roles:
  - nombre: Staff
    color: "#8b1e3f"
    hoist: true
categorias:
  - nombre: "umbral"
    acceso: solo_lectura
    canales:
      - nombre: "reglas"
        tipo: texto
        acceso: solo_lectura
`;

describe("esquemaServidor", () => {
  it("carga y valida el archivo real config/servidor.yaml", () => {
    const ruta = resolve(process.cwd(), "config/servidor.yaml");
    const estructura = cargarEstructuraServidor(ruta);

    expect(estructura.roles.map((rol) => rol.nombre)).toEqual([
      "Staff",
      "Verificado",
      "Miembro",
      "Bots",
    ]);
    expect(estructura.categorias).toHaveLength(9);
  });

  it("aplica valores por defecto en roles y canales", () => {
    const estructura = parsearEstructuraServidor(YAML_MINIMO_VALIDO, "prueba.yaml");
    expect(estructura.roles[0]?.mencionable).toBe(false);
    expect(estructura.categorias[0]?.canales[0]?.nsfw).toBe(false);
    expect(estructura.categorias[0]?.canales[0]?.conservarDesde).toEqual([]);
  });

  it("rechaza campos desconocidos por modo estricto", () => {
    const yamlConCampoExtra = `${YAML_MINIMO_VALIDO}campo_inventado: true\n`;
    expect(() => parsearEstructuraServidor(yamlConCampoExtra, "prueba.yaml")).toThrow(
      ErrorConfiguracion,
    );
  });

  it("rechaza roles o categorias duplicadas", () => {
    const yamlDuplicado = `
roles:
  - nombre: Staff
    color: "#8b1e3f"
  - nombre: staff
    color: "#000000"
categorias: []
`;
    expect(() => parsearEstructuraServidor(yamlDuplicado, "prueba.yaml")).toThrow(
      ErrorConfiguracion,
    );
  });

  it("rechaza canal de voz marcado como nsfw o canal acceso nsfw sin flag nsfw", () => {
    const yamlVozNsfw = `
roles: []
categorias:
  - nombre: "abismo"
    acceso: nsfw
    canales:
      - nombre: "voz-adulta"
        tipo: voz
        acceso: nsfw
        nsfw: true
`;
    expect(() => parsearEstructuraServidor(yamlVozNsfw, "prueba.yaml")).toThrow(ErrorConfiguracion);

    const yamlFaltaFlag = `
roles: []
categorias:
  - nombre: "abismo"
    acceso: nsfw
    canales:
      - nombre: "rol-adulto"
        tipo: texto
        acceso: nsfw
        nsfw: false
`;
    expect(() => parsearEstructuraServidor(yamlFaltaFlag, "prueba.yaml")).toThrow(
      ErrorConfiguracion,
    );
  });

  it("lanza ErrorConfiguracion cuando el YAML esta mal formado", () => {
    expect(() => parsearEstructuraServidor("roles: [sin cerrar", "roto.yaml")).toThrow(
      ErrorConfiguracion,
    );
  });
});
