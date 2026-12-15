import { readFileSync } from "node:fs";
import { parse as parsearYaml } from "yaml";
import { z } from "zod";
import { ErrorConfiguracion } from "../config";

const PERFILES_ACCESO = [
  "solo_lectura",
  "comunidad",
  "rol_ic",
  "nsfw",
  "staff_privado",
  "soporte_tickets",
] as const;

export type PerfilAcceso = (typeof PERFILES_ACCESO)[number];

const esquemaRol = z.strictObject({
  nombre: z.string().trim().min(1).max(100),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Color debe ser hexadecimal #RRGGBB"),
  hoist: z.boolean().default(false),
  mencionable: z.boolean().default(false),
  conservarDesde: z.array(z.string().trim().min(1)).default([]),
});

const esquemaCanal = z.strictObject({
  nombre: z.string().trim().min(1).max(100),
  tipo: z.enum(["texto", "voz"]),
  acceso: z.enum(PERFILES_ACCESO),
  tema: z.string().trim().max(1024).optional(),
  nsfw: z.boolean().default(false),
  conservarDesde: z.array(z.string().trim().min(1)).default([]),
});

const esquemaCategoria = z.strictObject({
  nombre: z.string().trim().min(1).max(100),
  acceso: z.enum(PERFILES_ACCESO),
  conservarDesde: z.array(z.string().trim().min(1)).default([]),
  canales: z.array(esquemaCanal).default([]),
});

const esquemaEstructura = z.strictObject({
  roles: z.array(esquemaRol).default([]),
  categorias: z.array(esquemaCategoria),
});

export type DefinicionRol = z.infer<typeof esquemaRol>;
export type DefinicionCanal = z.infer<typeof esquemaCanal>;
export type DefinicionCategoria = z.infer<typeof esquemaCategoria>;
export type EstructuraServidor = z.infer<typeof esquemaEstructura>;

function validarRolesUnicos(roles: readonly DefinicionRol[], problemas: string[]): void {
  const vistos = new Set<string>();
  for (const rol of roles) {
    const clave = rol.nombre.toLowerCase();
    if (vistos.has(clave)) {
      problemas.push(`Rol duplicado: ${rol.nombre}`);
    }
    vistos.add(clave);
  }
}

function validarCanal(canal: DefinicionCanal, vistos: Set<string>, problemas: string[]): void {
  const clave = `${canal.tipo}:${canal.nombre.toLowerCase()}`;
  if (vistos.has(clave)) {
    problemas.push(`Canal duplicado en la categoria: ${canal.nombre}`);
  }
  vistos.add(clave);

  if (canal.tipo === "voz" && canal.nsfw) {
    problemas.push(`Un canal de voz no puede ser nsfw: ${canal.nombre}`);
  }
  if (canal.acceso === "nsfw" && !canal.nsfw) {
    problemas.push(`El canal con acceso nsfw debe tener nsfw: true (${canal.nombre})`);
  }
}

function validarCategorias(categorias: readonly DefinicionCategoria[], problemas: string[]): void {
  const vistas = new Set<string>();
  for (const categoria of categorias) {
    const clave = categoria.nombre.toLowerCase();
    if (vistas.has(clave)) {
      problemas.push(`Categoria duplicada: ${categoria.nombre}`);
    }
    vistas.add(clave);

    const canalesVistos = new Set<string>();
    for (const canal of categoria.canales) {
      validarCanal(canal, canalesVistos, problemas);
    }
  }
}

function formatearProblemasZod(error: z.ZodError, origen: string): string[] {
  return error.issues.map((issue) => {
    const ruta = issue.path.length > 0 ? issue.path.join(".") : "raiz";
    return `${origen} (${ruta}): ${issue.message}`;
  });
}

export function parsearEstructuraServidor(
  contenidoYaml: string,
  origen = "servidor.yaml",
): EstructuraServidor {
  let crudo: unknown;
  try {
    crudo = parsearYaml(contenidoYaml);
  } catch (error) {
    const detalle = error instanceof Error ? error.message : "YAML invalido";
    throw new ErrorConfiguracion([`${origen}: ${detalle}`]);
  }

  const resultado = esquemaEstructura.safeParse(crudo);
  if (!resultado.success) {
    throw new ErrorConfiguracion(formatearProblemasZod(resultado.error, origen));
  }

  const problemas: string[] = [];
  validarRolesUnicos(resultado.data.roles, problemas);
  validarCategorias(resultado.data.categorias, problemas);
  if (problemas.length > 0) {
    throw new ErrorConfiguracion(problemas);
  }
  return resultado.data;
}

export function cargarEstructuraServidor(rutaArchivo: string): EstructuraServidor {
  const contenido = readFileSync(rutaArchivo, "utf8");
  return parsearEstructuraServidor(contenido, rutaArchivo);
}
