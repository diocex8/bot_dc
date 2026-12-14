# M0 — Fundación y esqueleto del bot · Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dejar un bot de Discord que conecta, responde `/ping`, carga configuración validada y pasa el gate de tests + lint + tipos.

**Architecture:** Un proceso Node/TypeScript con `discord.js`. La entrada (`src/index.ts`) carga configuración, crea el cliente, registra comandos slash y enruta interacciones. Dominio separado de infraestructura: `config`, `logger`, `bot/client`, `bot/registrarComandos`, `bot/manejarInteraccion` y `bot/comandos/*`.

**Tech Stack:** Node 24, TypeScript 7, discord.js 14.28.1, Vitest 5, Biome 2, tsx, dotenv.

**Spec:** `kb/output/2026-12-14-diseno-maestro-bot-rol.md`

## Global Constraints

- Node `>=24`. ESM (`"type": "module"`); runtime con `tsx`, sin paso de compilación.
- Versiones exactas: `discord.js@14.28.1`, `typescript@7.0.2`, `vitest@5.1.2`, `@biomejs/biome@2.6.11`, `tsx@4.23.16`, `dotenv@18.0.10`.
- Intents: solo `Guilds`. **Prohibido** `MessageContent` y `GuildMembers` en `M0`.
- Secretos solo desde `.env` (ignorado por git). Nunca en código, logs ni mensajes de error.
- Nombres de dominio en español (`cargarConfig`, `crearLogger`, `registrarComandos`); API de librerías en inglés.
- Funciones ≤ 25 líneas, ≤ 4 parámetros, anidación ≤ 3. Nombres explícitos; prohibido `x`, `tmp`, `data2`.
- TDD: test rojo → implementación mínima → verde → commit.
- Commits convencionales (`feat:`, `test:`, `chore:`, `docs:`).

## Review Focus

1. **`.env` ausente o `DISCORD_TOKEN` vacío:** debe fallar con `ErrorConfiguracion` que nombre la variable, sin imprimir el valor ni un stack trace crudo.
2. **Token inválido o revocado al hacer login:** log controlado, `process.exitCode = 1`, sin volcar el token.
3. **`DISCORD_GUILD_ID` inválido o bot fuera de la guild:** el registro falla con log controlado y el proceso no se cae.
4. **Interacción que no es comando (botón, modal, DM):** se ignora sin excepción.
5. **Contexto de log anidado con secretos:** `authorization`, `token` y `apiKey` se redactan a cualquier profundidad; `tokens_entrada` sobrevive.

---

### Task 1: Proyecto, tooling y configuración

**Files:**
- Create: `package.json`, `tsconfig.json`, `biome.json`, `vitest.config.ts`
- Create: `src/config.ts`, `tests/config.test.ts`

**Interfaces:**
- Produces: `cargarConfig(env?: NodeJS.ProcessEnv): Config`
- Produces: `ErrorConfiguracion` con `problemas: readonly string[]`
- Produces: tipo `Config` con `discordToken: string`, `discordGuildId: string | null`, `nodeEnv: 'development' | 'test' | 'production'`, `logLevel: 'debug' | 'info' | 'warn' | 'error'`

- [ ] **Step 1: Crear la rama de trabajo**

```bash
git checkout -b feat/m0-fundacion
```

- [ ] **Step 2: Crear `package.json`**

```json
{
  "name": "bot-dc",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "start": "tsx src/index.ts",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "lint": "biome check .",
    "format": "biome format --write ."
  },
  "dependencies": {
    "discord.js": "14.28.1",
    "dotenv": "18.0.10",
    "tsx": "4.23.16"
  },
  "devDependencies": {
    "@biomejs/biome": "2.6.11",
    "@types/node": "^24.0.0",
    "typescript": "7.0.2",
    "vitest": "5.1.2"
  }
}
```

- [ ] **Step 3: Instalar dependencias**

Run: `npm install`
Expected: `node_modules/` creado y `package-lock.json` generado, sin errores.

- [ ] **Step 4: Crear `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2023",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "lib": ["ES2023"],
    "types": ["node"],
    "strict": true,
    "noEmit": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "forceConsistentCasingInFileNames": true,
    "skipLibCheck": true
  },
  "include": ["src/**/*.ts", "tests/**/*.ts", "vitest.config.ts"]
}
```

- [ ] **Step 5: Crear `biome.json`**

```json
{
  "$schema": "https://biomejs.dev/schemas/2.6.11/schema.json",
  "files": { "includes": ["src/**", "tests/**", "*.json", "*.md"] },
  "formatter": { "enabled": true, "indentStyle": "space", "lineWidth": 100 },
  "linter": { "enabled": true, "rules": { "recommended": true } }
}
```

- [ ] **Step 6: Crear `vitest.config.ts`**

```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});
```

- [ ] **Step 7: Escribir el test que falla**

`tests/config.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { cargarConfig, ErrorConfiguracion } from '../src/config';

const ENTORNO_VALIDO = { DISCORD_TOKEN: 'token-de-prueba' };

describe('cargarConfig', () => {
  it('falla si falta DISCORD_TOKEN', () => {
    expect(() => cargarConfig({})).toThrow(ErrorConfiguracion);
  });

  it('acumula todos los problemas en una sola excepción', () => {
    try {
      cargarConfig({ NODE_ENV: 'produccion', LOG_LEVEL: 'verbose' });
      expect.unreachable('Debió lanzar ErrorConfiguracion');
    } catch (error) {
      expect(error).toBeInstanceOf(ErrorConfiguracion);
      expect((error as ErrorConfiguracion).problemas).toHaveLength(3);
    }
  });

  it('devuelve valores por defecto con un token válido', () => {
    expect(cargarConfig(ENTORNO_VALIDO)).toEqual({
      discordToken: 'token-de-prueba',
      discordGuildId: null,
      nodeEnv: 'development',
      logLevel: 'info',
    });
  });

  it('recorta espacios y convierte una guild vacía en null', () => {
    const config = cargarConfig({
      DISCORD_TOKEN: '  token  ',
      DISCORD_GUILD_ID: '   ',
      LOG_LEVEL: 'debug',
    });
    expect(config.discordToken).toBe('token');
    expect(config.discordGuildId).toBeNull();
    expect(config.logLevel).toBe('debug');
  });

  it('rechaza LOG_LEVEL desconocido', () => {
    expect(() => cargarConfig({ ...ENTORNO_VALIDO, LOG_LEVEL: 'verbose' })).toThrow(/LOG_LEVEL/);
  });
});
```

- [ ] **Step 8: Ejecutar el test y verificar que falla**

Run: `npm test -- tests/config.test.ts`
Expected: FAIL porque `../src/config` no existe.

- [ ] **Step 9: Implementar `src/config.ts`**

Comportamiento exacto:
- `ENTORNOS = ['development', 'test', 'production'] as const` y `NIVELES = ['debug', 'info', 'warn', 'error'] as const`.
- `ErrorConfiguracion extends Error` con `problemas: readonly string[]` y mensaje `Configuración inválida:\n- <problema>`.
- `cargarConfig(env = process.env)` acumula problemas, no lanza en el primer fallo:
  - `DISCORD_TOKEN` obligatorio (trim; vacío = falta): `Falta DISCORD_TOKEN.`
  - `DISCORD_GUILD_ID` opcional (trim; vacío = `null`).
  - `NODE_ENV` por defecto `development`; inválido: `NODE_ENV debe ser development, test o production.`
  - `LOG_LEVEL` por defecto `info`; inválido: `LOG_LEVEL debe ser debug, info, warn o error.`
- Si hay problemas, lanza `ErrorConfiguracion`. Si no, devuelve `Config`.
- Nunca incluir el valor del token en el mensaje.

- [ ] **Step 10: Ejecutar el test y verificar que pasa**

Run: `npm test -- tests/config.test.ts`
Expected: PASS (5 tests).

- [ ] **Step 11: Verificar tipos y lint**

Run: `npm run typecheck && npm run lint`
Expected: sin errores.

- [ ] **Step 12: Commit**

```bash
git add package.json package-lock.json tsconfig.json biome.json vitest.config.ts src/config.ts tests/config.test.ts
git commit -m "feat: esqueleto del proyecto y configuracion validada"
```

---

### Task 2: Logger con redacción de secretos

**Files:**
- Create: `src/logger.ts`, `tests/logger.test.ts`

**Interfaces:**
- Produces: `crearLogger(nivelMinimo?: NivelLog, salida?: (linea: string) => void): Logger`
- Produces: `redactar(valor: unknown, profundidad?: number): unknown`
- Produces: `type NivelLog = 'debug' | 'info' | 'warn' | 'error'`
- `Logger` expone `debug`, `info`, `warn`, `error` con firma `(mensaje: string, contexto?: Record<string, unknown>) => void`.

- [ ] **Step 1: Escribir los tests que fallan**

`tests/logger.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { crearLogger, redactar } from '../src/logger';

describe('redactar', () => {
  it('redacta claves sensibles exactas y respeta métricas', () => {
    expect(redactar({ token: 'secreto', tokens_entrada: 12 })).toEqual({
      token: '[REDACTADO]',
      tokens_entrada: 12,
    });
  });

  it('redacta en objetos anidados y arreglos', () => {
    expect(
      redactar({ peticion: { headers: { authorization: 'Bearer x' } }, lista: [{ apiKey: 'k' }] }),
    ).toEqual({
      peticion: { headers: { authorization: '[REDACTADO]' } },
      lista: [{ apiKey: '[REDACTADO]' }],
    });
  });
});

describe('crearLogger', () => {
  it('filtra por nivel mínimo y emite JSON', () => {
    const lineas: string[] = [];
    const logger = crearLogger('info', (linea) => lineas.push(linea));

    logger.debug('oculto');
    logger.info('visible', { token: 'secreto', tokens_entrada: 12 });

    expect(lineas).toHaveLength(1);
    const registro = JSON.parse(lineas[0] as string);
    expect(registro.nivel).toBe('info');
    expect(registro.mensaje).toBe('visible');
    expect(registro.token).toBe('[REDACTADO]');
    expect(registro.tokens_entrada).toBe(12);
    expect(lineas[0]).not.toContain('secreto');
  });
});
```

- [ ] **Step 2: Ejecutar y verificar que falla**

Run: `npm test -- tests/logger.test.ts`
Expected: FAIL porque `../src/logger` no existe.

- [ ] **Step 3: Implementar `src/logger.ts`**

Comportamiento exacto:
- Claves sensibles exactas (comparación en minúsculas): `token`, `authorization`, `apikey`, `api_key`, `password`, `secret`, `discord_token`, `llm_api_key`.
- `redactar` recorre objetos y arreglos hasta profundidad 5; más allá devuelve `'[PROFUNDIDAD_MAXIMA]'`.
- La salida es una línea JSON con `{ ...contextoRedactado, nivel, mensaje, tiempo }`.
- `tiempo` en ISO 8601.
- Si un contexto trae `nivel` o `mensaje`, los campos fijos del logger ganan.
- Salida por defecto: `process.stdout.write(`${linea}\n`)` (no usar `console.log`).

- [ ] **Step 4: Ejecutar y verificar que pasa**

Run: `npm test -- tests/logger.test.ts`
Expected: PASS (3 tests).

- [ ] **Step 5: Verificar tipos y lint, y commitear**

Run: `npm run typecheck && npm run lint`
Expected: sin errores.

```bash
git add src/logger.ts tests/logger.test.ts
git commit -m "feat: logger estructurado con redaccion de secretos"
```

---

### Task 3: Comando `/ping`

**Files:**
- Create: `src/bot/comandos/tipos.ts`, `src/bot/comandos/ping.ts`
- Create: `tests/bot/ping.test.ts`

**Interfaces:**
- Produces: `interface ComandoSlash { data: SlashCommandBuilder; execute(interaccion: ChatInputCommandInteraction): Promise<void> }`
- Produces: `definicionPing: SlashCommandBuilder` (nombre `ping`)
- Produces: `formatearPing(latenciaMs: number): string`
- Produces: `ejecutarPing(interaccion: ChatInputCommandInteraction): Promise<void>`
- Produces: `comandoPing: ComandoSlash`

- [ ] **Step 1: Escribir el test que falla**

`tests/bot/ping.test.ts`:

```ts
import { MessageFlags, type ChatInputCommandInteraction } from 'discord.js';
import { describe, expect, it, vi } from 'vitest';
import { ejecutarPing, formatearPing } from '../../src/bot/comandos/ping';

describe('formatearPing', () => {
  it('incluye la latencia redondeada', () => {
    expect(formatearPing(149.6)).toBe('Pong. Latencia: 150 ms');
  });

  it('nunca muestra latencia negativa', () => {
    expect(formatearPing(-5)).toBe('Pong. Latencia: 0 ms');
  });
});

describe('ejecutarPing', () => {
  it('responde de forma efímera con la latencia', async () => {
    const reply = vi.fn().mockResolvedValue(undefined);
    const interaccion = {
      createdTimestamp: Date.now() - 120,
      reply,
    } as unknown as ChatInputCommandInteraction;

    await ejecutarPing(interaccion);

    expect(reply).toHaveBeenCalledOnce();
    const argumentos = reply.mock.calls[0]?.[0] as { content: string; flags: number };
    expect(argumentos.content).toMatch(/^Pong\. Latencia: \d+ ms$/);
    expect(argumentos.flags).toBe(MessageFlags.Ephemeral);
  });
});
```

- [ ] **Step 2: Ejecutar y verificar que falla**

Run: `npm test -- tests/bot/ping.test.ts`
Expected: FAIL porque el módulo no existe.

- [ ] **Step 3: Implementar `src/bot/comandos/tipos.ts` y `src/bot/comandos/ping.ts`**

`tipos.ts`:
```ts
import type { ChatInputCommandInteraction, SlashCommandBuilder } from 'discord.js';

export interface ComandoSlash {
  data: SlashCommandBuilder;
  execute: (interaccion: ChatInputCommandInteraction) => Promise<void>;
}
```

`ping.ts`:
- `definicionPing = new SlashCommandBuilder().setName('ping').setDescription('Mide la latencia del bot')`.
- `formatearPing` devuelve `Pong. Latencia: <ms> ms` con `Math.max(0, Math.round(ms))`.
- `ejecutarPing` calcula `Date.now() - interaccion.createdTimestamp` y responde con `flags: MessageFlags.Ephemeral`.
- Exporta `comandoPing: ComandoSlash = { data: definicionPing, execute: ejecutarPing }`.

- [ ] **Step 4: Ejecutar y verificar que pasa**

Run: `npm test -- tests/bot/ping.test.ts`
Expected: PASS (3 tests).

- [ ] **Step 5: Verificar tipos y lint, y commitear**

Run: `npm run typecheck && npm run lint`
Expected: sin errores.

```bash
git add src/bot/comandos/tipos.ts src/bot/comandos/ping.ts tests/bot/ping.test.ts
git commit -m "feat: comando ping con latencia efimera"
```

---

### Task 4: Cliente, registro de comandos y router de interacciones

**Files:**
- Create: `src/bot/client.ts`, `src/bot/registrarComandos.ts`, `src/bot/manejarInteraccion.ts`
- Create: `tests/bot/client.test.ts`, `tests/bot/registrarComandos.test.ts`, `tests/bot/manejarInteraccion.test.ts`

**Interfaces:**
- Consumes: `ComandoSlash` de Task 3; `Logger` de Task 2.
- Produces: `crearCliente(): Client`
- Produces: `registrarComandos(cliente: Pick<Client, 'application'>, guildId: string | null, comandos: readonly ComandoSlash[]): Promise<void>`
- Produces: `manejarInteraccion(interaccion: Interaction, comandos: ReadonlyMap<string, ComandoSlash>, logger: Logger): Promise<void>`

- [ ] **Step 1: Escribir los tests que fallan**

`tests/bot/client.test.ts`:

```ts
import { GatewayIntentBits } from 'discord.js';
import { describe, expect, it } from 'vitest';
import { crearCliente } from '../../src/bot/client';

describe('crearCliente', () => {
  it('pide solo el intent Guilds', () => {
    const cliente = crearCliente();
    expect(cliente.options.intents.has(GatewayIntentBits.Guilds)).toBe(true);
    expect(cliente.options.intents.has(GatewayIntentBits.MessageContent)).toBe(false);
    expect(cliente.options.intents.has(GatewayIntentBits.GuildMembers)).toBe(false);
  });
});
```

`tests/bot/registrarComandos.test.ts`:

```ts
import type { Client } from 'discord.js';
import { describe, expect, it, vi } from 'vitest';
import { comandoPing } from '../../src/bot/comandos/ping';
import { registrarComandos } from '../../src/bot/registrarComandos';

function clienteFalso(set: ReturnType<typeof vi.fn>): Pick<Client, 'application'> {
  return { application: { commands: { set } } } as unknown as Pick<Client, 'application'>;
}

describe('registrarComandos', () => {
  it('registra globalmente si no hay guild', async () => {
    const set = vi.fn().mockResolvedValue(undefined);
    await registrarComandos(clienteFalso(set), null, [comandoPing]);
    expect(set).toHaveBeenCalledWith([expect.objectContaining({ name: 'ping' })]);
  });

  it('registra en la guild cuando se indica', async () => {
    const set = vi.fn().mockResolvedValue(undefined);
    await registrarComandos(clienteFalso(set), 'guild-1', [comandoPing]);
    expect(set).toHaveBeenCalledWith([expect.objectContaining({ name: 'ping' })], 'guild-1');
  });

  it('falla con un error claro si la aplicación no está disponible', async () => {
    await expect(
      registrarComandos({ application: null }, 'guild-1', [comandoPing]),
    ).rejects.toThrow(/aplicación/i);
  });
});
```

`tests/bot/manejarInteraccion.test.ts`:

```ts
import type { Interaction } from 'discord.js';
import { describe, expect, it, vi } from 'vitest';
import { comandoPing } from '../../src/bot/comandos/ping';
import { manejarInteraccion } from '../../src/bot/manejarInteraccion';
import { crearLogger } from '../../src/logger';

function loggerSilencioso() {
  return crearLogger('error', () => {});
}

describe('manejarInteraccion', () => {
  it('ejecuta el comando correspondiente', async () => {
    const execute = vi.fn().mockResolvedValue(undefined);
    const comandos = new Map([['ping', { data: comandoPing.data, execute }]]);
    const interaccion = {
      isChatInputCommand: () => true,
      commandName: 'ping',
    } as unknown as Interaction;

    await manejarInteraccion(interaccion, comandos, loggerSilencioso());

    expect(execute).toHaveBeenCalledWith(interaccion);
  });

  it('ignora interacciones que no son comandos', async () => {
    const execute = vi.fn();
    const comandos = new Map([['ping', { data: comandoPing.data, execute }]]);
    const interaccion = { isChatInputCommand: () => false } as unknown as Interaction;

    await manejarInteraccion(interaccion, comandos, loggerSilencioso());

    expect(execute).not.toHaveBeenCalled();
  });

  it('no propaga errores del comando', async () => {
    const execute = vi.fn().mockRejectedValue(new Error('fallo simulado'));
    const comandos = new Map([['ping', { data: comandoPing.data, execute }]]);
    const interaccion = {
      isChatInputCommand: () => true,
      commandName: 'ping',
    } as unknown as Interaction;

    await expect(
      manejarInteraccion(interaccion, comandos, loggerSilencioso()),
    ).resolves.toBeUndefined();
  });
});
```

- [ ] **Step 2: Ejecutar y verificar que falla**

Run: `npm test -- tests/bot`
Expected: FAIL porque los módulos no existen.

- [ ] **Step 3: Implementar los tres módulos**

`client.ts`:
```ts
import { Client, GatewayIntentBits } from 'discord.js';

export function crearCliente(): Client {
  return new Client({ intents: [GatewayIntentBits.Guilds] });
}
```

`registrarComandos.ts`:
- Si `cliente.application` es `null`, lanzar `new Error('La aplicación de Discord no está disponible.')`.
- Convertir comandos con `comando.data.toJSON()`.
- Con `guildId`, llamar `set(payload, guildId)`; sin guild, `set(payload)`.

`manejarInteraccion.ts`:
- Si `!interaccion.isChatInputCommand()`, retornar.
- Buscar el comando en el `Map`; si no existe, `logger.warn('Comando desconocido', { comando: ... })` y retornar.
- Envolver `execute` en `try/catch`; en error, `logger.error('Fallo al ejecutar comando', { comando, error: mensaje })` sin propagar.
- El mensaje de error debe ser `error instanceof Error ? error.message : 'desconocido'`.

- [ ] **Step 4: Ejecutar y verificar que pasa**

Run: `npm test -- tests/bot`
Expected: PASS (7 tests).

- [ ] **Step 5: Verificar tipos y lint, y commitear**

Run: `npm run typecheck && npm run lint`
Expected: sin errores.

```bash
git add src/bot/client.ts src/bot/registrarComandos.ts src/bot/manejarInteraccion.ts tests/bot
git commit -m "feat: cliente, registro de comandos y router de interacciones"
```

---

### Task 5: Entrypoint, smoke test y cierre documental

**Files:**
- Create: `src/bot/registrarFalloLogin.ts`, `tests/bot/registrarFalloLogin.test.ts`
- Create: `src/index.ts`
- Modify: `README.md`, `AGENTS.md` §9, `tickets/hacer/M0-fundacion.md` → `tickets/done/M0-fundacion.md`
- Create: `kb/output/2026-12-14-sesion-m0.md`

**Interfaces:**
- Consumes: `Logger`, `Config`, `ComandoSlash`, `crearCliente`, `registrarComandos`, `manejarInteraccion`.
- Produces: `registrarFalloLogin(logger: Logger, error: unknown): void`
- Produces: proceso ejecutable con `npm run dev`.

- [ ] **Step 1: Escribir el test del fallo de login**

`tests/bot/registrarFalloLogin.test.ts`:

```ts
import { afterEach, describe, expect, it, vi } from 'vitest';
import { registrarFalloLogin } from '../../src/bot/registrarFalloLogin';
import type { Logger } from '../../src/logger';

function loggerFalso(): Logger {
  return { debug: vi.fn(), info: vi.fn(), warn: vi.fn(), error: vi.fn() };
}

afterEach(() => {
  process.exitCode = 0;
});

describe('registrarFalloLogin', () => {
  it('registra solo el mensaje del error y marca el proceso como fallido', () => {
    const logger = loggerFalso();
    registrarFalloLogin(logger, new Error('token invalido'));

    expect(logger.error).toHaveBeenCalledWith('No se pudo iniciar sesión en Discord', {
      error: 'token invalido',
    });
    expect(process.exitCode).toBe(1);
  });

  it('no asume que el error sea una instancia de Error', () => {
    const logger = loggerFalso();
    registrarFalloLogin(logger, 'fallo raro');
    expect(logger.error).toHaveBeenCalledWith('No se pudo iniciar sesión en Discord', {
      error: 'desconocido',
    });
  });
});
```

- [ ] **Step 2: Ejecutar y verificar que falla**

Run: `npm test -- tests/bot/registrarFalloLogin.test.ts`
Expected: FAIL porque el módulo no existe.

- [ ] **Step 3: Implementar `src/bot/registrarFalloLogin.ts`**

```ts
import type { Logger } from '../logger';

export function registrarFalloLogin(logger: Logger, error: unknown): void {
  logger.error('No se pudo iniciar sesión en Discord', {
    error: error instanceof Error ? error.message : 'desconocido',
  });
  process.exitCode = 1;
}
```

- [ ] **Step 4: Ejecutar y verificar que pasa**

Run: `npm test -- tests/bot/registrarFalloLogin.test.ts`
Expected: PASS (2 tests).

- [ ] **Step 5: Implementar `src/index.ts`**

Comportamiento exacto:
- `import 'dotenv/config'` como primera línea.
- Cargar configuración, crear logger y cliente.
- `Map` de comandos con `comandoPing.data.name`.
- En `Events.ClientReady`: log `Bot conectado` con `usuario` y número de guilds; registrar comandos; log `Comandos registrados` con `guildId` o `global`; capturar error de registro y loguearlo sin tumbar el proceso.
- En `Events.InteractionCreate`: delegar a `manejarInteraccion` sin `await` bloqueante (`void`).
- `cliente.login(config.discordToken)` dentro de `try/catch`; en error, `registrarFalloLogin(logger, error)`.
- Si `Events.ClientReady` no existe en la versión instalada, usa `Events.Ready`; `npm run typecheck` lo confirma.
- Sin `console.log`. Sin imprimir el token.

- [ ] **Step 6: Verificar el build lógico**

Run: `npm run typecheck && npm run lint && npm test`
Expected: todo en verde.

- [ ] **Step 7: Probar la conexión real (requiere acción del dueño)**

El dueño debe:
1. Crear una aplicación en `https://discord.com/developers/applications`.
2. En **Bot**, copiar el token a `.env` como `DISCORD_TOKEN`.
3. Copiar el **Application ID** como `DISCORD_CLIENT_ID` (opcional en M0).
4. Copiar el ID de la guild de pruebas como `DISCORD_GUILD_ID`.
5. Invitar el bot con scopes `bot applications.commands` y permiso **Send Messages** (2048):
   `https://discord.com/api/oauth2/authorize?client_id=<APP_ID>&permissions=2048&scope=bot%20applications.commands`

Luego:

Run: `npm run dev`
Expected: log `Bot conectado` y `Comandos registrados`; `/ping` responde `Pong. Latencia: N ms` de forma efímera.

Si no hay token todavía, registrar el paso como pendiente en el entregable y no afirmar que la conexión está verificada.

- [ ] **Step 8: Actualizar documentación**

- `README.md`: comandos reales (`npm run dev`, `start`, `typecheck`, `test`, `lint`) y requisitos.
- `AGENTS.md` §9: reemplazar la propuesta por el stack y comandos confirmados.
- Crear `kb/output/2026-12-14-sesion-m0.md` con: qué se construyó, tests y resultados reales, comandos, evidencia del smoke test (o pendiente explícito), próximos pasos.
- Mover `tickets/hacer/M0-fundacion.md` a `tickets/done/M0-fundacion.md` y completar la evidencia de cierre.

- [ ] **Step 9: Commit final y merge**

```bash
git add src/index.ts README.md AGENTS.md kb/output/2026-12-14-sesion-m0.md tickets
git commit -m "feat: entrypoint del bot y cierre documental de M0"
git checkout main
git merge --no-ff feat/m0-fundacion
git push
```

---

## Self-Review

- **Cobertura del spec:** M0 pide repo, ramas, documentación, esqueleto, `.env`, lint + test, bot conectado y `/ping`. Cubierto por Task 1 (repo/tooling/config), Task 5 (entrypoint/docs/gate). La documentación `kb/` y `AGENTS.md` ya existen; Task 5 los actualiza con comandos reales.
- **Tipos consistentes:** `cargarConfig` → `Config`; `crearLogger` → `Logger`; `ComandoSlash` se usa igual en Tasks 3–5; `registrarComandos` y `manejarInteraccion` consumen exactamente esas firmas.
- **Review Focus cubierto:** token ausente (Task 1), login inválido (Task 5), guild/registro (Task 4), interacción no-comando (Task 4), redacción anidada (Task 2).
- **Proporción:** 5 tareas, cada una con un entregable verificable; sin código de producto que el spec no pida.
