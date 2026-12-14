# PLANNING — Bot de Rol para Discord

> **Fecha:** 14-Dic-2026 · **Estado:** diseño en revisión (pre-código).
> **Producto:** bot de rol con IA que convive con Tupperbox, UnbelievaBoat y Zira en un servidor de roleplay en español.

---

## 1. Visión y objetivos

Construir un bot que haga que el rol se sienta vivo:

1. **Personajes con IA:** cada personaje tiene ficha, voz, reglas y memoria; responde en su nombre.
2. **Inmersión:** la respuesta aparece con el nombre y avatar del personaje (webhook), como en Tupperbox.
3. **Memoria útil:** recuerda lo relevante por usuario, personaje y canal, sin crecer sin control.
4. **Coste controlado:** solo responde cuando se le invoca; límites por usuario y por día.
5. **Convivencia:** no reemplaza Tupperbox, UnbelievaBoat ni Zira; los complementa.
6. **Servidor cuidado:** categorías, canales decorados, roles y permisos coherentes.

### No-goals (hoy)
- Economía propia y juegos propios (los cubre UnbelievaBoat).
- Autoroles propios (los cubre Zira).
- Multi-servidor y panel web (fase `M7`, solo si se abre a otros servidores).

### Anti-goals (aunque funcione, sería un fracaso)
- Un bot que responde a todo y gasta tokens sin que nadie lo invoque.
- Personajes hardcodeados que obligan a tocar código para editarlos.
- Una arquitectura de microservicios para un servidor de 4 personas.
- Un bot que revela su prompt o se sale del personaje ante un "ignora tus instrucciones".

---

## 2. Stack

| Capa | Propuesta | Por qué |
|---|---|---|
| Runtime | **Node.js 24 + TypeScript** | Ecosistema Discord más maduro; tipos; mismo lenguaje para el futuro panel web. |
| Librería Discord | **discord.js v14** | Slash commands, webhooks, componentes y permisos bien soportados. |
| Base de datos | **SQLite** (local, WAL) | Cero infraestructura; suficiente para un servidor pequeño; migrable a PostgreSQL en `M7`. |
| Tests | **Vitest** | Rápido, sin configuración pesada, mocking simple. |
| Lint/format | **Biome** | Una sola herramienta para lint + formato; menos configuración que ESLint+Prettier. |
| LLM | **Adaptador propio** (proveedor por definir) | Permite cambiar de proveedor sin tocar el dominio. |
| Config | **YAML versionado** | Personajes, canales y roles editables sin código. |

> **Alternativa Python:** `discord.py` + pytest + ruff. Se elige Node/TS por ecosistema Discord y por el panel web futuro. **Pendiente de confirmación del dueño.**

---

## 3. Arquitectura (opción A elegida)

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

### Capas
1. **Entrada:** comandos slash y eventos de Discord. Validación de permisos y límites.
2. **Casos de uso:** `responderComoPersonaje`, `crearPersonaje`, `borrarMemoria`, `listarPersonajes`.
3. **Dominio:** reglas puras (ficha válida, límite de contexto, política de contenido).
4. **Infraestructura:** SQLite, adaptador LLM, webhook, configuración YAML, logs.

### Decisiones clave
- **Webhook por canal/personaje** (cacheado), no un webhook por mensaje.
- **Ficha de personaje en YAML** con validación al cargar; el código no contiene personajes.
- **Memoria:** últimos N mensajes + resumen periódico; borrable por el usuario.
- **System prompt inmutable** + filtro de salida anti-fuga.
- **Modo `dry-run`** para cualquier script que toque canales o roles.

---

## 4. Modelo de datos (borrador)

```sql
-- Personajes (la ficha vive en YAML; aquí solo el índice y el estado)
CREATE TABLE personajes (
  id            INTEGER PRIMARY KEY,
  slug          TEXT NOT NULL UNIQUE,
  nombre        TEXT NOT NULL,
  avatar_url    TEXT,
  activo        INTEGER NOT NULL DEFAULT 1,
  creado_en     TEXT NOT NULL,
  actualizado_en TEXT NOT NULL
);

-- Conversaciones por usuario + personaje + canal
CREATE TABLE conversaciones (
  id            INTEGER PRIMARY KEY,
  usuario_id    TEXT NOT NULL,
  personaje_id  INTEGER NOT NULL REFERENCES personajes(id),
  canal_id      TEXT NOT NULL,
  resumen       TEXT,
  actualizado_en TEXT NOT NULL,
  UNIQUE (usuario_id, personaje_id, canal_id)
);

-- Mensajes (ventana reciente; el contenido es dato sensible)
CREATE TABLE mensajes (
  id              INTEGER PRIMARY KEY,
  conversacion_id INTEGER NOT NULL REFERENCES conversaciones(id) ON DELETE CASCADE,
  rol             TEXT NOT NULL CHECK (rol IN ('usuario','personaje')),
  contenido       TEXT NOT NULL,
  creado_en       TEXT NOT NULL
);

CREATE INDEX idx_mensajes_conversacion ON mensajes(conversacion_id, creado_en);
CREATE INDEX idx_conversaciones_usuario ON conversaciones(usuario_id);
```

> El cifrado en reposo se decide en `M4` según el nivel de sensibilidad. Si se guarda contenido privado, se cifra y se documenta la clave.

---

## 5. Fases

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

**MVP = M0–M4.** `M5` es obligatorio antes de abrir el bot a todo el servidor. `M6` y `M7` son posteriores.

---

## 6. Riesgos

| Riesgo | Impacto | Mitigación |
|---|---|---|
| Coste del LLM se dispara | Alto | Solo responder a invocaciones; límite por usuario/día; modelo barato por defecto |
| Webhooks duplican personajes con Tupperbox | Medio | Definir una sola fuente de verdad por personaje; documentarlo |
| El bot se sale del personaje (prompt injection) | Alto | System prompt inmutable + filtro de salida + pruebas de ataque |
| Memoria con datos privados | Alto | Borrado por usuario, retención definida, cifrado si aplica |
| Script de canales rompe el servidor | Alto | `dry-run`, snapshot y permisos mínimos |
| Stack elegido no encaja con el dueño | Medio | Confirmar Node/TS vs Python antes de `M0` |

---

## 7. Decisiones abiertas

- [ ] **D-01 Stack:** Node/TypeScript (propuesta) vs Python.
- [ ] **D-02 Proveedor de LLM:** Gemini, OpenAI, Anthropic u otro; modelo y presupuesto.
- [ ] **D-03 Hosting:** PC del dueño, VPS o PaaS; requisito 24/7.
- [ ] **D-04 Política de contenido:** SFW por defecto, canales NSFW con edad restringida.
- [ ] **D-05 Personajes iniciales:** cuántos y quién escribe las fichas.
- [ ] **D-06 Comandos:** nombres definitivos en español.
