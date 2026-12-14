import { globSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const ARCHIVOS_SRC = globSync("src/**/*.ts");

describe("calidad de codigo", () => {
  it("encuentra archivos fuente para auditar", () => {
    expect(ARCHIVOS_SRC.length).toBeGreaterThan(0);
  });

  it("no usa console.log en src/", () => {
    const infractores = ARCHIVOS_SRC.filter((ruta) =>
      readFileSync(ruta, "utf8").includes("console.log"),
    );
    expect(infractores).toEqual([]);
  });

  it("no usa any explicito en src/", () => {
    const patronAny = /:\s*any\b|\bas\s+any\b/;
    const infractores = ARCHIVOS_SRC.filter((ruta) => patronAny.test(readFileSync(ruta, "utf8")));
    expect(infractores).toEqual([]);
  });

  it("no contiene emojis en src/", () => {
    const patronEmoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
    const infractores = ARCHIVOS_SRC.filter((ruta) => patronEmoji.test(readFileSync(ruta, "utf8")));
    expect(infractores).toEqual([]);
  });
});
