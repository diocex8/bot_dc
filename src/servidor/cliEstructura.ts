import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import {
  ChannelType,
  type Client,
  Events,
  type Guild,
  type NonThreadGuildBasedChannel,
  type OverwriteResolvable,
  OverwriteType,
  PermissionFlagsBits,
} from "discord.js";
import { config as cargarDotenv } from "dotenv";
import { crearCliente } from "../bot/client";
import { cargarConfig } from "../config";
import { crearLogger } from "../logger";
import type {
  EntradaActualizarCanal,
  EntradaActualizarCategoria,
  EntradaActualizarRol,
  EntradaCrearCanal,
  PuertoGuildEstructura,
} from "./aplicarEstructura";
import { ejecutarSincronizacion, type ModoSincronizacion } from "./aplicarEstructura";
import {
  cargarEstructuraServidor,
  type DefinicionCategoria,
  type DefinicionRol,
  type PerfilAcceso,
} from "./esquemaServidor";
import { construirReglasPermisos, type ReglaPermiso } from "./permisos";
import { normalizarClaveSemantica } from "./planificador";
import {
  construirSnapshot,
  type SnapshotCanal,
  type SnapshotServidor,
  type TipoCanalSnapshot,
} from "./snapshot";

function mapearTipoCanal(tipo: ChannelType): TipoCanalSnapshot | null {
  if (tipo === ChannelType.GuildCategory) return "categoria";
  if (tipo === ChannelType.GuildVoice) return "voz";
  if (tipo === ChannelType.GuildText) return "texto";
  return null;
}

function convertirCanalSnapshot(canal: NonThreadGuildBasedChannel): SnapshotCanal | null {
  const tipo = mapearTipoCanal(canal.type);
  if (tipo === null) return null;
  const tema = "topic" in canal && typeof canal.topic === "string" ? canal.topic : null;
  const nsfw = "nsfw" in canal && typeof canal.nsfw === "boolean" ? canal.nsfw : false;
  return {
    id: canal.id,
    nombre: canal.name,
    tipo,
    categoriaId: canal.parentId,
    tema,
    nsfw,
  };
}

async function leerSnapshotGuild(guild: Guild): Promise<SnapshotServidor> {
  const rolesColeccion = await guild.roles.fetch();
  const canalesColeccion = await guild.channels.fetch();

  const roles = [...rolesColeccion.values()]
    .filter((rol) => rol.id !== guild.roles.everyone.id)
    .map((rol) => ({
      id: rol.id,
      nombre: rol.name,
      color: rol.hexColor,
      hoist: rol.hoist,
      mencionable: rol.mentionable,
    }));

  const canales = [...canalesColeccion.values()]
    .filter((canal): canal is NonThreadGuildBasedChannel => canal !== null)
    .map(convertirCanalSnapshot)
    .filter((canal): canal is SnapshotCanal => canal !== null);

  return construirSnapshot({
    guildId: guild.id,
    guildNombre: guild.name,
    roles,
    canales,
  });
}

function mapearPermisosDiscord(reglas: readonly ReglaPermiso[]): OverwriteResolvable[] {
  return reglas.map((regla) => ({
    id: regla.id,
    type: regla.tipo === "miembro" ? OverwriteType.Member : OverwriteType.Role,
    allow: [...regla.allow],
    deny: [...regla.deny],
  }));
}

async function construirOverwrites(
  guild: Guild,
  botId: string,
  acceso: PerfilAcceso,
): Promise<OverwriteResolvable[]> {
  const roles = await guild.roles.fetch();
  const rolesPorNombre = new Map(
    [...roles.values()].map((rol) => [normalizarClaveSemantica(rol.name), rol.id]),
  );
  const reglas = construirReglasPermisos(acceso, {
    everyoneId: guild.roles.everyone.id,
    botId,
    rolesPorNombre,
  });
  return mapearPermisosDiscord(reglas);
}

async function aplicarActualizacionCanal(
  guild: Guild,
  botId: string,
  entrada: EntradaActualizarCanal,
): Promise<void> {
  const canal = await guild.channels.fetch(entrada.idExistente);
  if (canal === null || canal.isThread()) return;

  const overwrites = await construirOverwrites(guild, botId, entrada.canal.acceso);
  await canal.edit({
    name: entrada.canal.nombre,
    parent: entrada.categoriaId,
    permissionOverwrites: overwrites,
    ...(entrada.canal.tipo === "texto"
      ? { topic: entrada.canal.tema ?? null, nsfw: entrada.canal.nsfw }
      : {}),
  });
}

async function crearCanalDiscord(
  guild: Guild,
  botId: string,
  entrada: EntradaCrearCanal,
): Promise<string> {
  const overwrites = await construirOverwrites(guild, botId, entrada.canal.acceso);
  const creado = await guild.channels.create({
    name: entrada.canal.nombre,
    type: entrada.canal.tipo === "voz" ? ChannelType.GuildVoice : ChannelType.GuildText,
    parent: entrada.categoriaId,
    permissionOverwrites: overwrites,
    ...(entrada.canal.tipo === "texto"
      ? { nsfw: entrada.canal.nsfw, ...(entrada.canal.tema ? { topic: entrada.canal.tema } : {}) }
      : {}),
  });
  return creado.id;
}

async function ejecutarConContexto<T>(etiqueta: string, accion: () => Promise<T>): Promise<T> {
  try {
    return await accion();
  } catch (error) {
    const detalle = error instanceof Error ? error.message : "desconocido";
    throw new Error(`Fallo en ${etiqueta}: ${detalle}`);
  }
}

async function crearRolDiscord(guild: Guild, rol: DefinicionRol): Promise<string> {
  const creado = await guild.roles.create({
    name: rol.nombre,
    colors: { primaryColor: Number.parseInt(rol.color.slice(1), 16) },
    hoist: rol.hoist,
    mentionable: rol.mencionable,
  });
  return creado.id;
}

async function crearCategoriaDiscord(
  guild: Guild,
  botId: string,
  categoria: DefinicionCategoria,
): Promise<string> {
  const overwrites = await construirOverwrites(guild, botId, categoria.acceso);
  const creada = await guild.channels.create({
    name: categoria.nombre,
    type: ChannelType.GuildCategory,
    permissionOverwrites: overwrites,
  });
  return creada.id;
}

async function actualizarRolDiscord(guild: Guild, entrada: EntradaActualizarRol): Promise<void> {
  const rol = await guild.roles.fetch(entrada.idExistente);
  if (rol === null) return;
  await rol.edit({
    name: entrada.rol.nombre,
    colors: { primaryColor: Number.parseInt(entrada.rol.color.slice(1), 16) },
    hoist: entrada.rol.hoist,
    mentionable: entrada.rol.mencionable,
  });
}

async function actualizarCategoriaDiscord(
  guild: Guild,
  entrada: EntradaActualizarCategoria,
): Promise<void> {
  const canal = await guild.channels.fetch(entrada.idExistente);
  if (canal === null || canal.isThread()) return;
  await canal.edit({ name: entrada.categoria.nombre });
}

function tienePermisosEstructura(guild: Guild): boolean {
  return (
    guild.members.me?.permissions.has([
      PermissionFlagsBits.ManageChannels,
      PermissionFlagsBits.ManageRoles,
    ]) ?? false
  );
}

export function crearPuertoDiscord(guild: Guild, botId: string): PuertoGuildEstructura {
  return {
    obtenerSnapshot: () => leerSnapshotGuild(guild),
    tienePermisosEstructura: () => tienePermisosEstructura(guild),
    crearRol: (rol) => ejecutarConContexto(`rol ${rol.nombre}`, () => crearRolDiscord(guild, rol)),
    actualizarRol: (entrada) =>
      ejecutarConContexto(`actualizacion rol ${entrada.rol.nombre}`, () =>
        actualizarRolDiscord(guild, entrada),
      ),
    crearCategoria: (categoria) =>
      ejecutarConContexto(`categoria ${categoria.nombre}`, () =>
        crearCategoriaDiscord(guild, botId, categoria),
      ),
    actualizarCategoria: (entrada) =>
      ejecutarConContexto(`actualizacion categoria ${entrada.categoria.nombre}`, () =>
        actualizarCategoriaDiscord(guild, entrada),
      ),
    crearCanal: (entrada) =>
      ejecutarConContexto(`canal ${entrada.canal.nombre}`, () =>
        crearCanalDiscord(guild, botId, entrada),
      ),
    actualizarCanal: (entrada) =>
      ejecutarConContexto(`actualizacion ${entrada.canal.nombre}`, () =>
        aplicarActualizacionCanal(guild, botId, entrada),
      ),
  };
}

function leerModoCli(argumentos: readonly string[]): ModoSincronizacion {
  if (argumentos.includes("--apply")) return "apply";
  if (argumentos.includes("--snapshot")) return "snapshot";
  return "dry-run";
}

function esperarClienteListo(cliente: Client): Promise<void> {
  return new Promise((resolver) => {
    cliente.once(Events.ClientReady, () => resolver());
  });
}

async function ejecutarContraGuild(
  cliente: Client,
  guildId: string,
  modo: ModoSincronizacion,
): Promise<void> {
  const estructura = cargarEstructuraServidor(resolve(process.cwd(), "config/servidor.yaml"));
  const guild = await cliente.guilds.fetch(guildId);
  const botId = cliente.user?.id;
  if (botId === undefined) throw new Error("No se pudo resolver el ID del bot.");

  const config = cargarConfig();
  const resultado = await ejecutarSincronizacion({
    modo,
    estructura,
    puerto: crearPuertoDiscord(guild, botId),
    logger: crearLogger(config.logLevel),
  });
  if (resultado.plan !== undefined) {
    process.stdout.write(`${JSON.stringify(resultado.plan, null, 2)}\n`);
  }
}

async function ejecutarCli(): Promise<void> {
  cargarDotenv();
  const config = cargarConfig();
  if (config.discordGuildId === null) {
    throw new Error("Falta DISCORD_GUILD_ID en .env para ejecutar sincronizacion.");
  }

  const cliente = crearCliente();
  const listo = esperarClienteListo(cliente);
  try {
    await cliente.login(config.discordToken);
    await listo;
    await ejecutarContraGuild(cliente, config.discordGuildId, leerModoCli(process.argv.slice(2)));
  } finally {
    await cliente.destroy();
  }
}

const entrada = process.argv[1];
if (entrada !== undefined && pathToFileURL(entrada).href === import.meta.url) {
  void ejecutarCli().catch((error: unknown) => {
    const mensaje = error instanceof Error ? error.message : "desconocido";
    process.stderr.write(`Error en sincronizacion de servidor: ${mensaje}\n`);
    process.exitCode = 1;
  });
}
