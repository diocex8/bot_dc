import { PermissionFlagsBits } from "discord.js";
import { describe, expect, it } from "vitest";
import { construirReglasPermisos } from "../../src/servidor/permisos";

const CONTEXTO_ROLES = {
  everyoneId: "everyone-1",
  botId: "bot-1",
  rolesPorNombre: new Map([
    ["staff", "rol-staff"],
    ["verificado", "rol-verificado"],
  ]),
};

describe("construirReglasPermisos", () => {
  it("restringe nsfw a Verificado, Staff y botId negando @everyone", () => {
    const reglas = construirReglasPermisos("nsfw", CONTEXTO_ROLES);

    const everyone = reglas.find((r) => r.id === "everyone-1");
    const verificado = reglas.find((r) => r.id === "rol-verificado");
    const staff = reglas.find((r) => r.id === "rol-staff");
    const bot = reglas.find((r) => r.id === "bot-1");

    expect(everyone?.deny).toContain(PermissionFlagsBits.ViewChannel);
    expect(verificado?.allow).toContain(PermissionFlagsBits.ViewChannel);
    expect(staff?.allow).toContain(PermissionFlagsBits.ViewChannel);
    expect(bot).toEqual({
      id: "bot-1",
      tipo: "miembro",
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
      ],
      deny: [],
    });
  });

  it("oculta staff_privado a @everyone y concede acceso a Staff y botId", () => {
    const reglas = construirReglasPermisos("staff_privado", CONTEXTO_ROLES);

    expect(reglas.find((r) => r.id === "everyone-1")?.deny).toContain(
      PermissionFlagsBits.ViewChannel,
    );
    expect(reglas.find((r) => r.id === "rol-staff")?.allow).toContain(
      PermissionFlagsBits.ViewChannel,
    );
    expect(reglas.find((r) => r.id === "bot-1")?.tipo).toBe("miembro");
  });

  it("impide escribir a @everyone en solo_lectura y soporte_tickets", () => {
    const lectura = construirReglasPermisos("solo_lectura", CONTEXTO_ROLES);
    const soporte = construirReglasPermisos("soporte_tickets", CONTEXTO_ROLES);

    expect(lectura.find((r) => r.id === "everyone-1")?.deny).toContain(
      PermissionFlagsBits.SendMessages,
    );
    expect(soporte.find((r) => r.id === "everyone-1")?.deny).toContain(
      PermissionFlagsBits.SendMessages,
    );
    expect(soporte.find((r) => r.id === "everyone-1")?.allow).toContain(
      PermissionFlagsBits.ViewChannel,
    );
    expect(soporte).toEqual(lectura);
  });

  it("no asigna en overwrites permisos que el bot no tiene (como ManageMessages)", () => {
    const permitidos = new Set<bigint>([
      PermissionFlagsBits.ViewChannel,
      PermissionFlagsBits.SendMessages,
      PermissionFlagsBits.ReadMessageHistory,
    ]);
    const perfiles = [
      "solo_lectura",
      "comunidad",
      "rol_ic",
      "nsfw",
      "staff_privado",
      "soporte_tickets",
    ] as const;

    for (const perfil of perfiles) {
      for (const regla of construirReglasPermisos(perfil, CONTEXTO_ROLES)) {
        for (const bit of [...regla.allow, ...regla.deny]) {
          expect(permitidos.has(bit)).toBe(true);
        }
      }
    }
  });
});
