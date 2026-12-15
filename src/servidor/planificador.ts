import type {
  DefinicionCanal,
  DefinicionCategoria,
  DefinicionRol,
  EstructuraServidor,
  PerfilAcceso,
} from "./esquemaServidor";
import type { SnapshotCanal, SnapshotRol, SnapshotServidor, TipoCanalSnapshot } from "./snapshot";

export interface RolPlanificadoActualizar {
  readonly idExistente: string;
  readonly nombreAnterior: string;
  readonly rol: DefinicionRol;
}

export interface CategoriaPlanificadaActualizar {
  readonly idExistente: string;
  readonly nombreAnterior: string;
  readonly categoria: DefinicionCategoria;
}

export interface CanalPlanificadoCrear {
  readonly categoriaNombre: string;
  readonly canal: DefinicionCanal;
}

export interface CanalPlanificadoActualizar {
  readonly idExistente: string;
  readonly nombreAnterior: string;
  readonly categoriaNombre: string;
  readonly canal: DefinicionCanal;
}

export interface PlanCambios {
  readonly rolesACrear: readonly DefinicionRol[];
  readonly rolesAActualizar: readonly RolPlanificadoActualizar[];
  readonly categoriasACrear: readonly DefinicionCategoria[];
  readonly categoriasAActualizar: readonly CategoriaPlanificadaActualizar[];
  readonly canalesACrear: readonly CanalPlanificadoCrear[];
  readonly canalesAActualizar: readonly CanalPlanificadoActualizar[];
  readonly canalesSinCambios: readonly string[];
  readonly totalCambios: number;
}

interface SalidaPlanCanales {
  crear: CanalPlanificadoCrear[];
  actualizar: CanalPlanificadoActualizar[];
  sinCambios: string[];
}

export function normalizarClaveSemantica(texto: string): string {
  return texto.normalize("NFKD").trim().toLowerCase();
}

export function normalizarNombre(nombre: string, tipo: TipoCanalSnapshot): string {
  const base = nombre.trim().toLowerCase();
  return tipo === "texto" ? base.replace(/\s+/g, "-") : base;
}

function extraerCoincidencia<T>(lista: T[], predicado: (item: T) => boolean): T | null {
  const indice = lista.findIndex(predicado);
  if (indice === -1) return null;
  const [encontrado] = lista.splice(indice, 1);
  return encontrado ?? null;
}

function buscarRolExistente(rol: DefinicionRol, disponibles: SnapshotRol[]): SnapshotRol | null {
  const candidatos = [rol.nombre, ...rol.conservarDesde].map((v) => v.trim().toLowerCase());
  for (const candidato of candidatos) {
    const hallado = extraerCoincidencia(
      disponibles,
      (item) => item.nombre.trim().toLowerCase() === candidato,
    );
    if (hallado !== null) return hallado;
  }
  return null;
}

function necesitaActualizarRol(actual: SnapshotRol, deseado: DefinicionRol): boolean {
  return (
    actual.nombre !== deseado.nombre ||
    actual.color.toLowerCase() !== deseado.color.toLowerCase() ||
    actual.hoist !== deseado.hoist ||
    actual.mencionable !== deseado.mencionable
  );
}

function planificarRoles(
  deseados: readonly DefinicionRol[],
  actuales: readonly SnapshotRol[],
): { crear: DefinicionRol[]; actualizar: RolPlanificadoActualizar[] } {
  const disponibles = [...actuales];
  const crear: DefinicionRol[] = [];
  const actualizar: RolPlanificadoActualizar[] = [];

  for (const rol of deseados) {
    const existente = buscarRolExistente(rol, disponibles);
    if (existente === null) {
      crear.push(rol);
      continue;
    }
    if (necesitaActualizarRol(existente, rol)) {
      actualizar.push({ idExistente: existente.id, nombreAnterior: existente.nombre, rol });
    }
  }
  return { crear, actualizar };
}

function buscarCategoriaExistente(
  categoria: DefinicionCategoria,
  disponibles: SnapshotCanal[],
): SnapshotCanal | null {
  const candidatos = [categoria.nombre, ...categoria.conservarDesde].map((v) =>
    normalizarNombre(v, "categoria"),
  );
  for (const candidato of candidatos) {
    const hallado = extraerCoincidencia(
      disponibles,
      (item) => normalizarNombre(item.nombre, "categoria") === candidato,
    );
    if (hallado !== null) return hallado;
  }
  return null;
}

function planificarCategorias(
  deseadas: readonly DefinicionCategoria[],
  actuales: readonly SnapshotCanal[],
): {
  crear: DefinicionCategoria[];
  actualizar: CategoriaPlanificadaActualizar[];
  mapaPorNombreDestino: Map<string, SnapshotCanal>;
} {
  const disponibles = actuales.filter((canal) => canal.tipo === "categoria");
  const crear: DefinicionCategoria[] = [];
  const actualizar: CategoriaPlanificadaActualizar[] = [];
  const mapaPorNombreDestino = new Map<string, SnapshotCanal>();

  for (const categoria of deseadas) {
    const existente = buscarCategoriaExistente(categoria, disponibles);
    if (existente === null) {
      crear.push(categoria);
      continue;
    }
    mapaPorNombreDestino.set(normalizarNombre(categoria.nombre, "categoria"), existente);
    if (existente.nombre !== categoria.nombre) {
      actualizar.push({ idExistente: existente.id, nombreAnterior: existente.nombre, categoria });
    }
  }
  return { crear, actualizar, mapaPorNombreDestino };
}

function buscarCanalExistente(
  canal: DefinicionCanal,
  disponibles: SnapshotCanal[],
): SnapshotCanal | null {
  const candidatos = [canal.nombre, ...canal.conservarDesde].map((v) =>
    normalizarNombre(v, canal.tipo),
  );
  for (const candidato of candidatos) {
    const hallado = extraerCoincidencia(
      disponibles,
      (item) => item.tipo === canal.tipo && normalizarNombre(item.nombre, item.tipo) === candidato,
    );
    if (hallado !== null) return hallado;
  }
  return null;
}

function necesitaActualizacionCanal(
  actual: SnapshotCanal,
  deseado: DefinicionCanal,
  categoriaExistente: SnapshotCanal | undefined,
): boolean {
  if (categoriaExistente === undefined || actual.categoriaId !== categoriaExistente.id) {
    return true;
  }
  if (actual.nombre !== deseado.nombre) return true;
  if (deseado.tipo === "texto" && (actual.tema ?? null) !== (deseado.tema ?? null)) {
    return true;
  }
  return actual.nsfw !== deseado.nsfw;
}

function registrarCanalPlanificado(
  categoria: DefinicionCategoria,
  canalesDisponibles: SnapshotCanal[],
  categoriaExistente: SnapshotCanal | undefined,
): SalidaPlanCanales {
  const salida: SalidaPlanCanales = { crear: [], actualizar: [], sinCambios: [] };
  for (const canal of categoria.canales) {
    const existente = buscarCanalExistente(canal, canalesDisponibles);
    if (existente === null) {
      salida.crear.push({ categoriaNombre: categoria.nombre, canal });
      continue;
    }
    if (necesitaActualizacionCanal(existente, canal, categoriaExistente)) {
      salida.actualizar.push({
        idExistente: existente.id,
        nombreAnterior: existente.nombre,
        categoriaNombre: categoria.nombre,
        canal,
      });
      continue;
    }
    salida.sinCambios.push(canal.nombre);
  }
  return salida;
}

function acumularCanales(
  categorias: readonly DefinicionCategoria[],
  mapaCategorias: ReadonlyMap<string, SnapshotCanal>,
  canalesDisponibles: SnapshotCanal[],
): SalidaPlanCanales {
  const total: SalidaPlanCanales = { crear: [], actualizar: [], sinCambios: [] };
  for (const categoria of categorias) {
    const catExistente = mapaCategorias.get(normalizarNombre(categoria.nombre, "categoria"));
    const parcial = registrarCanalPlanificado(categoria, canalesDisponibles, catExistente);
    total.crear.push(...parcial.crear);
    total.actualizar.push(...parcial.actualizar);
    total.sinCambios.push(...parcial.sinCambios);
  }
  return total;
}

export function planificarCambios(
  estructura: EstructuraServidor,
  snapshot: SnapshotServidor,
): PlanCambios {
  const roles = planificarRoles(estructura.roles, snapshot.roles);
  const categorias = planificarCategorias(estructura.categorias, snapshot.canales);
  const canalesDisponibles = snapshot.canales.filter((canal) => canal.tipo !== "categoria");
  const canales = acumularCanales(
    estructura.categorias,
    categorias.mapaPorNombreDestino,
    canalesDisponibles,
  );

  return {
    rolesACrear: roles.crear,
    rolesAActualizar: roles.actualizar,
    categoriasACrear: categorias.crear,
    categoriasAActualizar: categorias.actualizar,
    canalesACrear: canales.crear,
    canalesAActualizar: canales.actualizar,
    canalesSinCambios: canales.sinCambios,
    totalCambios:
      roles.crear.length +
      roles.actualizar.length +
      categorias.crear.length +
      categorias.actualizar.length +
      canales.crear.length +
      canales.actualizar.length,
  };
}

export function formatearResumenPlan(plan: PlanCambios): string {
  return [
    `Cambios totales: ${plan.totalCambios}`,
    `- Roles a crear: ${plan.rolesACrear.length} | a actualizar: ${plan.rolesAActualizar.length}`,
    `- Categorias a crear: ${plan.categoriasACrear.length} | a actualizar: ${plan.categoriasAActualizar.length}`,
    `- Canales a crear: ${plan.canalesACrear.length}`,
    `- Canales a conservar y decorar: ${plan.canalesAActualizar.length}`,
    `- Canales sin cambios: ${plan.canalesSinCambios.length}`,
  ].join("\n");
}

export type { PerfilAcceso };
