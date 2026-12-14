# idea.md — Brief completo del proyecto (para la siguiente IA)

> **Léeme primero.** Este archivo resume todo lo hablado y decidido hasta el 2026-12-14.
> Si eres otra IA y vas a continuar este proyecto: lee también `AGENTS.md`, `kb/wiki/INDEX.md`,
> `kb/wiki/errores-conocidos.md`, `PLANNING.md`, el diseño aprobado en
> `kb/output/2026-12-14-diseno-maestro-bot-rol.md` y el plan de `M0` en
> `docs/superpowers/plans/2026-12-14-m0-fundacion.md`.
>
> **Regla número uno: no asumas nada.** El dueño pidió explícitamente que se le pregunte
> cada idea, cambio y decisión que pueda afectar el rumbo. Si falta un dato que cambia
> arquitectura, seguridad, alcance o negocio, pregunta antes de escribir código.

---

## 1. Resumen ejecutivo

Se está construyendo un **bot de roleplay con IA para Discord**, en español, que:

- Responde **en personaje**, con nombre y avatar propios, mediante webhook.
- Tiene **múltiples personajes** con ficha, personalidad, reglas y ejemplos.
- Guarda **memoria de escena compartida** (canal + personaje) y una **capa personal**
  (usuario + personaje).
- **Convive** con Tupperbox (personajes), UnbelievaBoat (economía) y Zira (roles):
  no los reemplaza.
- Solo responde cuando se le invoca (`/rol`). No gasta tokens respondiendo a todo.
- Nace simple (un proceso, SQLite, sin panel web) y deja la puerta abierta a
  multi-servidor con panel web en una fase futura.

El proyecto está en **fase de diseño aprobada** y a punto de ejecutar **M0** (fundación).

---

## 2. Quién es el dueño y cómo quiere trabajar

- Dueño: **Diocebar Zorrilla** (`diocebarandres@gmail.com`), cuenta GitHub **diocex8**.
- Escribe en español; el proyecto y la documentación van en español.
- Quiere ser tratado como alguien que **dirige el producto**, no como un programador
  pasivo: la IA actúa como **arquitecto**, propone, advierte riesgos y pregunta.
- Le importan, en este orden: **escalabilidad**, **simplicidad**, **seguridad**,
  **legibilidad** y **ahorro de tokens**.
- Quiere **dos fases separadas**:
  1. **Planning:** decidir qué se construye, con preguntas, sin sobrecomplicar.
  2. **Desarrollo:** implementación, testing y validación con flujo claro y Clean Code.
- Quiere que en la fase de planning la IA se pregunte: ¿esto escala?, ¿sirve?,
  ¿es simple?, ¿estoy sobrecomplicando?, ¿esto va a complicar el código?
- **Prohibido suponer.** Cada idea, cambio o decisión se consulta.
- Le gusta que se le expliquen los trade-offs y se le dé una recomendación con razones.

---

## 3. Las dos ideas originales

El dueño planteó dos ideas principales:

1. **Hacer todo un servidor de Discord**: configuraciones, roles, categorías, canales,
   extras, algunos juegos, economía, etc.
2. **Hacer un bot de roleplay** con respuestas personalizadas, capaz de tomar el papel
   de múltiples personajes.

Después se aclaró el alcance:

- El bot principal es **solo de roleplay**.
- El servidor se configura y decora, pero **no se programan** economía ni autoroles:
  los cubren UnbelievaBoat y Zira.
- La IA del bot se implementa **después**; primero la base, la estructura y la
  documentación.
- La idea es **evolucionar poco a poco**, no construir todo de golpe.

---

## 4. Estado actual del repositorio

- Ruta local: `C:\Users\USER\Desktop\TRABAJOS DIOCEBAR\programacion\bot_dc`
- Remoto: `https://github.com/diocex8/bot_dc.git` (estaba vacío; ya tiene `main`).
- Git inicializado en `main`. **Nunca se trabaja en `main`**: una rama por feature.
- Commits hechos:
  1. `docs: fundacion documental y diseno maestro del bot de rol`
  2. `docs: cerrar decisiones de stack, memoria y alcance del bot`
  3. `docs: aprobar diseno y plan de implementacion de M0`
- **No hay código de producto todavía.** Solo documentación, skills y plan.
- `gh` está autenticado como `diocex8`.
- Entorno: Windows 11, Node 24.16.0, Python 3.14.2, `orca` 1.4.291, npm 11.13.0.

### Archivos creados

| Archivo | Qué contiene |
|---|---|
| `AGENTS.md` | Reglas del proyecto: tokens, skills, 3 sub-tests, git, prompting, seguridad, DoD |
| `PLANNING.md` | Visión, stack, arquitectura, modelo de datos resumido y fases |
| `README.md` | Presentación, estado, documentación y flujo |
| `kb/README.md` | Pipeline documental `raw → wiki → output` y checklist de 7 puntos |
| `kb/_templates/` | Plantillas `raw.md`, `wiki.md`, `output.md` |
| `kb/wiki/INDEX.md` | Punto de entrada al conocimiento |
| `kb/wiki/errores-conocidos.md` | 24 trampas de Discord, SQLite, memoria y seguridad |
| `kb/output/2026-12-14-diseno-maestro-bot-rol.md` | Diseño maestro aprobado |
| `docs/plantilla-requisitos.md` | Plantilla obligatoria antes de cada módulo |
| `docs/superpowers/plans/2026-12-14-m0-fundacion.md` | Plan de implementación de M0 |
| `tickets/README.md` | Flujo `backlog → hacer → done` |
| `tickets/hacer/M0-fundacion.md` | Ticket de la fase M0 |
| `.gitignore`, `.gitattributes`, `.env.example` | Base técnica del repo |
| `.agents/skills/` | 25 skills copiadas de `std agent` |

### Skills instaladas (25)

`clean-code`, `prompt-craft`, `python-testing-patterns`, `fastapi-python`,
`sqlite-best-practices`, `llm-security`, `owasp-audit`, `secrets-audit`, `api-audit`,
`error-memory-guard`, `to-spec`, `to-tickets`, `implement`, `implement-spec`,
`handoff`, `grill-me`, `grilling`, `replay-learnings`, `frontend-design`,
`design-taste-frontend`, `ui-ux-pro-max`, `webapp-testing`,
`python-performance-optimization`, `hybrid-search-implementation`, `rag-implementation`.

Además hay skills globales del entorno: `brainstorming`, `writing-plans`,
`test-driven-development`, `systematic-debugging`, `verification-before-completion`,
`using-git-worktrees`, `requesting-code-review`, `receiving-code-review`,
`finishing-a-development-branch`, `token-efficiency`, `token-efficiency-enhanced`,
entre otras.

---

## 5. El servidor de Discord actual

- Servidor joven, en español, de roleplay.
- El dueño dice que **no ha tocado nada** ni añadido nada; el servidor está casi en blanco.
- Canales vistos: `#general`, `#memes`, `#comandos`, `#multimedia`, `#arte`.
- Canal de voz: `General`.
- Bots presentes: **Tupperbox** (personajes), **UnbelievaBoat** (economía), **Zira** (roles).
- Miembros vistos: `Dio!`, `Monarch`, `Nekotina`, y los bots. 4 en línea.
- El nombre del servidor está decorado con tipografía unicode.

### Referencia estética

El dueño pasó capturas de canales decorados con:
- Puntos y separadores unicode (`・`, `•`, `︒`, `꒰`, `꒱`, etc.).
- Emojis (🍯, 🎨, 🐾, 👋, 🏷️, 🧊, 🎀, 🌿).
- Nombres en minúsculas, con estética dinámica y creativa.

**Importante:** esas capturas son **referencia de estilo**, no canales literales.
Hay que decorar los canales de forma similar, pero no copiar esos nombres ni esa
estructura exacta. Ejemplos de la referencia: `GALERÍA` con `arte`, `mascotas`,
`presentaciones`; `PERFILES` con `plantilla`, `hombres`, `mujeres`, `buscar-md`.

---

## 6. Decisión clave: convivencia con otros bots

El bot **no reemplaza** a Tupperbox, UnbelievaBoat ni Zira. Convive con ellos.

- **Tupperbox:** los jugadores siguen usando sus tupper para escribir sus líneas.
- **UnbelievaBoat:** economía y juegos.
- **Zira:** autoroles y roles por reacción.
- **Nuestro bot:** rol con IA, personajes, memoria y respuesta en personaje.
- La IA también ayuda a **configurar** esos bots y el servidor, no solo a programar.

Esto evita construir tres subsistemas innecesarios y mantiene la primera versión pequeña.

---

## 7. Enfoque elegido: A (personaje por webhook + comandos slash)

Se consideraron tres enfoques:

### A. Personaje por webhook + comandos slash — **ELEGIDO**
- `/rol <personaje> <texto>` genera la respuesta con el LLM y la publica mediante un
  **webhook** con el nombre y avatar del personaje.
- Ventajas: inmersión real, un solo proceso, reutiliza la mecánica de Tupperbox,
  deja la puerta abierta a multi-servidor.
- Costes: permisos de webhook, caché de webhooks, decidir la fuente de verdad de cada
  personaje.

### B. Bot que responde como sí mismo (embeds) — descartado
- Más simple, sin webhooks, pero la respuesta aparece como "Bot" y rompe la inmersión.

### C. Plataforma multi-servidor con panel web — descartado por ahora
- Postgres, colas, dashboard, autenticación. Es la fase `M7`, solo si el bot se abre a
  otros servidores. El dueño quiere ir a C **después** de A.

---

## 8. Flujo de roleplay decidido

1. El jugador escribe su línea con **su tupper** (su personaje).
2. Invoca `/rol personaje:<slug> texto:<...>`.
3. El bot valida: personaje activo, canal permitido, límites de uso, permisos.
4. El bot recupera:
   - la ficha del personaje,
   - la **memoria de escena** (canal + personaje),
   - la **capa personal** (usuario + personaje),
   - los **hechos importantes** que el usuario decidió guardar.
5. Construye el prompt: system prompt inmutable + ficha + memoria + mensaje.
6. El adaptador de LLM genera la respuesta.
7. Un filtro de salida bloquea fugas del prompt, contenido prohibido y respuestas vacías.
8. Publica por webhook con el nombre/avatar del personaje.
9. Guarda mensaje y respuesta; si la escena crece, actualiza el resumen.

El dueño aprobó este flujo y dijo: “luego iremos evolucionando esto”.

---

## 9. Identidad y el límite técnico de Tupperbox (muy importante)

El dueño quería que el bot “reconociera a la persona por su tupper”. **No es posible
de forma fiable.**

- Tupperbox envía mensajes mediante **webhooks**.
- Discord **no expone el ID real** de la persona que envió un mensaje por webhook.
- El mensaje solo trae el nombre/avatar del tupper.
- Cualquiera puede crear un webhook con el mismo nombre: es falsificable.

Por eso:

- **Identidad de persona:** el **ID de Discord** que viaja en `/rol`. Es la única fuente
  confiable.
- **Identidad visible del personaje:** el nombre/avatar del tupper o del webhook.
- **Vínculo opcional:** `/personaje vincular-tupper <nombre>` asocia un nombre de tupper
  a una ficha. Se documenta como estético y falsificable; no se usa para permisos ni
  para memoria personal.

El dueño aceptó este flujo.

---

## 10. Memoria: escena compartida + capa personal

El dueño quiere que la interacción sea **personal para cada uno**, pero que la escena
sea compartida. Se resolvió con dos capas:

### 10.1 Memoria de escena (compartida)
- Clave: `guild + canal + personaje`.
- Todos los jugadores del canal ven la misma “realidad” del PNJ.
- Guarda los mensajes recientes y un resumen.
- Se poda a **30 días**.

### 10.2 Memoria personal (privada)
- Clave: `guild + usuario + personaje`.
- Guarda el vínculo privado de cada jugador con el personaje.
- Dos campos:
  - `hechos_importantes`: **el usuario decide qué se guarda**.
  - `resumen`: generado automáticamente.
- `hechos_importantes` persiste hasta que el usuario lo borre.

### 10.3 Control del usuario
- `/memoria importante añadir|borrar|ver`.
- `/memoria borrar` borra **solo lo del usuario que lo pide**.
- El usuario puede decidir qué recuerda el bot de él.
- El dueño pidió que exista una opción periódica/personal para borrar memoria y seguir
  usando el bot.

### 10.4 Privacidad
- Los administradores **no** pueden leer el contenido de la memoria ajena.
- No se registran datos personales en logs.
- Si en `M4` se decide que el contenido es sensible, se cifra en reposo y se documenta
  la gestión de claves.

---

## 11. Stack y arquitectura

### Stack elegido (D-01, cerrado)
- **Node.js 24 + TypeScript**
- **discord.js 14.28.1**
- **SQLite** local con WAL (se usa a partir de `M2`/`M3`; `M0` no necesita BD)
- **Vitest 5.1.2** para tests
- **Biome 2.6.11** para lint + formato
- **tsx 4.23.16** para ejecutar TypeScript sin paso de compilación
- **dotenv 18.0.10** para `.env`

Se descartó Python/`discord.py` por: ecosistema Discord más maduro en Node, tipos, y
reutilización del mismo lenguaje para el futuro panel web.

### Arquitectura de capas

```
Discord
  │  /rol, /personaje, /memoria
  ▼
Comandos (slash)  ──▶  Casos de uso  ──▶  Dominio (personaje, escena, memoria)
                          │                    │
                          │                    ├── Repositorio SQLite
                          │                    └── Adaptador LLM
                          ▼
                     Webhook del canal (nombre + avatar del personaje)
```

1. **Entrada:** comandos slash y eventos. Validación de permisos y límites.
2. **Casos de uso:** `responderComoPersonaje`, `crearPersonaje`, `borrarMemoria`,
   `listarPersonajes`.
3. **Dominio:** reglas puras (ficha válida, límite de contexto, política de contenido).
4. **Infraestructura:** SQLite, adaptador LLM, webhook, configuración YAML, logs.

### Decisiones de arquitectura
- Un **webhook cacheado por canal/personaje**, no uno por mensaje.
- **Fichas de personaje en YAML** versionado; el código no contiene personajes.
- **System prompt inmutable** + filtro de salida anti-fuga.
- **Modo `dry-run`** para cualquier script que toque canales o roles.
- **Adaptador de LLM intercambiable** para cambiar de proveedor sin tocar el dominio.

---

## 12. Modelo de datos (borrador)

```sql
personajes (
  id, slug UNIQUE, nombre, avatar_path, tupper_nombre,
  propietario_id TEXT NULL,   -- NULL = personaje global del servidor
  activo, creado_en, actualizado_en
)

escenas (                     -- memoria compartida de la mesa
  id, guild_id, canal_id, personaje_id,
  resumen TEXT, actualizado_en,
  UNIQUE (guild_id, canal_id, personaje_id)
)

mensajes_escena (
  id, escena_id, autor_id TEXT,        -- ID de Discord (de /rol)
  autor_tupper TEXT NULL,              -- nombre visible si habló con tupper
  rol TEXT CHECK (rol IN ('jugador','personaje')),
  contenido TEXT, creado_en
)

memorias_personales (         -- capa privada de cada jugador con el personaje
  id, guild_id, usuario_id, personaje_id,
  hechos_importantes TEXT,    -- curado por el usuario
  resumen TEXT,               -- generado automáticamente
  actualizado_en,
  UNIQUE (guild_id, usuario_id, personaje_id)
)
```

- `mensajes_escena` se poda a 30 días; el `resumen` de escena se actualiza al crecer.
- Configuración de canales/roles en **YAML**, no en SQL.
- Índices explícitos en claves foráneas (SQLite no los crea solo).

---

## 13. Fases del proyecto

| Fase | Nombre | Qué construye | Criterio de listo |
|---|---|---|---|
| **M0** | Fundación y documentación | Repo, ramas, `kb/`, `AGENTS.md`, plantilla de requisitos, esqueleto del bot, `.env`, lint + test | Bot conecta, `/ping` responde, tests y lint verdes, documentación creada |
| **M1** | Estructura del servidor | Categorías/canales decorados, roles y permisos, configuración YAML, `dry-run` + snapshot | Script idempotente; no borra nada sin confirmación; snapshot antes/después |
| **M2** | Personajes | Fichas YAML, comandos `/personaje crear|editar|lista|ver`, validación, avatares | CRUD probado, fichas versionadas, sin hardcodeo |
| **M3** | Motor de rol con IA | Adaptador LLM, constructor de prompt, webhook, `/rol`, límites y coste | Respuesta en personaje, memoria básica, LLM mockeado en tests |
| **M4** | Memoria y contexto | SQLite, ventana + resumen, `/memoria borrar`, retención | Aislamiento por usuario/canal; sin fuga entre personajes |
| **M5** | Moderación y seguridad | Política SFW/NSFW, rate limits, anti-injection, logs sin PII, auditoría | Red-team básico y checklist OWASP/LLM en verde |
| **M6** | Extras y configuración | Guías de Tupperbox, UnbelievaBoat y Zira; juegos y economía configurados | Documentación reproducible; nada hardcodeado |
| **M7** | Escala (opcional) | Multi-servidor, PostgreSQL, panel web, Docker, 24/7 | Despliegue reproducible y tests de carga básicos |

**MVP = M0–M4.** `M5` es obligatorio antes de abrir el bot a todo el servidor.
`M6` y `M7` son posteriores.

---

## 14. Requisitos y reglas que puso el dueño

Checklist para no olvidar nada:

- [x] Instalar las skills necesarias para el proyecto.
- [x] Preguntar cada paso, con preguntas específicas; no suponer nada.
- [x] Separar planning y desarrollo.
- [x] En planning, cuestionar si la idea escala, sirve, es simple y no sobrecomplica.
- [x] Sistema de carpetas y organización inspirado en `std agent`, sobre todo `kb/`.
- [x] Implementar el pipeline `raw → wiki → output` con plantillas y checklist.
- [x] Documentación de planning y desarrollo.
- [x] Plantilla de requisitos antes de planificar.
- [x] Dividir el proyecto en fases.
- [x] `AGENTS.md` actualizable con las reglas del proyecto.
- [x] Documentar cada error conocido para no repetirlo.
- [x] Documentar buenas prácticas, reglas y estructura.
- [x] Código legible, sin sobrecomplicar lo simple.
- [x] Lista de requerimientos técnicos antes de nada.
- [x] Conectar el proyecto a GitHub (`diocex8/bot_dc`).
- [x] Nunca trabajar en `main`; una rama por feature.
- [x] Sistema de testing antes de merge.
- [x] Validar idea/código antes de merge a `main`.
- [x] Si hay base de datos: ACID, validaciones, encriptación.
- [x] Seguridad y revisión de ciberseguridad.
- [x] Nada hardcodeado en el frontend.
- [x] Desarrollar poco a poco.
- [x] Plan de fases.
- [x] Aplicar `token-efficiency` (respuestas cortas, sin relleno).
- [x] Usar MCP si hace falta.
- [x] En `AGENTS.md`: reglas de prompting, reglas de IA y mejor uso de la IA según la
  documentación de Claude.
- [x] Investigar principios de código, arquitectura y proyectos similares.
- [ ] Configurar el MCP de Discord / conexión real (pendiente).
- [ ] Ejecutar `M0` (siguiente paso).

---

## 15. Sistema documental (`kb/`)

### Pipeline

```
raw/  ──(checklist de 7 puntos)──▶  wiki/  ──▶  output/
ideas crudas, hallazgos, logs       validado     entregables fechados
```

| Carpeta | Qué entra | Estado |
|---|---|---|
| `raw/` | Ideas sin procesar, investigaciones, logs de fallos | crudo |
| `wiki/` | Conocimiento validado, arquitectura, errores, buenas prácticas | validado |
| `output/` | Entregables terminados y auditables | final |

### Nombres
- `raw/` → `YYYY-MM-DD-tema.md`
- `wiki/` → `tema.md` (kebab-case)
- `output/` → `YYYY-MM-DD-tipo-tema.md`

### Checklist de 7 puntos
1. Aporte real al bot, servidor, personajes, memoria o seguridad.
2. Verdad verificada (código, tests, API de Discord, fuente oficial).
3. Stack real del proyecto.
4. Seguridad y cero fugas (token, PII, aislamiento, anti-injection).
5. Legibilidad humana (< 2 min, funciones ≤ 25 líneas, SRP).
6. Claridad operativa (otra persona puede ejecutarlo).
7. Sin ambigüedad (qué, por qué, criterio).

### Protocolo para IAs
Antes de escribir código: leer `kb/wiki/INDEX.md`, `kb/wiki/errores-conocidos.md` y el
último archivo de `kb/output/`.

---

## 16. `AGENTS.md`: reglas del proyecto (resumen)

1. **Tokens:** respuestas breves, pero prompts completos; la brevedad no sacrifica
   precisión ni seguridad.
2. **Skills:** primero las de proceso, luego las de dominio; `prompt-craft` siempre.
3. **Código legible:** 3 sub-tests obligatorios:
   - Funcionalidad y casos borde.
   - Seguridad, secretos y aislamiento.
   - Legibilidad humana (≤ 25 líneas, nombres claros, SRP, KISS/YAGNI).
4. **Memoria:** leer `kb/` al iniciar; registrar raw/wiki/output al cerrar.
5. **Git:** nunca `main`; ramas `feat/`, `fix/`, `chore/`; gate antes de merge.
6. **Prompting:** 10 leyes, plantilla mínima, reglas para el implementador,
   anti-slop y checklist.
7. **Seguridad:** secretos en `.env`, permisos mínimos, SQL parametrizado,
   sin PII en logs.
8. **Definition of Done:** raw + output + wiki + errores + ticket + `AGENTS.md`.
9. **Stack y comandos:** se confirman en `M0`.

Fuente de las reglas de prompting: guía oficial de Anthropic:
- `platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices`
- `claude.com/blog/best-practices-for-prompt-engineering`
- `platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview`

---

## 17. Seguridad

- **Token de Discord** solo en `.env`; nunca en código, chat, capturas ni git.
- **Nada de self-bot**: usar una aplicación de bot y su token. Un token de usuario
  viola los ToS y termina en baneo.
- **Permisos mínimos:** gestionar webhooks, enviar mensajes, leer historial, comandos
  slash. Sin `Administrator`.
- **Intents:** `MESSAGE_CONTENT` y `GUILD_MEMBERS` solo si son imprescindibles.
  En `M0` solo se usa `Guilds`.
- **Prompt injection:** system prompt inmutable; el texto del usuario es dato, no
  instrucción; filtro de salida; el personaje no revela su prompt.
- **Memoria:** borrable por el usuario; sin lectura por parte de admins; retención
  definida; cifrado si se decide en `M4`.
- **Logs:** sin PII, sin tokens, sin contenido privado.
- **SQL:** siempre parametrizado; nunca concatenar texto del usuario.
- **Frontend futuro:** ninguna clave ni token en el navegador.
- **Dependencias:** versiones fijadas; revisar vulnerabilidades antes de merge.

---

## 18. Git y flujo de trabajo

- Rama base: `main`.
- Ramas:
  - Feature/fase: `feat/mX-tema` (ej. `feat/m0-fundacion`, `feat/m2-personajes`).
  - Bug: `fix/tema`.
  - Mantenimiento/auditoría: `chore/tema`.
- **Antes de editar:** `git branch --show-current`. Si es `main`, crear la rama.
- **Gate para merge a `main`:**
  1. Tests funcionales, de seguridad y de legibilidad al 100 %.
  2. Lint/formato sin errores.
  3. Documentación de `kb/` actualizada.
  4. Revisión del diff sin hallazgos críticos.
  5. `git checkout main && git merge --no-ff <rama>` y push.
- **Excepción:** documentación pura (`*.md`, `kb/`, `tickets/`) puede ir directa a `main`.

---

## 19. Testing y calidad

- **TDD:** test rojo → implementación mínima → verde → refactor → commit.
- **Vitest** para tests unitarios y de integración ligera.
- **Biome** para lint y formato.
- **`npm run typecheck`** con TypeScript estricto.
- **Gate:** `npm run typecheck && npm run lint && npm test`.
- Tests que llaman al LLM real: **prohibidos** en la suite normal; se mockea el
  adaptador. Una prueba de integración manual y marcada puede usar la API real.
- Casos borde obligatorios: mensajes vacíos, emojis/acentos, ráfagas, usuario sin
  permisos, personaje inexistente, caída del LLM, interacción que no es comando.

---

## 20. MCP, Orca y conexión con Discord

El dueño pidió usar **Orca** para controlar su PC y descargar un **MCP** para conectar
su cuenta de Discord.

Decisión de arquitectura:

- **No se conecta la cuenta personal.** Discord lo trata como self-bot y banea.
- Se usa una **aplicación de bot** con token y permisos mínimos.
- El bot token permite crear canales, roles y mensajes por API; el mismo bot sirve para
  el rol.
- **MCP de Discord:** pendiente de configurar. Cuando se haga, debe usar el token del
  bot, nunca credenciales de usuario.
- Orca está disponible (`orca 1.4.291`), pero para este proyecto la vía práctica es la
  API de Discord, no el control de GUI (menos tokens y más reproducible).

---

## 21. Decisiones cerradas (2026-12-14)

| ID | Decisión | Razón |
|---|---|---|
| D-00 | Convivencia con Tupperbox/UnbelievaBoat/Zira | El bot es solo de rol; no duplicar economía ni autoroles |
| D-01 | Stack Node 24 + TypeScript + discord.js | Ecosistema Discord, tipos, futuro panel web |
| D-02 | Respuesta vía webhook con nombre/avatar | Inmersión sin reescribir Discord |
| D-03 | Fichas de personaje en YAML | Editar sin tocar código; validación al cargar |
| D-04 | SQLite local con WAL | Cero infraestructura; suficiente para el volumen actual |
| D-05 | Adaptador de LLM intercambiable | Cambiar de proveedor sin tocar dominio |
| D-06 | Memoria = ventana reciente + resumen | Coste y latencia acotados |
| D-07 | Memoria de escena + capa personal | Escena compartida y vínculo privado por jugador |
| D-08 | Identidad de persona por ID de `/rol` | Los webhooks de Tupperbox no exponen el ID real |
| D-09 | Personajes creados por el dueño en v1 | Escalar a personajes de jugador sin migrar el esquema |
| D-10 | Narrativa libre, sin dados | Menos esquema y código; dados después si se piden |
| D-11 | Modelos gratuitos con fallback | Sin presupuesto por ahora |
| D-12 | Avatares en `assets/personajes/` | Sin depender de URLs externas |
| D-13 | Guild de pruebas separada | Probar webhooks y comandos sin riesgo |
| D-14 | Documentación tipo `kb/` | Memoria del proyecto y menos errores repetidos |

---

## 22. Decisiones pendientes (no bloquean M0)

- [ ] **Proveedor gratuito de LLM:** Gemini free tier, Groq u OpenRouter. Se decide en `M3`.
- [ ] **Hosting 24/7:** PC del dueño o VPS gratuito. Se decide en `M3`.
- [ ] **Política de contenido:** SFW por defecto; canales NSFW con edad restringida (`M5`).
- [ ] **Personajes iniciales:** cuántos y sus fichas (`M2`).
- [ ] **Nombres definitivos de comandos** (`M2`).
- [ ] **MCP de Discord:** configurar con token de bot.
- [ ] **Fuente de verdad de personajes:** si Tupperbox y el bot pueden encarnar el mismo
  personaje, definir quién manda sobre nombre/avatar.

---

## 23. Plan de `M0` (siguiente paso)

Guardado en `docs/superpowers/plans/2026-12-14-m0-fundacion.md`. Cinco tareas:

1. **Proyecto, tooling y configuración:** `package.json`, `tsconfig`, Biome, Vitest,
   `cargarConfig` validado con `ErrorConfiguracion`.
2. **Logger:** JSON, niveles y redacción de secretos (incluidos anidados).
3. **Comando `/ping`:** respuesta efímera con latencia.
4. **Cliente, registro y router:** solo intent `Guilds`, registro global o por guild,
   router que no propaga errores.
5. **Entrypoint:** `registrarFalloLogin`, conexión real, documentación y cierre.

**Gate de M0:** `npm run typecheck && npm run lint && npm test` en verde + `/ping`
respondiendo en la guild de pruebas.

**Para el smoke test, el dueño debe:**
1. Crear la app en `https://discord.com/developers/applications`.
2. Copiar el token a `.env` como `DISCORD_TOKEN`.
3. Copiar el ID de la guild de pruebas como `DISCORD_GUILD_ID`.
4. Invitar el bot con scopes `bot applications.commands` y permiso **Send Messages**.

---

## 24. Lo que NO se debe hacer

- No trabajar en `main` (salvo documentación pura).
- No conectar la cuenta personal de Discord (self-bot).
- No hardcodear tokens, IDs de canales/roles ni personajes.
- No reemplazar Tupperbox, UnbelievaBoat ni Zira.
- No borrar canales/roles sin `dry-run` y snapshot.
- No meter datos de varios usuarios en el mismo prompt y pedirle al modelo que filtre.
- No guardar PII ni contenido privado en logs.
- No usar `eval`/`exec` con texto del usuario.
- No sobrearquitecturar: nada de microservicios, Postgres ni panel web en el MVP.
- No afirmar “listo” o “verde” sin el comando y su salida real.
- No suponer: preguntar cuando falte un dato que cambie el rumbo.

---

## 25. Glosario

- **PNJ / personaje:** identidad que interpreta el bot (o un jugador) en el rol.
- **Tupper / Tupperbox:** bot que permite escribir con otro nombre/avatar; los mensajes
  llegan como webhooks.
- **Escena:** contexto compartido de un canal con un personaje.
- **Capa personal:** memoria privada de un jugador con un personaje.
- **Hechos importantes:** datos que el usuario decide que el bot recuerde de él.
- **Webhook:** forma de publicar mensajes con nombre/avatar personalizados.
- **Intent:** permiso que el bot declara para recibir ciertos eventos de Discord.
- **Gate:** conjunto de pruebas y revisiones obligatorias antes de mergear.
- **kb:** base de conocimiento del proyecto (`raw → wiki → output`).
- **MCP:** protocolo para conectar herramientas externas al agente.

---

## 26. Archivos que debe leer la siguiente IA, en orden

1. `idea.md` (este archivo).
2. `AGENTS.md`.
3. `kb/wiki/INDEX.md`.
4. `kb/wiki/errores-conocidos.md`.
5. `PLANNING.md`.
6. `kb/output/2026-12-14-diseno-maestro-bot-rol.md`.
7. `docs/superpowers/plans/2026-12-14-m0-fundacion.md`.
8. `tickets/hacer/M0-fundacion.md`.

Si algo de este archivo contradice el código o los tests, **gana el código verificado**;
actualiza `idea.md` y `kb/` en el mismo cambio.
