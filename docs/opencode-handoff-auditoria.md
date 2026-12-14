# Handoff, Auditoría Integral y Guía Operativa para OpenCode (`bot_dc`)

> **Propósito:** Documento maestro autosuficiente para continuar el proyecto `bot_dc` en OpenCode tras el borrado de `idea.md` y el cierre de las decisiones arquitectónicas del dueño (2026-12-14).
> **Regla #1:** Si falta un dato que cambie arquitectura, seguridad, alcance o negocio, **pregunta al dueño antes de escribir código**. No supongas.

---

## 1. Contexto maestro del proyecto

- **Producto:** Bot de roleplay con IA en español para Discord. Interpreta múltiples personajes (PNJ) con ficha, voz, reglas y memoria; publica en personaje mediante webhook.
- **Convivencia obligatoria:** No reemplaza a **Tupperbox** (tuppers de jugadores), **UnbelievaBoat** (economía y juegos) ni **Zira** (autoroles). Los complementa.
- **Cómo dirige el proyecto el dueño:**
  - Actúa como director de producto; la IA actúa como arquitecto (propone, advierte riesgos, explica trade-offs y da una recomendación concreta antes de decidir).
  - Prioridades en orden estricto: **1) Escalabilidad, 2) Simplicidad, 3) Seguridad, 4) Legibilidad, 5) Ahorro de tokens**.
  - Separa estrictamente **Planning** (decisiones verificables) de **Desarrollo** (TDD, Clean Code, auditoría).
- **Servidor actual de Discord:**
  - Servidor joven en español (~4 usuarios activos).
  - Canales vistos: `#general`, `#memes`, `#comandos`, `#multimedia`, `#arte`, voz `General`.
  - Bots presentes: Tupperbox, UnbelievaBoat, Zira.
  - Referencias estéticas en `IMG/` (`Captura de pantalla 2026-12-14 174034.png` y `174116.png`): separadores unicode (`・`, `•`, `︒`), emojis y minúsculas. Son **solo inspiración visual**, no nombres literales a copiar.
- **Entorno local verificado:**
  - OS: Windows 11 · Node `v24.16.0` (con `node:sqlite` nativo: `DatabaseSync`, `Session`, `StatementSync`, `backup`) · npm `11.13.0` · Git `2.53.0.windows.1`.
  - Paquetes `M0` verificados en npm (`latest`): `discord.js@14.28.1`, `typescript@7.0.2`, `vitest@5.1.2`, `@biomejs/biome@2.6.11`, `tsx@4.23.16`, `dotenv@18.0.10`.
- **Regla de sincronización:** Al completar la **Fase A**, las decisiones canónicas de este documento deben quedar consolidadas en `PLANNING.md`, `AGENTS.md`, `kb/wiki/` y `tickets/`.

---

## 2. Tabla canónica única de decisiones cerradas (`D-00` a `D-18`)

> Reemplaza las 3 numeraciones contradictorias previas (`PLANNING.md`, `diseno-maestro` e `idea.md`) e incorpora las 5 decisiones aprobadas por el dueño el 2026-12-14.

| ID | Decisión cerrada | Razón y criterio técnico |
|---|---|---|
| **D-00** | Convivencia con Tupperbox, UnbelievaBoat y Zira | El bot es solo roleplay; evita duplicar economía, juegos y autoroles. |
| **D-01** | Stack **Node.js 24 + TypeScript 7 + `discord.js@14.28.1` + Vitest 5 + Biome 2 + tsx + dotenv** | Ecosistema Discord maduro, tipado estricto y reutilizable en el futuro panel web (`M7`). |
| **D-02** | **1 único webhook gestionado por canal** + `webhook.send({ username, avatarURL })` | Discord impone un límite duro de **15 webhooks por canal** (error `30007`) compartido con Tupperbox. Usar 1 webhook/personaje/canal colapsa; editar el avatar en cada turno genera rate limits y carreras. |
| **D-03** | **Avatares en `assets/personajes/` servidos vía URL HTTPS pública estable (`ASSETS_BASE_URL`)** | `webhook.send({ avatarURL })` solo acepta HTTP(S) pública (no `Buffer` local ni base64). Se sirven desde GitHub Pages o Cloudflare R2; nunca URLs firmadas crudas de adjuntos de Discord porque caducan (`ex`/`is`/`hm`). |
| **D-04** | **UX dinámica sin doble escritura (aprobada para propuesta #3)** | **Flujo principal con Tupperbox:** `MessageContextMenuCommand` (*"Responder como PNJ"*) sobre el mensaje del tupper. Verificado en Discord API Docs: entrega `targetMessage.content` y `targetMessage.author.username` **sin requerir `MESSAGE_CONTENT`** y aporta el ID real confiable vía `interaction.user.id`. Si hay 1 PNJ activo en el canal responde directo; si hay varios, abre `StringSelectMenu` efímero de 1 clic.<br>**Flujo secundario:** `/rol personaje:<slug> texto:<...>` (con Autocomplete si hay > 25 personajes).<br>**Opcional `M3+`:** mención `@Bot` en hilos dedicados (para usuarios directos, no tuppers). |
| **D-05** | **Separación estricta de privacidad de memoria (aprobada para propuesta #2)** | En **canales compartidos**, solo se inyecta la memoria de escena (`escenas` + `mensajes_escena`) y, si aplica, vínculo in-character público visible en mesa. **Jamás** se mezcla memoria privada en una salida pública por webhook ni en `escenas.resumen`. La **capa privada real (`memorias_personales`)** solo participa en hilos privados, DM o respuestas efímeras. |
| **D-06** | Fichas de personaje y config de servidor en **YAML versionado + Zod**, detrás de interfaces/puertos | Editar sin tocar código y mantener los casos de uso desacoplados (`RepositorioPersonajes`, `RepositorioConfigGuild`) para migrar a multi-servidor en `M7`. |
| **D-07** | **SQLite local con `node:sqlite` nativo** y **1 conexión persistente por proceso** | Cero compilación C++ en Windows. Configurado con `PRAGMA journal_mode = WAL`, `synchronous = NORMAL`, `busy_timeout = 5000`, `foreign_keys = ON`, tablas `STRICT`, índices explícitos, tabla de cuotas y respaldo seguro (`DatabaseSync`/`backup()`). |
| **D-08** | **Proveedores LLM gratuitos: Gemini Free Tier (primario) + OpenRouter `:free` (fallback)** | Timeout estricto (10–12 s), circuit-breaker tras `429`, cuota persistente por usuario y global del servidor. Aviso explícito al usuario de que los tiers gratuitos pueden retener/entrenar con prompts (prohibido enviar PII real). |
| **D-09** | Identidad de persona siempre por `interaction.user.id` | Los webhooks de Tupperbox no exponen el ID real del jugador y el nombre es falsificable. El nombre de tupper solo es estético. |
| **D-10** | Seguridad de IA adelantada a `M3/M4`; `M5` para red-team y políticas | Desde `M3/M4`: system prompt inmutable, datos no confiables delimitados en rol `user` (nunca `system`), tope de longitud/ítems en `hechos_importantes`, sanitización en resumidor, filtro anti-fuga, rate limits persistentes y lock en memoria por `(guild_id, canal_id, personaje_id)`. |
| **D-11** | ACK < 3 s mediante `deferReply({ flags: MessageFlags.Ephemeral })` | Los LLMs gratuitos tardan 3–15 s. Se acusa recibo en < 500 ms, se publica por webhook y se cierra con `deleteReply()` (o `editReply` si hay error). |
| **D-12** | Retención de `mensajes_escena` a 30 días + resumen periódico | `hechos_importantes` persiste hasta que el usuario lo borre con `/memoria`. |
| **D-13** | Personajes creados por el dueño en v1 (`propietario_id NULL`) | El esquema admite `propietario_id` para escalar a personajes de jugadores sin migrar tablas. |
| **D-14** | Narrativa libre, sin dados ni atributos en v1 | Menos esquema y código; los dados entran después solo si se piden. |
| **D-15** | Guild de pruebas separada + permisos mínimos | `M0` solo `Guilds` (`View Channel` + `Send Messages`). En `M1`, `Manage Channels` y `Manage Roles` se otorgan **temporalmente** para ejecutar el script con `dry-run` + snapshot JSON y se revocan después. |
| **D-16** | Sin self-bot y sin MCP de Discord en `M0–M4` | La API vía `discord.js` + scripts deterministas evita baneo, ahorra tokens y es reproducible. |
| **D-17** | Pipeline documental `kb/` (`raw → wiki → output`) y flujo `tickets/` (`backlog → hacer → done`) | Memoria viva auditada antes y después de cada fase. |
| **D-18** | Historial Git (`d3cf615` con PII en `idea.md` ya borrado) | El dueño aprobó diferir la limpieza del historial hasta antes de abrir el repositorio al público. |

---

## 3. Hallazgos de auditoría (evidencia `archivo:línea`)

### 3.1 Bloqueantes técnicos y de seguridad detectados

| Sev. | Hallazgo | Evidencia verificada | Corrección requerida |
|---|---|---|---|
| **Crítica** | Contradicción avatares locales vs `webhook.send()` | `PLANNING.md:130`, `kb/output/2026-12-14-diseno-maestro-bot-rol.md:84,162` vs `kb/wiki/errores-conocidos.md:20` | Aplicar **D-02** y **D-03** (1 webhook/canal + `ASSETS_BASE_URL` HTTPS). |
| **Crítica** | Fuga de `memorias_personales` en canales públicos (OWASP LLM02) | `kb/output/2026-12-14-diseno-maestro-bot-rol.md:79,91-96,123-136`, `AGENTS.md:30` | Aplicar **D-05** (separar escena pública vs memoria privada en DM/hilo/efímero). |
| **Crítica** | Stored Prompt Injection en `hechos_importantes` y `resumen` + `M5` tardía | `kb/output/2026-12-14-diseno-maestro-bot-rol.md:132,140`, `PLANNING.md:97-99,103` | Aplicar **D-10** (defensas desde `M3/M4`). |
| **Crítica** | Timeout de 3 s en `/rol` sin `deferReply` y errores mudos | `docs/plantilla-requisitos.md:51`, `kb/output/2026-12-14-diseno-maestro-bot-rol.md:87-96`, `docs/superpowers/plans/2026-12-14-m0-fundacion.md:536-540` | Aplicar **D-11** + reply efímero en `manejarInteraccion.ts` si `!replied && !deferred`. |
| **Alta** | `biome.json` incluye `"*.md"` (falla `npm run lint` en Biome 2.6.11) | `docs/superpowers/plans/2026-12-14-m0-fundacion.md:114` | Quitar `"*.md"` y añadir `"vitest.config.ts"`. |
| **Alta** | `@types/node` con `^`, faltan carpetas/scripts y sin automatizar legibilidad | `docs/superpowers/plans/2026-12-14-m0-fundacion.md:60-68,76` vs `tickets/hacer/M0-fundacion.md:16,20`, `AGENTS.md:37,139` | Fijar versión exacta, crear `config/.gitkeep` y `datos/.gitkeep`, agregar `tests/calidad/legibilidad.test.ts`. |
| **Alta** | `redactar()` en `logger.ts` no filtra strings con secretos ni `Error`/`BigInt`/ciclos | `docs/superpowers/plans/2026-12-14-m0-fundacion.md:284-290` | Redactar patrones en strings (token Discord, webhook URL, `Bearer`, `?key=`), serializar `Error`, convertir `BigInt`, usar `WeakSet` para ciclos. |
| **Alta** | `src/index.ts` registra comandos en cada recarga y no usa `.once` | `docs/superpowers/plans/2026-12-14-m0-fundacion.md:639` | Usar `cliente.once(Events.ClientReady, ...)` y mover registro a `npm run deploy:commands`. |
| **Media** | `errores-conocidos.md` cita límite de 10 webhooks y antipatrón de conexiones SQLite | `kb/wiki/errores-conocidos.md:20,29` | Corregir a **15 webhooks** y **1 conexión persistente por proceso** en SQLite WAL. |
| **Media** | Límites de Discord sin especificar: 2000 chars, `username`, autocomplete | `kb/output/2026-12-14-diseno-maestro-bot-rol.md:87-96` | Documentar chunking ≤ 2000 chars, `username` 1–80 sin `discord`/`clyde`, Autocomplete > 25 personajes. |

### 3.2 Inconsistencias documentales a corregir en Fase A

- **Numeraciones incompatibles:** `PLANNING.md:122-138` (`D-01..D-14`) vs `kb/output/2026-12-14-diseno-maestro-bot-rol.md:68-85` (`D-00..D-15`).
- **Estados contradictorios:**
  - `AGENTS.md:4,154-156` sigue hablando de "propuesta pendiente" y Python.
  - `PLANNING.md:3,116` dice "diseño en revisión" y "Confirmar Node/TS vs Python antes de M0", aunque `:44,123` lo dan por cerrado.
  - `kb/wiki/INDEX.md:4` dice "diseño maestro aprobado" pero `:15` dice "Próximo paso: aprobar el diseño maestro y elegir el stack definitivo".
  - `kb/output/2026-12-14-diseno-maestro-bot-rol.md:3` dice `estado: final` pero `:11` dice `(borrador para aprobación)`.
  - `README.md:5,19,52` y `tickets/hacer/M0-fundacion.md:6,14,31,38` siguen mencionando Python/pytest y la referencia al ya borrado `idea.md`.
- **Enlaces rotos y carpetas ausentes:** `kb/wiki/INDEX.md:8,10` y `kb/wiki/errores-conocidos.md:53` enlazan `[[wiki/arquitectura-bot-rol]]` y `[[wiki/reglas-prompting]]` (no existen). `kb/raw/` está vacía; `tickets/backlog/` y `tickets/done/` no existen.
- **Regla contradictoria de parámetros:** `AGENTS.md:37` dice `≤ 4 parámetros` mientras `.agents/skills/clean-code/SKILL.md:15` exige `max 3 arguments`. Unificar en **`≤ 3` parámetros (o un objeto de opciones tipado)**.

---

## 4. Auditoría y plan de limpieza de `.agents/skills/` (25 skills)

| Acción | Skills | Evidencia / Justificación exacta |
|---|---|---|
| **Mantener (5 activas)** | `sqlite-best-practices`, `secrets-audit`, `owasp-audit`, `grilling`, `handoff` | Limpias, útiles para `M0–M5` (`secrets-audit` incluso cubre webhooks de Discord en `SKILL.md:187,197`). Alinear `handoff` con `kb/output/`. |
| **Reservar para `M5/M7` (2)** | `api-audit`, `design-taste-frontend` | Limpias; `api-audit` útil en webhooks (`M5`) y API (`M7`); `design-taste-frontend` para el panel web (`M7`). Mover a `.agents/skills/_reservadas-m7/` o marcar en `AGENTS.md`. |
| **Limpiar / adaptar (8)** | `clean-code` (`L14-15`), `prompt-craft` (`L3,7,68-127,130,161,163`), `error-memory-guard` (`L3,16,18`), `replay-learnings` (`L8,12`), `llm-security` (`L14,29,32,35,38-39`), `to-spec` (`L9`), `to-tickets` (`L11,60,62`), `implement` (`L11,15`) | Contaminadas con `STD Agent`, `Neon`, `Odoo JSON-RPC`, `Pino Caribe`, `Maturín`, `WhatsApp`, `Google AI Studio`, `pytest`, `ruff`, `Pydantic`, `RIF`, carácter chino `文案`, o rutas externas (`/setup-matt-pocock-skills`, `.scratch/`, `tdd`, `code-review`). |
| **Eliminar o archivar (10)** | `fastapi-python`, `python-testing-patterns`, `python-performance-optimization`, `webapp-testing`, `rag-implementation`, `hybrid-search-implementation`, `ui-ux-pro-max`, `grill-me`, `implement-spec`, `frontend-design` | 4 de Python (descartado), 2 RAG vectorial (no aplican a `M4`), `ui-ux-pro-max` rota (faltan `scripts/`, `data/`, `references/`), `grill-me` (wrapper de 7 líneas a `grilling`), `implement-spec` (multi-worktree incompatible con 1 rama/fase), `frontend-design` (cubierta por `design-taste-frontend`). |
| **Crear nuevas (4)** | `typescript-vitest-biome`, `discordjs-bot-patterns`, `yaml-zod-config`, `roleplay-llm-prompting` | Cubren el stack real (`Node 24 + TS 7 + Vitest 5 + Biome 2`), patrones Discord (`MessageContextMenuCommand`, `deferReply`, 1 webhook/canal, `dry-run`), validación YAML+Zod y prompting/red-team de roleplay. |

- **Además en `AGENTS.md` §2:** actualizar la lista de skills para que coincida exactamente con las que queden instaladas (eliminando las 5 referencias a skills inexistentes en `.agents/skills/`, o creando una skill ligera `tdd-gate`).

---

## 5. Flujo técnico corregido y hoja de ruta (`M0 → M7`)

```mermaid
flowchart TD
  A1["Jugador: clic derecho -> Responder como PNJ (tupper)"] --> B["Validar canal, PNJ activo y cuota en SQLite"]
  A2["Jugador: /rol personaje texto"] --> B
  B -->|Rechazado| R["Reply efimero explicando limite o regla"]
  B -->|Permitido| C["deferReply efimero (< 3 s)"]
  C --> D["Si hay >1 PNJ sin slug: StringSelectMenu efimero 1 clic"]
  D --> E["Lock en memoria por guild + canal + personaje"]
  E --> F["Leer ficha YAML/Zod + escena (sin memoria privada en canal publico)"]
  F --> G["Prompt defensivo: system inmutable + datos delimitados en user"]
  G --> H["Adaptador LLM: Gemini Free (timeout 12 s) -> Fallback OpenRouter"]
  H -->|Fallo / 429| E1["Circuit-breaker + editReply efimero sin stack trace"]
  H -->|OK| I["Filtro anti-fuga + chunking <= 2000 chars"]
  I --> J["Webhook unico del canal (username + avatarURL HTTPS)"]
  J --> K["deleteReply() + persistir turno en node:sqlite y resumir si crece"]
```

### Hoja de ruta ajustada (`M0 → M7`)
- **`M0` (Fundación):** Bot conectado, `/ping`, `logger` endurecido, `deploy:commands`, test automatizado de legibilidad + `npm run typecheck && npm run lint && npm test`.
- **`M1` (Estructura del servidor):** Categorías/canales decorados (inspirados en `IMG/`), roles y permisos con script idempotente, `dry-run` obligatorio, snapshot JSON previo/posterior, permisos temporales (`Manage Channels`/`Manage Roles`) revocados al terminar.
- **`M2` (Personajes):** Fichas YAML + Zod (`username` 1–80 chars sin `discord`/`clyde`), puertos (`RepositorioPersonajes`), `assets/personajes/` + `ASSETS_BASE_URL`, comandos `/personaje`.
- **`M3` (Motor IA + Seguridad base):** `MessageContextMenuCommand` (*"Responder como PNJ"*) + `/rol`, `deferReply`, 1 webhook/canal, adaptador **Gemini → OpenRouter**, **delimitación anti-injection + filtro de salida + cuota persistente SQLite + lock por escena** (adelantados desde `M5`).
- **`M4` (Memoria):** `node:sqlite` (`WAL`, `STRICT`, 1 conexión/proceso), poda 30 días, separación estricta canal público vs memoria privada (DM/hilo/efímero), `/memoria`, backup con `backup()`.
- **`M5` (Auditoría y moderación):** Red-team completo de roleplay, política SFW/NSFW, `owasp-audit`, `secrets-audit`, `npm audit`, cero PII en logs.
- **`M6` (Extras):** Guías reproducibles de Tupperbox, UnbelievaBoat y Zira.
- **`M7` (Escala):** Multi-servidor, PostgreSQL detrás de las interfaces de `M2–M4`, panel web (reactivando `design-taste-frontend` y `api-audit`), Docker y despliegue 24/7 en VPS con disco persistente (evitando PaaS de disco efímero).

---

## 6. Instrucciones exactas por fase para OpenCode

> Regla operativa en cada sesión de OpenCode: **1)** leer `AGENTS.md`, `kb/wiki/INDEX.md`, `kb/wiki/errores-conocidos.md` y el último `kb/output/`; **2)** trabajar en rama propia (`chore/...` o `feat/...`), nunca en `main`; **3)** no reportar "verde" sin salida literal de comandos; **4)** cerrar DoD (`kb/raw/`, `kb/output/`, `kb/wiki/`, `tickets/done/`).

### FASE A — Higiene documental y adaptación de skills (`chore/higiene-docs-skills`)

```text
ROL: Eres el arquitecto documental y curador de skills de bot_dc (bot de roleplay en Discord con Node 24 + TypeScript).
CONTEXTO:
- Rama base: main (el archivo idea.md fue borrado del working tree; este documento docs/opencode-handoff-auditoria.md contiene las decisiones cerradas D-00..D-18 y los hallazgos verificados).
- Archivos a alinear: AGENTS.md, PLANNING.md, README.md, kb/, tickets/, docs/superpowers/plans/2026-12-14-m0-fundacion.md y .agents/skills/.

OBJETIVO: Dejar la documentación del repositorio 100 % coherente con D-00..D-18, resolver enlaces rotos y carpetas faltantes, y depurar/adaptar .agents/skills/ al stack real Node 24 + TypeScript + discord.js + SQLite + Vitest + Biome.

ENTREGABLE: Rama chore/higiene-docs-skills lista para revisión (sin código en src/ ni tests/), con commit limpio que incluya el borrado de idea.md.

RESTRICCIONES:
- MUST: crear y trabajar exclusivamente en la rama chore/higiene-docs-skills.
- MUST: incorporar las decisiones D-00..D-18 de docs/opencode-handoff-auditoria.md §2 en PLANNING.md y kb/output/2026-12-14-diseno-maestro-bot-rol.md, eliminando contradicciones de estado (Python vs Node, aprobado vs pendiente).
- MUST: actualizar README.md (quitar referencia a idea.md:19 y estado de stack abierto) y tickets/hacer/M0-fundacion.md (alinear con Node 24, Vitest, Biome, typecheck y carpetas reales).
- MUST: crear kb/raw/2026-12-14-auditoria-inicial.md, kb/wiki/arquitectura-bot-rol.md, kb/wiki/reglas-prompting.md, tickets/backlog/.gitkeep y tickets/done/.gitkeep; actualizar kb/wiki/INDEX.md y corregir kb/wiki/errores-conocidos.md #5 (15 webhooks/canal) y #11 (1 conexión persistente por proceso en SQLite WAL).
- MUST: limpiar toda referencia de STD Agent / Python / Odoo / WhatsApp / Pino Caribe / Maturín / RIF / Google AI Studio / carácter "文案" en clean-code, prompt-craft, error-memory-guard, replay-learnings, llm-security, to-spec, to-tickets e implement; unificar regla de parámetros a <= 3 (o un objeto de opciones tipado) entre AGENTS.md §3 y clean-code.
- MUST: eliminar o mover fuera de uso activo las 10 skills sobrantes/rotas listadas en docs/opencode-handoff-auditoria.md §4 (fastapi-python, python-testing-patterns, python-performance-optimization, webapp-testing, rag-implementation, hybrid-search-implementation, ui-ux-pro-max, grill-me, implement-spec, frontend-design) y crear las 4 skills faltantes (typescript-vitest-biome, discordjs-bot-patterns, yaml-zod-config, roleplay-llm-prompting).
- MUST: actualizar AGENTS.md §2 para listar exactamente las skills vigentes y añadir a docs/superpowers/plans/2026-12-14-m0-fundacion.md los 6 endurecimientos de la Fase B.
- MUST NOT: crear archivos en src/ o tests/, instalar node_modules ni tocar el historial de commits previos (D-18).

FORMATO: Reporte en español con lista exacta de archivos creados/modificados/eliminados y salida literal de los comandos de verificación.

CRITERIOS DE ACEPTACIÓN:
1. Búsqueda de "STD Agent|Pino Caribe|Maturín|Odoo|pytest|ruff|WhatsApp|Google AI Studio|Pydantic|volumen_m3|idea\.md" en .agents/skills/, AGENTS.md, PLANNING.md, README.md, kb/ y tickets/ devuelve 0 coincidencias (salvo menciones explícitas de historial si están justificadas en kb/raw/).
2. Todos los enlaces [[wiki/...]] en kb/wiki/INDEX.md y kb/wiki/errores-conocidos.md apuntan a archivos reales.
3. git diff --stat main...HEAD no muestra cambios fuera de docs/, kb/, tickets/, .agents/skills/, AGENTS.md, PLANNING.md, README.md e idea.md.

INCERTIDUMBRE: si necesitas decidir si api-audit y design-taste-frontend se quedan marcadas para M7 o se mueven a _reservadas-m7/, pregúntalo antes de moverlas.
```

---

### FASE B — Ejecución de `M0` endurecido (`feat/m0-fundacion`)

```text
ROL: Eres el implementador principal de bot_dc en Node 24 + TypeScript estricto, trabajando con TDD y evidencia verificable.
CONTEXTO:
- Rama base: main (tras mergear chore/higiene-docs-skills).
- Ticket activo: tickets/hacer/M0-fundacion.md.
- Plan base: docs/superpowers/plans/2026-12-14-m0-fundacion.md.
- Referencias obligatorias: AGENTS.md, kb/wiki/INDEX.md, kb/wiki/errores-conocidos.md y docs/opencode-handoff-auditoria.md §3.1.

OBJETIVO: Implementar y verificar el esqueleto ejecutable del bot en la rama feat/m0-fundacion (configuración validada, logger endurecido, comando /ping, cliente Discord, deploy de comandos y entrypoint) cumpliendo el gate técnico y el cierre DoD.

ENTREGABLE: Rama feat/m0-fundacion con código en src/, tests en tests/, gate en verde y cierre documental de M0 (sin mergear a main antes de la auditoría de Fase D).

RESTRICCIONES:
- MUST: crear y trabajar exclusivamente en feat/m0-fundacion; seguir ciclo TDD (test rojo -> implementación mínima -> verde) en cada tarea.
- MUST: aplicar los 6 endurecimientos obligatorios sobre el plan de M0:
  1. biome.json: quitar "*.md" de includes y añadir "vitest.config.ts".
  2. package.json: fijar "@types/node" con versión exacta (sin ^), crear config/.gitkeep y datos/.gitkeep, y exponer scripts dev, start, deploy:commands, typecheck, test, lint, format.
  3. src/logger.ts: redactar claves exactas y compuestas sensibles (*token*, *secret*, *key*, authorization, cookie) respetando métricas como tokens_entrada; redactar dentro de strings patrones de token Discord, URLs de webhook, Bearer y ?key=; serializar Error (name, message), BigInt a string y evitar ciclos con WeakSet.
  4. src/bot/manejarInteraccion.ts: ante fallo de comando, además de loguear sin propagar, enviar un reply efímero genérico si !interaccion.replied && !interaccion.deferred (protegido con try/catch).
  5. src/index.ts + src/bot/deployComandos.ts: usar cliente.once(Events.ClientReady, ...) y separar el registro de comandos slash a npm run deploy:commands para no saturar la API en cada recarga de tsx watch.
  6. Añadir tests/calidad/legibilidad.test.ts que valide cero console.log en src/ y el límite de líneas por función de AGENTS.md §3.
- MUST: pegar la salida literal de cada comando ejecutado; prohibido decir "verde" sin evidencia.
- MUST NOT: activar intents privilegiados (MessageContent o GuildMembers), versionar .env ni inventar resultados del smoke test en Discord si no hay credenciales configuradas.

FORMATO: Reporte en español con: qué cambió, por qué así, tabla Comando -> Resultado literal, estado del smoke test (ejecutado o pendiente) y archivos de cierre DoD.

CRITERIOS DE ACEPTACIÓN:
1. npm run typecheck && npm run lint && npm test termina con código 0, sin errores ni warnings.
2. git status no incluye .env ni archivos *.db.
3. Existen kb/raw/2026-12-14-sesion-m0.md, kb/output/2026-12-14-sesion-m0.md y tickets/done/M0-fundacion.md completos.

INCERTIDUMBRE: si falta DISCORD_TOKEN o DISCORD_GUILD_ID en .env para el smoke test en vivo, completa y verifica todo lo local, marca el smoke test como "pendiente de token del dueño" en el entregable y no inventes un token.
```

---

### FASE C — Planning de `M1` (`docs/requisitos-m1.md`, sin código)

```text
ROL: Eres el arquitecto de servidor Discord de bot_dc conduciendo una sesión breve de planificación con el dueño usando .agents/skills/grilling/SKILL.md.
CONTEXTO:
- M0 ya está cerrado y mergeado en main.
- Siguiente fase: M1 (Estructura del servidor: categorías/canales decorados, roles, permisos, YAML, dry-run + snapshot JSON).
- Referencias visuales en IMG/ y reglas D-00, D-15 de docs/opencode-handoff-auditoria.md §2.

OBJETIVO: Definir y aprobar con el dueño la estructura exacta de categorías, canales decorados (inspirados en IMG/, sin copiar nombres literales), roles base y permisos para M1 antes de escribir código.

ENTREGABLE: docs/requisitos-m1.md aprobado y ticket tickets/hacer/M1-estructura-servidor.md listo (sin código en src/ ni cambios en Discord real).

RESTRICCIONES:
- MUST: proponer un mapa concreto de categorías, canales y roles adaptado a rol + convivencia con Tupperbox/UnbelievaBoat/Zira, explicando trade-offs.
- MUST: detallar cómo se otorgarán temporalmente Manage Channels y Manage Roles solo para ejecutar el script de M1 (con dry-run y snapshot JSON obligatorio) y cómo se revocan después (D-15).
- SHOULD: resolver todas las preguntas en 1-2 rondas agrupadas.
- MUST NOT: tocar código en src/, ejecutar cambios contra Discord real ni suponer nombres de canales sin aprobación del dueño.

FORMATO: Español, conciso, tablas de categorías/canales/roles y preguntas numeradas para aprobación rápida.

CRITERIOS DE ACEPTACIÓN:
1. docs/requisitos-m1.md sigue docs/plantilla-requisitos.md con requisitos MUST verificables y aprobación explícita del dueño.
2. tickets/hacer/M1-estructura-servidor.md creado con alcance, fuera de alcance y criterios de aceptación.

INCERTIDUMBRE: si el dueño quiere conservar o fusionar canales ya existentes (#general, #memes, #comandos, #multimedia, #arte), pregunta qué se conserva y qué se archiva antes de diseñar el YAML.
```

---

### FASE D — Auditoría pre-merge reutilizable (`M0–M7`)

```text
ROL: Eres el revisor independiente de código, seguridad y calidad de bot_dc antes de cualquier merge a main.
CONTEXTO:
- Rama bajo revisión: <NOMBRE_DE_RAMA> comparada contra main.
- Ticket asociado: <RUTA_DEL_TICKET>.
- Reglas aplicables: AGENTS.md (§3, §5, §7, §8), kb/wiki/errores-conocidos.md y las skills clean-code, secrets-audit, owasp-audit y llm-security (cuando toque IA).

OBJETIVO: Auditar el diff completo contra main para emitir un veredicto verificable previo a git merge --no-ff.

ENTREGABLE: Dictamen auditable con hallazgos por severidad y evidencia exacta archivo:línea.

RESTRICCIONES:
- MUST: ejecutar y pegar salida literal de: git diff --stat main...HEAD, npm run typecheck, npm run lint, npm test y npm audit --omit=dev (si cambió package-lock.json).
- MUST: evaluar los 3 sub-tests de AGENTS.md §3 (funcionalidad/casos borde, seguridad/secretos/aislamiento, legibilidad humana) y el Definition of Done de AGENTS.md §8.
- MUST: inspeccionar el diff buscando secretos, PII en logs, SQL sin parametrizar, fuga entre memoria pública y privada, o interacciones Discord sin manejo de timeout/error.
- MUST NOT: editar archivos ni hacer merge si hay hallazgos Críticos o Altos; tampoco aprobar por inferencia sin salida real de comandos.

FORMATO:
1. Veredicto en 1 línea: APROBADO | APROBADO CON CAMBIOS | RECHAZADO.
2. Tabla de hallazgos (Severidad | Archivo:línea | Evidencia | Corrección requerida).
3. Tabla de verificación (Comando | Resultado literal).
4. Checklist DoD de AGENTS.md §8.

CRITERIOS DE ACEPTACIÓN:
1. Cada hallazgo cita archivo y línea verificados en el diff actual.
2. Ningún punto queda marcado como aprobado sin evidencia literal del comando correspondiente.

INCERTIDUMBRE: si el smoke test manual en Discord no se ejecutó por falta de token, repórtalo explícitamente para que el dueño decida si acepta el merge condicional o exige prueba en vivo primero.
```

---

## 7. Comandos cortos para copiar y pegar en OpenCode

> Usa estos disparadores breves en cada turno de OpenCode; cada uno apunta directamente al bloque completo de la sección 6.

- **Arrancar Fase A (Higiene docs + skills):**
  > `Lee docs/opencode-handoff-auditoria.md completo y ejecuta exactamente la "FASE A — Higiene documental y adaptación de skills (chore/higiene-docs-skills)" de la sección 6. No escribas código en src/ ni tests/. Reporta con la salida literal de los comandos de verificación.`

- **Arrancar Fase B (Implementar M0 endurecido):**
  > `Lee AGENTS.md, kb/wiki/INDEX.md, kb/wiki/errores-conocidos.md y docs/opencode-handoff-auditoria.md. Ejecuta exactamente la "FASE B — Ejecución de M0 endurecido (feat/m0-fundacion)" de la sección 6 siguiendo TDD y pega las salidas reales del gate.`

- **Arrancar Fase C (Planning de M1 con el dueño):**
  > `Lee docs/opencode-handoff-auditoria.md y .agents/skills/grilling/SKILL.md. Ejecuta la "FASE C — Planning de M1 (docs/requisitos-m1.md, sin código)" de la sección 6. Hazme las preguntas agrupadas antes de crear archivos finales.`

- **Auditar cualquier rama antes de merge a `main`:**
  > `Lee AGENTS.md y docs/opencode-handoff-auditoria.md. Ejecuta la "FASE D — Auditoría pre-merge reutilizable" de la sección 6 sobre la rama actual contra main y entrega el veredicto con evidencias.`
