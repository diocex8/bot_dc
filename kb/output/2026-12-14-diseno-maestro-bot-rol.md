---
tipo: output
estado: final
tema: [discord, rol, arquitectura, planificacion]
fuente: "Sesión de diseño 2026-12-14 con el dueño; consolidado con D-00..D-18"
creado: 2026-12-14
validado: 2026-12-14
formato: "markdown-auditable-v1"
---

# Diseño maestro — Bot de Rol para Discord (aprobado)

> **Resumen:** bot de roleplay con IA, convive con Tupperbox/UnbelievaBoat/Zira, responde en personaje mediante un webhook por canal y separa memoria de escena pública de memoria privada por jugador.
> **Estado:** aprobado. Las decisiones `D-00..D-18` de §7 son la única numeración canónica del proyecto; `PLANNING.md` §7 replica la misma tabla.

## 1. Intención y porqué

El servidor es joven (unos 4 usuarios en línea, canales básicos). El dueño quiere una experiencia de roleplay viva: personajes con personalidad, reglas y memoria, sin reemplazar las herramientas que ya funcionan. El bot debe ser simple de mantener, barato de operar y seguro frente a abuso.

## 2. Objetivos

- Responder en personaje con IA, con nombre y avatar propios.
- Permitir varios personajes, editables sin tocar código.
- Recordar el contexto de la escena y, por separado, el vínculo privado de cada jugador con cada personaje.
- Controlar coste y abuso (solo responde a invocaciones, cuotas y límites).
- Convivir con Tupperbox, UnbelievaBoat y Zira.
- Dejar el servidor ordenado, decorado y con permisos coherentes.

## 3. No-goals

- Economía y juegos propios (los cubre UnbelievaBoat).
- Autoroles propios (los cubre Zira).
- Multi-servidor, panel web y PostgreSQL en la primera versión.

## 4. Anti-goals

- Bot que responde a todo sin ser invocado.
- Personajes hardcodeados.
- Microservicios para 4 personas.
- Bot que revela su prompt o abandona el personaje por una orden del usuario.
- Bot que publica memoria privada de un jugador en un canal compartido.

## 5. Restricciones

- Windows 11; Node `v24.16.0` con `node:sqlite` nativo; npm `11.13.0`; Git `2.53.0.windows.1`.
- Repositorio remoto `diocex8/bot_dc`.
- Nunca trabajar en `main`; una rama por tarea (`feature/`, `fix/`, `chore/`).
- Documentación y tests antes de merge.
- Nada de secretos, IDs de canales/roles ni personajes en el código.
- Stack cerrado por `D-01`: Node 24 + TypeScript 7 + `discord.js` 14.28.1 + `node:sqlite` + Vitest 5 + Biome 2.

## 6. Enfoques considerados

### A. Personaje por webhook + interacciones slash y de contexto (elegido)
- **Cómo:** el jugador responde sobre el mensaje de su tupper con el context menu "Responder como PNJ" o usa `/rol personaje:<slug> texto:<...>`; el LLM genera la respuesta y se publica por el webhook del canal con el nombre y avatar del PNJ.
- **Ventajas:** inmersión real, un solo proceso, reutiliza la mecánica de Tupperbox, deja la puerta abierta a multi-servidor.
- **Costes:** permisos de webhook, caché de webhooks, decidir la fuente de verdad de cada personaje.

### B. Bot que responde como sí mismo (embeds)
- **Ventajas:** más simple, sin webhooks.
- **Costes:** rompe la inmersión; la respuesta aparece como "Bot".
- **Descartado:** no cumple la experiencia pedida.

### C. Plataforma multi-servidor con panel web
- **Ventajas:** escalable comercialmente.
- **Costes:** Postgres, colas, dashboard, autenticación, mucho más código.
- **Descartado por ahora:** sobrearquitectura para el tamaño actual. Es la fase `M7`.

## 7. Decisiones cerradas (`D-00` a `D-18`)

| ID | Decisión cerrada | Razón y criterio técnico |
|---|---|---|
| **D-00** | Convivencia con Tupperbox, UnbelievaBoat y Zira | El bot es solo roleplay; evita duplicar economía, juegos y autoroles. |
| **D-01** | Stack **Node.js 24 + TypeScript 7 + `discord.js@14.28.1` + Vitest 5 + Biome 2 + tsx + dotenv** | Ecosistema Discord maduro, tipado estricto y reutilizable en el panel web de `M7`. |
| **D-02** | **1 único webhook gestionado por canal** + `webhook.send({ username, avatarURL })` | Discord impone un límite duro de **15 webhooks por canal** (error `30007`) compartido con Tupperbox. Un webhook por personaje y canal colapsa; editar el avatar en cada turno genera rate limits y carreras. |
| **D-03** | **Avatares en `assets/personajes/` servidos vía URL HTTPS pública estable (`ASSETS_BASE_URL`)** | `webhook.send({ avatarURL })` solo acepta HTTP(S) pública, no `Buffer` local ni `base64`. Se sirven desde GitHub Pages o Cloudflare R2; nunca URLs firmadas de adjuntos de Discord porque caducan. |
| **D-04** | **UX dinámica sin doble escritura:** `MessageContextMenuCommand` "Responder como PNJ" sobre el mensaje del tupper; `/rol` como flujo secundario | El context menu entrega `targetMessage.content` y el ID real vía `interaction.user.id` sin requerir `MESSAGE_CONTENT`. Con un PNJ activo en el canal responde directo; con varios abre `StringSelectMenu` efímero de un clic. `/rol` lleva Autocomplete si hay más de 25 personajes. |
| **D-05** | **Separación estricta de privacidad de memoria** | En canales compartidos solo se inyecta la memoria de escena (`escenas` + `mensajes_escena`). La capa privada (`memorias_personales`) solo participa en hilos privados, DM o respuestas efímeras; jamás en una salida pública por webhook ni en `escenas.resumen`. |
| **D-06** | Fichas de personaje y config del servidor en **YAML versionado + Zod**, detrás de interfaces/puertos | Editar sin tocar código y mantener los casos de uso desacoplados (`RepositorioPersonajes`, `RepositorioConfigGuild`) para migrar a multi-servidor en `M7`. |
| **D-07** | **`node:sqlite` nativo** con **1 conexión persistente por proceso** | Cero compilación C++ en Windows. `PRAGMA journal_mode = WAL`, `synchronous = NORMAL`, `busy_timeout = 5000`, `foreign_keys = ON`, tablas `STRICT`, índices explícitos, tabla de cuotas y respaldo con `backup()`. |
| **D-08** | **LLM gratuitos: Gemini Free Tier (primario) + OpenRouter `:free` (fallback)** | Timeout estricto (10–12 s), circuit-breaker tras `429`, cuota persistente por usuario y global del servidor. Aviso explícito de que los tiers gratuitos pueden retener o entrenar con prompts: prohibido enviar PII real. |
| **D-09** | Identidad de persona siempre por `interaction.user.id` | Los webhooks de Tupperbox no exponen el ID real del jugador y el nombre es falsificable. El nombre del tupper solo es estético. |
| **D-10** | Seguridad de IA adelantada a `M3/M4`; `M5` para red-team y políticas | Desde `M3/M4`: system prompt inmutable, datos no confiables delimitados en rol `user` (nunca `system`), tope de longitud e ítems en `hechos_importantes`, sanitización en el resumidor, filtro anti-fuga, rate limits persistentes y lock en memoria por `(guild_id, canal_id, personaje_id)`. |
| **D-11** | ACK < 3 s mediante `deferReply({ flags: MessageFlags.Ephemeral })` | Los LLM gratuitos tardan 3–15 s. Se acusa recibo en < 500 ms, se publica por webhook y se cierra con `deleteReply()` (o `editReply` si hay error). |
| **D-12** | Retención de `mensajes_escena` a 30 días + resumen periódico | `hechos_importantes` persiste hasta que el usuario lo borre con `/memoria`. |
| **D-13** | Personajes creados por el dueño en v1 (`propietario_id NULL`) | El esquema admite `propietario_id` para escalar a personajes de jugadores sin migrar tablas. |
| **D-14** | Narrativa libre, sin dados ni atributos en v1 | Menos esquema y código; los dados entran después solo si se piden. |
| **D-15** | Guild de pruebas separada + permisos mínimos | `M0` solo `Guilds` (`View Channel` + `Send Messages`). En `M1`, `Manage Channels` y `Manage Roles` se otorgan temporalmente para ejecutar el script con `dry-run` + snapshot JSON y se revocan después. |
| **D-16** | Sin self-bot y sin MCP de Discord en `M0–M4` | La API vía `discord.js` + scripts deterministas evita baneo, ahorra tokens y es reproducible. |
| **D-17** | Pipeline documental `kb/` (`raw → wiki → output`) y flujo `tickets/` (`backlog → hacer → done`) | Memoria viva auditada antes y después de cada fase. |
| **D-18** | Historial Git con PII en el brief borrado (commit `d3cf615`) | El dueño aprobó diferir la limpieza del historial hasta antes de abrir el repositorio al público. |

## 8. Cómo funciona (flujo)

1. El jugador responde sobre el mensaje de su tupper con el context menu "Responder como PNJ", o ejecuta `/rol personaje:<slug> texto:<...>`.
2. Se valida: personaje activo, canal habilitado, cuota del usuario y permisos.
3. Se acusa recibo en menos de 3 s con `deferReply` efímero (`D-11`).
4. Si hay varios PNJ activos sin slug, se abre un `StringSelectMenu` efímero.
5. Se toma un lock en memoria por `guild + canal + personaje`.
6. Se recupera la ficha YAML/Zod y la memoria de escena. La memoria privada **no** entra en canales compartidos (`D-05`).
7. Se construye el prompt defensivo: system prompt inmutable + ficha + escena; los datos del usuario van delimitados en rol `user`.
8. El adaptador LLM responde (Gemini Free → fallback OpenRouter) con timeout y circuit-breaker.
9. Se aplica filtro anti-fuga y chunking a **≤ 2000 caracteres** por mensaje.
10. Se publica por el webhook del canal con `username` (1–80 caracteres, sin `discord` ni `clyde`) y `avatarURL` HTTPS.
11. Se cierra la interacción con `deleteReply()` y se persiste el turno; si la escena crece, se resume.

## 9. Datos

### 9.1 Límite técnico de Tupperbox (importante)

Los mensajes de Tupperbox llegan como **webhooks**: Discord no expone el ID real de la persona que los envió. Por eso "reconocer a la persona por su tupper" no es fiable ni seguro (cualquiera puede crear un webhook con el mismo nombre).

- **Identidad de persona:** `interaction.user.id`. Es la única fuente confiable.
- **Identidad visible del personaje:** el nombre/avatar del tupper o del webhook.
- **Vínculo opcional:** `/personaje vincular-tupper <nombre>` asocia un nombre de tupper a una ficha, pero se documenta como frágil y solo estético; nunca se usa para permisos ni para memoria personal.

### 9.2 Modelo

```sql
personajes (
  id, slug UNIQUE, nombre, avatar_path, tupper_nombre,
  propietario_id TEXT NULL,   -- NULL = personaje global del servidor
  activo, creado_en, actualizado_en
)

escenas (                     -- memoria compartida de la mesa (pública)
  id, guild_id, canal_id, personaje_id,
  resumen TEXT, actualizado_en,
  UNIQUE (guild_id, canal_id, personaje_id)
)

mensajes_escena (
  id, escena_id, autor_id TEXT,        -- ID de Discord de la interacción
  autor_tupper TEXT NULL,              -- nombre visible si habló con tupper
  rol TEXT CHECK (rol IN ('jugador','personaje')),
  contenido TEXT, creado_en
)

memorias_personales (         -- capa privada: solo DM, hilo privado o efímero
  id, guild_id, usuario_id, personaje_id,
  hechos_importantes TEXT,    -- curado por el usuario, con tope de longitud
  resumen TEXT,               -- generado automáticamente
  actualizado_en,
  UNIQUE (guild_id, usuario_id, personaje_id)
)
```

- `mensajes_escena` se poda a 30 días; el `resumen` de escena se actualiza al crecer.
- `hechos_importantes` persiste hasta que el usuario lo borre.
- Configuración de canales/roles en YAML, no en SQL.
- Tablas `STRICT`, índices explícitos en claves foráneas y una sola conexión por proceso (`D-07`).

## 10. Seguridad

- Token de Discord en `.env`; nunca en código, logs ni chat.
- Permisos mínimos: gestionar webhooks, enviar mensajes, leer historial, comandos slash. `Administrator` prohibido.
- System prompt inmutable; el texto del usuario es dato, no instrucción, y viaja delimitado en rol `user`.
- Filtro de salida, chunking y pruebas de prompt injection.
- Separación estricta entre memoria pública de escena y memoria privada (`D-05`).
- Memoria borrable por el usuario (`/memoria borrar`).
- Logs sin PII ni contenido privado; secretos redactados por patrón.
- Sin self-bot y sin MCP de Discord en `M0–M4` (`D-16`).

## 11. Estado de las decisiones

### Cerradas (2026-12-14)
Todas las de §7: `D-00` a `D-18`. No hay decisiones de stack abiertas.

### Abiertas (no bloquean `M0`)
- **Hosting 24/7:** PC del dueño o VPS gratuito (se decide en `M3`).
- **Política de contenido:** SFW por defecto; canales NSFW con edad restringida (`M5`).
- **Personajes iniciales:** cuántos y sus fichas (`M2`).
- **Nombres definitivos de comandos** (`M2`).
- **Fuente de verdad de personajes** si Tupperbox y el bot encarnan el mismo PNJ (`M2`).

## 12. Qué queda en manos del constructor

- Estructura exacta de carpetas y nombres de módulos.
- Esquema final del YAML de personaje.
- Estrategia de resumen de memoria (cuándo y con qué modelo).
- Diseño de los tests y del modo `dry-run`.
- Detalles de la decoración de canales (a partir de las referencias del dueño).

## 13. Criterio de aprobación

El dueño aprobó este documento el 2026-12-14. Las decisiones de §7 están cerradas. El siguiente paso es `M0` en la rama `feature/m0-fundacion` según `docs/superpowers/plans/2026-12-14-m0-fundacion.md`.
