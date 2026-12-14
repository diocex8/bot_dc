# Bot de Rol · Discord

Bot de roleplay con IA para un servidor de Discord en español. Convive con **Tupperbox** (personajes), **UnbelievaBoat** (economía) y **Zira** (roles): no los reemplaza.

> **Estado:** `M0` y `M1` completados y verificados (49 tests, `typecheck`, `lint` y `npm audit` en verde; `M0` probado en vivo con `NPR#9910`; `M1` listo para aplicar con `server:dry-run` y `server:apply`). Siguiente fase: `M2` (personajes).

## Qué hace (objetivo)

- Responde **en personaje** con nombre y avatar propios, mediante un webhook del canal.
- Varios personajes con ficha, reglas y personalidad editables sin tocar código.
- Memoria de escena compartida y capa privada por jugador, acotada y borrable.
- Solo responde cuando se le invoca; cuotas y límites de coste.
- Servidor ordenado: categorías, canales decorados, roles y permisos coherentes.

## Stack

Node.js 24 · TypeScript 7.0.2 · `discord.js` 14.28.1 · `node:sqlite` · Vitest 5.1.2 · Biome 2.6.11 · tsx 4.23.16 · dotenv 18.0.10.

## Documentación

| Archivo | Para qué |
|---|---|
| `AGENTS.md` | Reglas de trabajo, código, prompting, git, seguridad y Definition of Done |
| `.opencode/rules.md` | Copia operativa de las reglas para OpenCode |
| `PLANNING.md` | Visión, stack, arquitectura, fases y decisiones `D-00..D-18` |
| `kb/README.md` | Cómo funciona la base de conocimiento (`raw → wiki → output`) |
| `kb/wiki/INDEX.md` | Punto de entrada al conocimiento validado |
| `kb/wiki/arquitectura-bot-rol.md` | Arquitectura, capas, webhooks, memoria y camino a `M7` |
| `kb/wiki/reglas-prompting.md` | Reglas de prompting para el bot y para los agentes |
| `kb/wiki/errores-conocidos.md` | Errores que no se deben repetir |
| `docs/opencode-handoff-auditoria.md` | Handoff maestro y fases A–D |
| `docs/plantilla-requisitos.md` | Plantilla obligatoria antes de cada módulo |
| `tickets/` | Flujo `backlog → hacer → done` |

## Estructura

```
bot_dc/
├── AGENTS.md
├── PLANNING.md
├── .opencode/       # reglas operativas para OpenCode
├── docs/            # requisitos, handoff y planes
├── kb/              # base de conocimiento
├── tickets/         # flujo de trabajo
├── config/          # canales, roles y personajes (YAML)  [M1/M2]
├── datos/           # base SQLite local, fuera de git       [M4]
├── assets/          # avatares de personajes               [M2]
├── src/             # código del bot                       [M0]
└── tests/           # pruebas                              [M0]
```

## Flujo de trabajo

1. Leer `AGENTS.md`, `kb/wiki/INDEX.md` y `kb/wiki/errores-conocidos.md`.
2. Crear rama (`feature/mX-tema`, `fix/tema` o `chore/tema`), nunca trabajar en `main`.
3. Escribir requisito y tests antes del código.
4. Gate: `npm run typecheck && npm run lint && npm test` + revisión de legibilidad + documentación.
5. Merge a `main` solo con auditoría pre-merge y todo en verde.

## Puesta en marcha

Requisitos: **Node.js 24** y una aplicación de Discord con su bot token en `.env`.

```bash
npm install
cp .env.example .env    # rellenar DISCORD_TOKEN y DISCORD_GUILD_ID
npm run deploy:commands
npm run dev
```

Comandos verificados en `M0` y `M1`: `dev`, `start`, `deploy:commands`, `server:snapshot`, `server:dry-run`, `server:apply`, `typecheck`, `test`, `lint`, `format`.

## Licencia

Privado. Todos los derechos reservados.
