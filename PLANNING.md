# PLANNING — Bot de Rol para Discord

> **Fecha:** 14-Dic-2026 · **Estado:** `M0`, `M1` y documentación de ecosistema `M1.5` completados; siguiente fase: aplicar al servidor real y `M2` (personajes).
> **Producto:** bot de roleplay con IA (`NPR`) que convive con **Tupperbox**, **UnbelievaBoat**, **Zira**, **Tickets.bot**, **Carl-bot** y **Nekotina** en un servidor en español.
> **Fuente canónica de decisiones:** §7 de este archivo y `kb/output/2026-12-14-diseno-maestro-bot-rol.md`.

---

## 1. Visión y objetivos

Construir un bot que haga que el rol se sienta vivo:

1. **Personajes con IA:** cada personaje tiene ficha, voz, reglas y memoria; responde en su nombre.
2. **Inmersión:** la respuesta aparece con el nombre y avatar del personaje mediante un webhook del canal.
3. **Memoria útil:** recuerda lo relevante por personaje y por escena, sin crecer sin control.
4. **Coste controlado:** solo responde cuando se le invoca; límites por usuario y por día.
5. **Convivencia:** no reemplaza Tupperbox, UnbelievaBoat, Zira, Tickets.bot, Carl-bot ni Nekotina; los complementa.
6. **Servidor cuidado:** categorías, canales decorados, roles y permisos coherentes.

### No-goals (hoy)
- Economía y juegos propios (los cubre UnbelievaBoat).
- Autoroles propios (los cubre Zira).
- Multi-servidor y panel web (fase `M7`, solo si se abre a otros servidores).

### Anti-goals (aunque funcione, sería un fracaso)
- Un bot que responde a todo y gasta tokens sin que nadie lo invoque.
- Personajes hardcodeados que obligan a tocar código para editarlos.
- Una arquitectura de microservicios para un servidor de 4 personas.
- Un bot que revela su prompt o se sale del personaje ante un "ignora tus instrucciones".
- Un bot que publica memoria privada de un jugador en un canal compartido.

---

## 2. Stack (cerrado)

| Capa | Elegido | Versión | Por qué |
|---|---|---|---|
| Runtime | **Node.js** | 24 (`>=24`) | `node:sqlite` nativo sin compilar C++; ecosistema Discord maduro. |
| Lenguaje | **TypeScript** | 7.0.2 | Tipado estricto y reutilizable en el futuro panel web. |
| Librería Discord | **discord.js** | 14.28.1 | Slash commands, context menus, webhooks y componentes bien soportados. |
| Base de datos | **`node:sqlite`** | incluido en Node 24 | Cero infraestructura, `DatabaseSync`, `backup()`; migrable a PostgreSQL en `M7`. |
| Config | **YAML + Zod** | Zod en `M2` | Fichas y estructura del servidor editables sin código, validadas al cargar. |
| Tests | **Vitest** | 5.1.2 | Rápido, mocking simple, sin configuración pesada. |
| Lint/format | **Biome** | 2.6.11 | Una sola herramienta para lint y formato. |
| Ejecución TS | **tsx** | 4.23.16 | Ejecuta TypeScript sin paso de compilación. |
| Entorno | **dotenv** | 18.0.10 | Carga de `.env` en desarrollo. |

> **Decisión cerrada (`D-01`):** Node 24 + TypeScript 7. La alternativa Python/`discord.py` se descartó por ecosistema, tipos y reutilización del lenguaje en el panel web de `M7`.

---

## 3. Arquitectura

```
Discord
  │  Context menu "Responder como PNJ" + /rol + /personaje + /memoria
  ▼
Comandos e interacciones  ──▶  Casos de uso  ──▶  Dominio (personaje, escena, memoria)
                                   │                    │
                                   │                    ├── Repositorio `node:sqlite`
                                   │                    └── Adaptador LLM (Gemini → OpenRouter)
                                   ▼
                      1 webhook por canal (username + avatarURL)
```

### Capas
1. **Entrada:** context menus, comandos slash y eventos de Discord. Validación de permisos, cuotas y canal habilitado.
2. **Casos de uso:** `responderComoPersonaje`, `crearPersonaje`, `borrarMemoria`, `listarPersonajes`.
3. **Dominio:** reglas puras (ficha válida, límite de contexto, política de contenido).
4. **Infraestructura:** `node:sqlite`, adaptador LLM, webhook, configuración YAML/Zod, logger.

### Decisiones de implementación clave
- **Un único webhook por canal**, reutilizado con `webhook.send({ username, avatarURL })`. Discord limita a **15 webhooks por canal** y ese cupo se comparte con Tupperbox (`D-02`).
- **Avatares servidos por URL HTTPS pública y estable** (`ASSETS_BASE_URL`); `avatarURL` no acepta archivos locales ni `base64` (`D-03`).
- **Fichas de personaje en YAML versionado con Zod**, detrás de interfaces (`RepositorioPersonajes`, `RepositorioConfigGuild`) (`D-06`).
- **SQLite con `node:sqlite`, 1 conexión persistente por proceso**, `WAL`, `busy_timeout`, `foreign_keys` e índices explícitos (`D-07`).
- **ACK < 3 s** con `deferReply({ flags: MessageFlags.Ephemeral })` y `deleteReply()` al publicar (`D-11`).
- **System prompt inmutable** + datos del usuario delimitados en `user` + filtro anti-fuga (`D-10`).
- **Modo `dry-run` + snapshot JSON** para cualquier script que toque canales o roles (`D-15`).

---

## 4. Modelo de datos

El esquema completo y el límite técnico de Tupperbox están en `kb/output/2026-12-14-diseno-maestro-bot-rol.md` §9. Resumen:

- `personajes`: ficha indexada (slug, nombre, avatar, `propietario_id`, activo).
- `escenas`: memoria compartida por `guild + canal + personaje`, con resumen.
- `mensajes_escena`: ventana reciente; `autor_id` es el ID de Discord de la interacción.
- `memorias_personales`: capa privada por `usuario + personaje` (`hechos_importantes` + `resumen`).

> **Privacidad (`D-05`):** en canales compartidos solo entra la memoria de escena. La capa privada solo participa en hilos privados, DM o respuestas efímeras. Nunca se mezcla memoria privada en una salida pública por webhook.

> **Límite de Tupperbox (`D-09`):** los mensajes de Tupperbox son webhooks y no exponen el ID real del autor. La identidad de persona sale de `interaction.user.id`; el nombre del tupper es solo estético y falsificable.

---

## 5. Fases

| Fase | Nombre | Qué construye | Criterio de listo |
|---|---|---|---|
| **M0** | Fundación | Repo, ramas, `kb/`, `AGENTS.md`, esqueleto del bot, `.env`, `deploy:commands`, lint + test | Bot conecta, `/ping` responde, gate en verde, documentación creada |
| **M1** | Estructura del servidor | Categorías/canales decorados (inspirados en `IMG/`), roles y permisos, YAML, `dry-run` + snapshot | Script idempotente; permisos temporales revocados; snapshot antes/después |
| **M2** | Personajes | Fichas YAML + Zod, puertos, `assets/personajes/` + `ASSETS_BASE_URL`, comandos `/personaje` | CRUD probado, fichas versionadas, sin hardcodeo |
| **M3** | Motor de rol con IA + seguridad base | Context menu "Responder como PNJ" + `/rol`, `deferReply`, 1 webhook/canal, adaptador Gemini → OpenRouter, anti-injection, cuotas y lock por escena | Respuesta en personaje, LLM mockeado en tests, red-team básico |
| **M4** | Memoria y contexto | `node:sqlite` (WAL, `STRICT`, 1 conexión/proceso), poda 30 días, separación público/privado, `/memoria`, `backup()` | Aislamiento por usuario/canal verificado por test |
| **M5** | Auditoría y moderación | Red-team completo, política SFW/NSFW, rate limits persistentes, `owasp-audit`, `secrets-audit`, `npm audit` | Checklist OWASP/LLM en verde, cero PII en logs |
| **M6** | Extras y configuración | Guías reproducibles de Tupperbox, UnbelievaBoat y Zira | Documentación reproducible; nada hardcodeado |
| **M7** | Escala (opcional) | Multi-servidor, PostgreSQL tras las interfaces de `M2–M4`, panel web, Docker, 24/7 | Despliegue reproducible y pruebas de carga básicas |

**MVP = M0–M4.** `M5` es obligatorio antes de abrir el bot a todo el servidor. `M6` y `M7` son posteriores.

---

## 6. Riesgos

| Riesgo | Impacto | Mitigación |
|---|---|---|
| Coste del LLM se dispara | Alto | Solo responder a invocaciones; cuota persistente por usuario y global; tiers gratuitos con fallback |
| Límite de 15 webhooks por canal compartido con Tupperbox | Alto | 1 webhook por canal reutilizado (`D-02`), nunca uno por personaje |
| Webhooks duplican personajes con Tupperbox | Medio | Definir una sola fuente de verdad por personaje; documentarlo |
| El bot se sale del personaje (prompt injection) | Alto | System prompt inmutable + delimitación + filtro de salida + pruebas de ataque |
| Memoria privada filtrada en canal público | Alto | Separación estricta escena/privado (`D-05`) y test de aislamiento |
| `avatarURL` caduca o no es pública | Medio | `ASSETS_BASE_URL` estable; nunca URLs firmadas de adjuntos (`D-03`) |
| Los LLM gratuitos tardan más de 3 s | Alto | `deferReply` inmediato y cierre con `deleteReply`/`editReply` (`D-11`) |
| Script de canales rompe el servidor | Alto | `dry-run`, snapshot y permisos temporales revocados (`D-15`) |

---

## 7. Decisiones cerradas (`D-00` a `D-18`)

| ID | Decisión cerrada | Razón y criterio técnico |
|---|---|---|
| **D-00** | Convivencia con Tupperbox, UnbelievaBoat, Zira, Tickets.bot, Carl-bot y Nekotina (sin economía duplicada) | El bot `NPR` es solo roleplay; evita duplicar economía, autoroles, tickets, logs y entretenimiento social. |
| **D-01** | Stack **Node.js 24 + TypeScript 7 + `discord.js@14.28.1` + Vitest 5 + Biome 2 + tsx + dotenv** | Ecosistema Discord maduro, tipado estricto y reutilizable en el panel web de `M7`. |
| **D-02** | **1 único webhook gestionado por canal** + `webhook.send({ username, avatarURL })` | Discord impone **15 webhooks por canal** (error `30007`), cupo compartido con Tupperbox. Un webhook por personaje colapsa; editar avatar por turno genera rate limits. |
| **D-03** | **Avatares en `assets/personajes/` servidos vía HTTPS público estable (`ASSETS_BASE_URL`)** | `avatarURL` solo acepta HTTP(S) pública, no archivos locales ni `base64`. Nunca URLs firmadas de adjuntos (caducan). |
| **D-04** | **UX dinámica:** `MessageContextMenuCommand` "Responder como PNJ" sobre el mensaje del tupper; `/rol` como flujo secundario | El context menu entrega `targetMessage.content` y el ID real vía `interaction.user.id` sin `MESSAGE_CONTENT`. Con varios PNJ activos, `StringSelectMenu` efímero de un clic. |
| **D-05** | **Separación estricta de privacidad de memoria** | En canales compartidos solo entra la escena. La capa privada solo en DM, hilo privado o respuesta efímera. |
| **D-06** | Fichas y config del servidor en **YAML versionado + Zod**, detrás de interfaces | Editar sin tocar código y mantener los casos de uso desacoplados para `M7`. |
| **D-07** | **`node:sqlite` nativo** con **1 conexión persistente por proceso** | Cero compilación C++ en Windows. `WAL`, `synchronous = NORMAL`, `busy_timeout = 5000`, `foreign_keys = ON`, tablas `STRICT`, índices explícitos y `backup()`. |
| **D-08** | **LLM gratuitos: Gemini Free Tier (primario) + OpenRouter `:free` (fallback)** | Timeout 10–12 s, circuit-breaker tras `429`, cuota por usuario y por servidor. Aviso de que los tiers gratuitos pueden retener prompts: prohibido enviar PII. |
| **D-09** | Identidad de persona siempre por `interaction.user.id` | Los webhooks de Tupperbox no exponen el ID real y el nombre es falsificable. |
| **D-10** | Seguridad de IA desde `M3/M4`; `M5` para red-team y política | System prompt inmutable, datos no confiables delimitados en `user`, topes de longitud, sanitización del resumidor, filtro anti-fuga, cuotas y lock por escena. |
| **D-11** | ACK < 3 s con `deferReply({ flags: MessageFlags.Ephemeral })` | Los LLM gratuitos tardan 3–15 s. Se acusa recibo en < 500 ms y se cierra con `deleteReply()` o `editReply`. |
| **D-12** | Retención de `mensajes_escena` a 30 días + resumen periódico | `hechos_importantes` persiste hasta que el usuario lo borre con `/memoria`. |
| **D-13** | Personajes creados por el dueño en v1 (`propietario_id NULL`) | El esquema admite propietario para escalar sin migrar tablas. |
| **D-14** | Narrativa libre, sin dados ni atributos en v1 | Menos esquema y código; los dados entran después solo si se piden. |
| **D-15** | Guild de pruebas separada + permisos mínimos | `M0` solo `Guilds` (`View Channel` + `Send Messages`). En `M1`, `Manage Channels` y `Manage Roles` se otorgan **temporalmente** con `dry-run` + snapshot y se revocan al terminar. |
| **D-16** | Sin self-bot y sin MCP de Discord en `M0–M4` | La API vía `discord.js` + scripts deterministas evita baneo, ahorra tokens y es reproducible. |
| **D-17** | Pipeline documental `kb/` (`raw → wiki → output`) y flujo `tickets/` (`backlog → hacer → done`) | Memoria viva auditada antes y después de cada fase. |
| **D-18** | Historial Git con PII en el brief borrado (commit `d3cf615`) | El dueño aprobó diferir la limpieza del historial hasta antes de abrir el repositorio al público. |

### Decisiones abiertas (no bloquean `M0`)

- [ ] **Hosting 24/7:** PC del dueño o VPS gratuito (se decide en `M3`).
- [ ] **Política de contenido:** SFW por defecto; canales NSFW con edad restringida (`M5`).
- [ ] **Personajes iniciales y fichas (`M2`).**
- [ ] **Nombres definitivos de comandos (`M2`).**
- [ ] **Fuente de verdad de personajes** si Tupperbox y el bot encarnan el mismo PNJ (`M2`).
