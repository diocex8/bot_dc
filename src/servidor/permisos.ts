import { PermissionFlagsBits } from "discord.js";
import type { PerfilAcceso } from "./esquemaServidor";

export interface ReglaPermiso {
  readonly id: string;
  readonly tipo: "rol" | "miembro";
  readonly allow: readonly bigint[];
  readonly deny: readonly bigint[];
}

export interface ContextoRolesPermiso {
  readonly everyoneId: string;
  readonly botId: string;
  readonly rolesPorNombre: ReadonlyMap<string, string>;
}

const PERMISOS_LECTURA = [
  PermissionFlagsBits.ViewChannel,
  PermissionFlagsBits.ReadMessageHistory,
] as const;

const PERMISOS_ESCRITURA = [
  PermissionFlagsBits.ViewChannel,
  PermissionFlagsBits.SendMessages,
  PermissionFlagsBits.ReadMessageHistory,
] as const;

const PERMISOS_STAFF = [...PERMISOS_ESCRITURA, PermissionFlagsBits.ManageMessages] as const;

function agregarSiExiste(
  reglas: ReglaPermiso[],
  id: string | undefined,
  allow: readonly bigint[],
): void {
  if (id === undefined) return;
  reglas.push({ id, tipo: "rol", allow, deny: [] });
}

function construirPermisosPrivados(
  acceso: "nsfw" | "staff_privado",
  contexto: ContextoRolesPermiso,
): ReglaPermiso[] {
  const reglas: ReglaPermiso[] = [
    {
      id: contexto.everyoneId,
      tipo: "rol",
      allow: [],
      deny: [PermissionFlagsBits.ViewChannel],
    },
    { id: contexto.botId, tipo: "miembro", allow: [...PERMISOS_ESCRITURA], deny: [] },
  ];

  agregarSiExiste(reglas, contexto.rolesPorNombre.get("staff"), PERMISOS_STAFF);
  if (acceso === "nsfw") {
    agregarSiExiste(reglas, contexto.rolesPorNombre.get("verificado"), PERMISOS_ESCRITURA);
  }
  return reglas;
}

function construirPermisosRestringidos(
  contexto: ContextoRolesPermiso,
  conBot: boolean,
): ReglaPermiso[] {
  const reglas: ReglaPermiso[] = [
    {
      id: contexto.everyoneId,
      tipo: "rol",
      allow: [...PERMISOS_LECTURA],
      deny: [PermissionFlagsBits.SendMessages],
    },
  ];
  agregarSiExiste(reglas, contexto.rolesPorNombre.get("staff"), PERMISOS_STAFF);
  if (conBot) {
    reglas.push({ id: contexto.botId, tipo: "miembro", allow: [...PERMISOS_ESCRITURA], deny: [] });
  }
  return reglas;
}

export function construirReglasPermisos(
  acceso: PerfilAcceso,
  contexto: ContextoRolesPermiso,
): readonly ReglaPermiso[] {
  if (acceso === "nsfw" || acceso === "staff_privado") {
    return construirPermisosPrivados(acceso, contexto);
  }
  if (acceso === "solo_lectura") {
    return construirPermisosRestringidos(contexto, false);
  }
  if (acceso === "soporte_tickets") {
    return construirPermisosRestringidos(contexto, true);
  }
  return [{ id: contexto.everyoneId, tipo: "rol", allow: [...PERMISOS_ESCRITURA], deny: [] }];
}
