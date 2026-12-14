import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export type TipoCanalSnapshot = "categoria" | "texto" | "voz";

export interface SnapshotRol {
  readonly id: string;
  readonly nombre: string;
  readonly color: string;
  readonly hoist: boolean;
  readonly mencionable: boolean;
}

export interface SnapshotCanal {
  readonly id: string;
  readonly nombre: string;
  readonly tipo: TipoCanalSnapshot;
  readonly categoriaId: string | null;
  readonly tema: string | null;
  readonly nsfw: boolean;
}

export interface SnapshotServidor {
  readonly guildId: string;
  readonly guildNombre: string;
  readonly capturadoEn: string;
  readonly roles: readonly SnapshotRol[];
  readonly canales: readonly SnapshotCanal[];
}

export interface DatosSnapshotEntrada {
  readonly guildId: string;
  readonly guildNombre: string;
  readonly roles: readonly SnapshotRol[];
  readonly canales: readonly SnapshotCanal[];
  readonly capturadoEn?: string;
}

export function construirSnapshot(datos: DatosSnapshotEntrada): SnapshotServidor {
  return {
    guildId: datos.guildId,
    guildNombre: datos.guildNombre,
    capturadoEn: datos.capturadoEn ?? new Date().toISOString(),
    roles: datos.roles,
    canales: datos.canales,
  };
}

export function guardarSnapshot(
  snapshot: SnapshotServidor,
  directorio = "datos/snapshots",
): string {
  mkdirSync(directorio, { recursive: true });
  const marcaTiempo = snapshot.capturadoEn.replace(/[:.]/g, "-");
  const rutaArchivo = join(directorio, `snapshot-${snapshot.guildId}-${marcaTiempo}.json`);
  writeFileSync(rutaArchivo, JSON.stringify(snapshot, null, 2), "utf8");
  return rutaArchivo;
}
