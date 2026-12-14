---
tipo: output
estado: final
tema: [discord, rol, arquitectura, planificacion]
fuente: "Sesión de diseño 2026-12-14 con el dueño"
creado: 2026-12-14
validado: 2026-12-14
formato: "markdown-auditable-v1"
---

# Diseño maestro — Bot de Rol para Discord (borrador para aprobación)

> **Resumen:** bot de rol con IA, convive con Tupperbox/UnbelievaBoat/Zira, responde en personaje mediante webhook y guarda memoria por usuario/canal.

## 1. Intención y porqué

El servidor es joven (4 usuarios en línea, canales básicos). El dueño quiere una experiencia de roleplay viva: personajes con personalidad, reglas y memoria, sin reemplazar las herramientas que ya funcionan. El bot debe ser simple de mantener, barato de operar y seguro frente a abuso.

## 2. Objetivos

- Responder en personaje con IA, con nombre y avatar propios.
- Permitir varios personajes, editables sin tocar código.
- Recordar contexto relevante por usuario, personaje y canal.
- Controlar coste y abuso (solo responde a invocaciones, límites).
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

## 5. Restricciones

- Windows 11, Python 3.14.2 y Node 24.16 disponibles; `orca` 1.4.291.
- Repositorio remoto `diocex8/bot_dc` (vacío al inicio).
- Nunca trabajar en `main`; una rama por feature.
- Documentación y tests antes de merge.
- Nada de secretos ni IDs en el código.

## 6. Enfoques considerados

### A. Personaje por webhook + comandos slash (elegido)
- **Cómo:** `/rol <personaje> <texto>` genera la respuesta con el LLM y la publica por webhook con el nombre/avatar del personaje.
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

## 7. Decisiones tomadas

| ID | Decisión | Razón |
|---|---|---|
| D-00 | Convivencia con Tupperbox/UnbelievaBoat/Zira | El bot es solo de rol; no duplicar economía ni autoroles |
| D-01 | Respuesta vía webhook con nombre/avatar del personaje | Inmersión sin reescribir Discord |
| D-02 | Fichas de personaje en YAML versionado | Editar sin tocar código; validación al cargar |
| D-03 | SQLite local con WAL | Cero infraestructura; suficiente para el volumen actual |
| D-04 | Adaptador de LLM intercambiable | Cambiar de proveedor sin tocar dominio |
| D-05 | Memoria = ventana reciente + resumen | Coste y latencia acotados |
| D-06 | Solo responde cuando se le invoca | Control de coste y spam |
| D-07 | Documentación tipo `kb/` (raw → wiki → output) | Memoria del proyecto y menos repetición de errores |
| D-08 | Stack: Node 24 + TypeScript + discord.js | Ecosistema Discord, tipos y reutilización para el panel web |
| D-09 | Memoria de escena compartida (canal + personaje) + capa personal (usuario + personaje) | Todos ven la misma escena, pero cada jugador tiene su vínculo privado con el personaje |
| D-10 | Identidad de persona por ID de Discord en `/rol`; el tupper solo aporta el nombre visible | Los mensajes de webhook (Tupperbox) no exponen el ID real del autor |
| D-11 | Personajes creados por el dueño en v1, con `propietario_id` para escalar a personajes de jugador | Permite abrir la creación sin migrar el esquema |
| D-12 | Narrativa libre, sin dados ni atributos | Menos esquema y menos código; los dados entran después si se piden |
| D-13 | Modelos gratuitos con adaptador y fallback | Sin presupuesto; hay que asumir límites de cuota y latencia |
| D-14 | Avatares en `assets/personajes/` | Sin dependencia de URLs externas |
| D-15 | Guild de pruebas separada | Probar webhooks y comandos sin riesgo en el servidor real |

## 8. Cómo funciona (flujo)

1. El usuario ejecuta `/rol <personaje> <texto>` en un canal permitido.
2. Se valida: personaje activo, canal habilitado, límite de uso, permisos.
3. Se recupera la ficha del personaje y la memoria reciente de ese usuario/canal/personaje.
4. Se construye el prompt (system prompt inmutable + ficha + memoria + mensaje).
5. El adaptador LLM genera la respuesta.
6. Un filtro de salida bloquea fugas del prompt, contenido prohibido y respuestas vacías.
7. Se publica por webhook con el nombre/avatar del personaje.
8. Se guardan mensaje y respuesta; si la ventana crece, se resume.

## 9. Datos

### 9.1 Límite técnico de Tupperbox (importante)

Los mensajes de Tupperbox llegan como **webhooks**: Discord no expone el ID real de la persona que los envió. Por eso "reconocer a la persona por su tupper" no es fiable ni seguro (cualquiera puede crear un webhook con el mismo nombre).

- **Identidad de persona:** el ID de Discord que viaja en `/rol`. Es la única fuente confiable.
- **Identidad visible del personaje:** el nombre/avatar del tupper o del webhook.
- **Vínculo opcional:** `/personaje vincular-tupper <nombre>` asocia un nombre de tupper a una ficha, pero se documenta como frágil y solo estético.

### 9.2 Modelo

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
- `hechos_importantes` persiste hasta que el usuario lo borre.
- Configuración de canales/roles en YAML, no en SQL.

## 10. Seguridad

- Token de Discord en `.env`; nunca en código, logs ni chat.
- Permisos mínimos: webhooks, enviar mensajes, leer historial, comandos slash.
- System prompt inmutable; el texto del usuario es dato, no instrucción.
- Filtro de salida y pruebas de prompt injection.
- Memoria borrable por el usuario (`/memoria borrar`).
- Logs sin PII ni contenido privado.

## 11. Decisiones cerradas y pendientes

### Cerradas (2026-12-14)
- Stack: Node 24 + TypeScript + discord.js.
- Memoria: escena compartida (canal + personaje) + capa personal (usuario + personaje).
- Entrada: `/rol` con el texto en el comando (sin intent privilegiado).
- Personajes: los crea el dueño en v1; el esquema ya admite propietarios.
- Narrativa libre, sin dados.
- Modelos gratuitos; sin presupuesto por ahora.
- Retención: 30 días de escena; memoria importante curada por el usuario.
- Avatares locales; guild de pruebas separada.

### Pendientes (no bloquean M0)
- **Proveedor gratuito de LLM:** Gemini free tier, Groq u OpenRouter; se decide en M3.
- **Hosting 24/7:** PC del dueño o VPS gratuito; se decide en M3.
- **Política de contenido:** SFW por defecto; canales NSFW con edad restringida (M5).
- **Personajes iniciales:** cuántos y sus fichas (M2).
- **Nombres definitivos de comandos** (M2).

## 12. Qué queda en manos del constructor

- Estructura exacta de carpetas y nombres de módulos.
- Esquema final de YAML de personaje.
- Estrategia de resumen de memoria (cuándo y con qué modelo).
- Diseño de los tests y del modo `dry-run`.
- Detalles de la decoración de canales (a partir de las referencias del dueño).

## 13. Criterio de aprobación

El dueño aprueba este documento. Las decisiones de §11 están cerradas; el proveedor gratuito de LLM y el hosting se fijan en `M3`. Al aprobar, se crea la rama `feat/m0-fundacion` y se ejecuta el plan de `M0`.
