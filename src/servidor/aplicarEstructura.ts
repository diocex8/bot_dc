import type { Logger } from "../logger";
import type {
  DefinicionCanal,
  DefinicionCategoria,
  DefinicionRol,
  EstructuraServidor,
} from "./esquemaServidor";
import {
  formatearResumenPlan,
  normalizarNombre,
  type PlanCambios,
  planificarCambios,
} from "./planificador";
import { guardarSnapshot, type SnapshotServidor } from "./snapshot";

export type ModoSincronizacion = "snapshot" | "dry-run" | "apply";

export interface EntradaCrearCanal {
  readonly categoriaId: string;
  readonly canal: DefinicionCanal;
}

export interface EntradaActualizarCanal {
  readonly idExistente: string;
  readonly categoriaId: string;
  readonly canal: DefinicionCanal;
}

export interface EntradaActualizarRol {
  readonly idExistente: string;
  readonly rol: DefinicionRol;
}

export interface EntradaActualizarCategoria {
  readonly idExistente: string;
  readonly categoria: DefinicionCategoria;
}

export interface PuertoGuildEstructura {
  obtenerSnapshot: () => Promise<SnapshotServidor>;
  tienePermisosEstructura: () => boolean;
  crearRol: (rol: DefinicionRol) => Promise<string>;
  actualizarRol: (entrada: EntradaActualizarRol) => Promise<void>;
  crearCategoria: (categoria: DefinicionCategoria) => Promise<string>;
  actualizarCategoria: (entrada: EntradaActualizarCategoria) => Promise<void>;
  crearCanal: (entrada: EntradaCrearCanal) => Promise<string>;
  actualizarCanal: (entrada: EntradaActualizarCanal) => Promise<void>;
}

export interface OpcionesSincronizacion {
  readonly modo: ModoSincronizacion;
  readonly estructura: EstructuraServidor;
  readonly puerto: PuertoGuildEstructura;
  readonly logger: Logger;
  readonly directorioSnapshots?: string;
}

export interface ResultadoSincronizacion {
  readonly rutaSnapshotPrevio: string;
  readonly rutaSnapshotPosterior?: string;
  readonly plan?: PlanCambios;
}

function mapearCategoriasExistentes(snapshot: SnapshotServidor): Map<string, string> {
  return new Map(
    snapshot.canales
      .filter((canal) => canal.tipo === "categoria")
      .map((cat) => [normalizarNombre(cat.nombre, "categoria"), cat.id]),
  );
}

function resolverCategoriaId(
  categoriasPorNombre: ReadonlyMap<string, string>,
  nombre: string,
): string {
  const id = categoriasPorNombre.get(normalizarNombre(nombre, "categoria"));
  if (id === undefined) {
    throw new Error(`No se encontro la categoria destino: ${nombre}`);
  }
  return id;
}

async function aplicarCanales(
  plan: PlanCambios,
  puerto: PuertoGuildEstructura,
  categoriasPorNombre: ReadonlyMap<string, string>,
): Promise<void> {
  for (const actualizacion of plan.canalesAActualizar) {
    const categoriaId = resolverCategoriaId(categoriasPorNombre, actualizacion.categoriaNombre);
    await puerto.actualizarCanal({
      idExistente: actualizacion.idExistente,
      categoriaId,
      canal: actualizacion.canal,
    });
  }
  for (const nuevo of plan.canalesACrear) {
    const categoriaId = resolverCategoriaId(categoriasPorNombre, nuevo.categoriaNombre);
    await puerto.crearCanal({ categoriaId, canal: nuevo.canal });
  }
}

async function aplicarRoles(plan: PlanCambios, puerto: PuertoGuildEstructura): Promise<void> {
  for (const rol of plan.rolesACrear) {
    await puerto.crearRol(rol);
  }
  for (const actualizacion of plan.rolesAActualizar) {
    await puerto.actualizarRol({
      idExistente: actualizacion.idExistente,
      rol: actualizacion.rol,
    });
  }
}

async function aplicarCategorias(
  plan: PlanCambios,
  puerto: PuertoGuildEstructura,
  categoriasPorNombre: Map<string, string>,
): Promise<void> {
  for (const categoria of plan.categoriasACrear) {
    const idCategoria = await puerto.crearCategoria(categoria);
    categoriasPorNombre.set(normalizarNombre(categoria.nombre, "categoria"), idCategoria);
  }
  for (const actualizacion of plan.categoriasAActualizar) {
    await puerto.actualizarCategoria({
      idExistente: actualizacion.idExistente,
      categoria: actualizacion.categoria,
    });
    categoriasPorNombre.set(
      normalizarNombre(actualizacion.categoria.nombre, "categoria"),
      actualizacion.idExistente,
    );
  }
}

async function aplicarPlan(
  plan: PlanCambios,
  puerto: PuertoGuildEstructura,
  categoriasPorNombre: Map<string, string>,
): Promise<void> {
  await aplicarRoles(plan, puerto);
  await aplicarCategorias(plan, puerto, categoriasPorNombre);
  await aplicarCanales(plan, puerto, categoriasPorNombre);
}

async function aplicarYRespaldar(
  opciones: OpcionesSincronizacion,
  snapshotPrevio: SnapshotServidor,
  plan: PlanCambios,
): Promise<ResultadoSincronizacion> {
  if (!opciones.puerto.tienePermisosEstructura()) {
    throw new Error("Faltan permisos temporales ManageChannels y ManageRoles para aplicar M1.");
  }
  const directorio = opciones.directorioSnapshots ?? "datos/snapshots";
  const categorias = mapearCategoriasExistentes(snapshotPrevio);
  await aplicarPlan(plan, opciones.puerto, categorias);
  const snapshotPosterior = await opciones.puerto.obtenerSnapshot();
  const rutaSnapshotPosterior = guardarSnapshot(snapshotPosterior, directorio);
  opciones.logger.info("Estructura aplicada", { ruta: rutaSnapshotPosterior });
  return { rutaSnapshotPrevio: "", rutaSnapshotPosterior, plan };
}

export async function ejecutarSincronizacion(
  opciones: OpcionesSincronizacion,
): Promise<ResultadoSincronizacion> {
  const directorio = opciones.directorioSnapshots ?? "datos/snapshots";
  const snapshotPrevio = await opciones.puerto.obtenerSnapshot();
  const rutaSnapshotPrevio = guardarSnapshot(snapshotPrevio, directorio);
  opciones.logger.info("Snapshot previo guardado", { ruta: rutaSnapshotPrevio });

  if (opciones.modo === "snapshot") return { rutaSnapshotPrevio };

  const plan = planificarCambios(opciones.estructura, snapshotPrevio);
  opciones.logger.info("Plan de estructura calculado", { resumen: formatearResumenPlan(plan) });

  if (opciones.modo === "dry-run") return { rutaSnapshotPrevio, plan };

  const aplicado = await aplicarYRespaldar(opciones, snapshotPrevio, plan);
  return { ...aplicado, rutaSnapshotPrevio };
}
