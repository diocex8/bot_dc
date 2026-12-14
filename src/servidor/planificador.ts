import type {
  DefinicionCanal,
  DefinicionCategoria,
  DefinicionRol,
  EstructuraServidor,
  PerfilAcceso,
} from "./esquemaServidor";
import type { SnapshotCanal, SnapshotServidor, TipoCanalSnapshot } from "./snapshot";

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
  readonly categoriasACrear: readonly DefinicionCategoria[];
  readonly canalesACrear: readonly CanalPlanificadoCrear[];
  readonly canalesAActualizar: readonly CanalPlanificadoActualizar[];
  readonly canalesSinCambios: readonly string[];
  readonly totalCambios: number;
}

interface ContextoPlan {
  readonly categoriasPorNombre: ReadonlyMap<string, SnapshotCanal>;
  readonly canalesDisponibles: SnapshotCanal[];
}

export function normalizarNombre(nombre: string, tipo: TipoCanalSnapshot): string {
  const base = nombre.trim().toLowerCase();
  return tipo === "texto" ? base.replace(/\s+/g, "-") : base;
}

function buscarCanalExistente(
  canal: DefinicionCanal,
  disponibles: SnapshotCanal[],
): SnapshotCanal | null {
  const nombresCandidatos = [
    normalizarNombre(canal.nombre, canal.tipo),
    ...canal.conservarDesde.map((alias) => normalizarNombre(alias, canal.tipo)),
  ];

  for (const candidato of nombresCandidatos) {
    const indice = disponibles.findIndex(
      (item) => item.tipo === canal.tipo && normalizarNombre(item.nombre, item.tipo) === candidato,
    );
    if (indice !== -1) {
      const [encontrado] = disponibles.splice(indice, 1);
      return encontrado ?? null;
    }
  }
  return null;
}

function necesitaActualizacion(
  actual: SnapshotCanal,
  deseado: DefinicionCanal,
  categoriaExistente: SnapshotCanal | undefined,
): boolean {
  if (categoriaExistente === undefined || actual.categoriaId !== categoriaExistente.id) {
    return true;
  }
  if (
    normalizarNombre(actual.nombre, actual.tipo) !== normalizarNombre(deseado.nombre, deseado.tipo)
  ) {
    return true;
  }
  if (actual.nombre !== deseado.nombre) return true;
  if (deseado.tipo === "texto" && (actual.tema ?? null) !== (deseado.tema ?? null)) {
    return true;
  }
  return actual.nsfw !== deseado.nsfw;
}

interface SalidaPlanCanales {
  crear: CanalPlanificadoCrear[];
  actualizar: CanalPlanificadoActualizar[];
  sinCambios: string[];
}

interface ObjetivoCanal {
  readonly categoriaNombre: string;
  readonly canal: DefinicionCanal;
}

function registrarCanalPlanificado(
  objetivo: ObjetivoCanal,
  contexto: ContextoPlan,
  salida: SalidaPlanCanales,
): void {
  const categoriaExistente = contexto.categoriasPorNombre.get(
    normalizarNombre(objetivo.categoriaNombre, "categoria"),
  );
  const existente = buscarCanalExistente(objetivo.canal, contexto.canalesDisponibles);
  if (existente === null) {
    salida.crear.push(objetivo);
    return;
  }
  if (necesitaActualizacion(existente, objetivo.canal, categoriaExistente)) {
    salida.actualizar.push({
      idExistente: existente.id,
      nombreAnterior: existente.nombre,
      categoriaNombre: objetivo.categoriaNombre,
      canal: objetivo.canal,
    });
    return;
  }
  salida.sinCambios.push(objetivo.canal.nombre);
}

function crearContextoPlan(snapshot: SnapshotServidor): ContextoPlan {
  return {
    categoriasPorNombre: new Map(
      snapshot.canales
        .filter((canal) => canal.tipo === "categoria")
        .map((cat) => [normalizarNombre(cat.nombre, "categoria"), cat]),
    ),
    canalesDisponibles: snapshot.canales.filter((canal) => canal.tipo !== "categoria"),
  };
}

export function planificarCambios(
  estructura: EstructuraServidor,
  snapshot: SnapshotServidor,
): PlanCambios {
  const rolesExistentes = new Set(snapshot.roles.map((rol) => rol.nombre.trim().toLowerCase()));
  const rolesACrear = estructura.roles.filter(
    (rol) => !rolesExistentes.has(rol.nombre.trim().toLowerCase()),
  );
  const contexto = crearContextoPlan(snapshot);
  const categoriasACrear = estructura.categorias.filter(
    (cat) => !contexto.categoriasPorNombre.has(normalizarNombre(cat.nombre, "categoria")),
  );
  const salida: SalidaPlanCanales = { crear: [], actualizar: [], sinCambios: [] };

  for (const categoria of estructura.categorias) {
    for (const canal of categoria.canales) {
      registrarCanalPlanificado({ categoriaNombre: categoria.nombre, canal }, contexto, salida);
    }
  }

  return {
    rolesACrear,
    categoriasACrear,
    canalesACrear: salida.crear,
    canalesAActualizar: salida.actualizar,
    canalesSinCambios: salida.sinCambios,
    totalCambios:
      rolesACrear.length + categoriasACrear.length + salida.crear.length + salida.actualizar.length,
  };
}

export function formatearResumenPlan(plan: PlanCambios): string {
  const lineas = [
    `Cambios totales: ${plan.totalCambios}`,
    `- Roles a crear: ${plan.rolesACrear.length}`,
    `- Categorias a crear: ${plan.categoriasACrear.length}`,
    `- Canales a crear: ${plan.canalesACrear.length}`,
    `- Canales a conservar y decorar: ${plan.canalesAActualizar.length}`,
    `- Canales sin cambios: ${plan.canalesSinCambios.length}`,
  ];
  return lineas.join("\n");
}

export type { PerfilAcceso };
