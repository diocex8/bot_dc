---
tipo: wiki
estado: validada
tema: [arquitectura, discord, webhooks, memoria]
fuente: "Diseño aprobado 2026-12-14 + auditoría inicial"
creado: 2026-12-14
validado: 2026-12-14
---

# Arquitectura del bot de rol

> Documento de referencia para cualquier módulo de `M0`–`M7`. Las decisiones citadas (`D-xx`) están definidas en `PLANNING.md` §7.

## 1. Forma general

Un solo proceso Node 24 con dos entradas y cuatro capas:

```
Discord
  │  context menu "Responder como PNJ" + /rol + /personaje + /memoria
  ▼
Interacciones  ──▶  Casos de uso  ──▶  Dominio
                        │                 │
                        │                 ├── Repositorio node:sqlite
                        │                 └── Adaptador LLM
                        ▼
              Webhook único del canal (username + avatarURL)
```

| Capa | Responsabilidad | No debe hacer |
|---|---|---|
| Interacciones | Validar permisos, canal y cuota; ACK rápido | Lógica de negocio ni SQL |
| Casos de uso | Orquestar personaje, escena, límites y LLM | Formatear mensajes de Discord |
| Dominio | Reglas puras: ficha válida, presupuesto de contexto, política de contenido | Conocer `discord.js` |
| Infraestructura | SQLite, LLM, webhook, YAML/Zod, logger | Decidir reglas del juego |

Dependencias siempre hacia interfaces (`RepositorioPersonajes`, `RepositorioConfigGuild`, `ProveedorLLM`), nunca hacia implementaciones. Eso permite migrar a PostgreSQL y multi-servidor en `M7` sin tocar el dominio (`D-06`).

## 2. Webhooks: la restricción que condiciona todo

- Discord permite **15 webhooks por canal** (error `30007`) y ese cupo lo comparte Tupperbox.
- Por eso se usa **1 webhook por canal**, reutilizado con `webhook.send({ username, avatarURL })` (`D-02`).
- `avatarURL` solo acepta **HTTPS pública**. No acepta archivo local ni `base64`. Los avatares se sirven desde `ASSETS_BASE_URL` (`D-03`).
- `username`: 1–80 caracteres, sin `discord` ni `clyde`.
- Mensajes: máximo **2000 caracteres**; el publicador hace chunking.
- Cachear el webhook por canal en memoria y recrearlo si devuelve `Unknown Webhook`.

## 3. Identidad

- La persona siempre es `interaction.user.id` (`D-09`).
- Los mensajes de Tupperbox son webhooks: no exponen el autor real y el nombre es falsificable.
- El nombre del tupper solo decora. Nunca autoriza, nunca identifica para memoria personal.

## 4. Memoria

Dos capas con reglas de exposición distintas (`D-05`):

| Capa | Clave | Dónde se usa | Retención |
|---|---|---|---|
| Escena (pública) | `guild + canal + personaje` | Cualquier canal del servidor | `mensajes_escena` 30 días + resumen persistente |
| Personal (privada) | `guild + usuario + personaje` | DM, hilo privado o respuesta efímera | `hechos_importantes` hasta borrado por el usuario |

Reglas duras:
1. La capa privada **jamás** se inyecta en una respuesta pública por webhook.
2. `escenas.resumen` solo resume lo que ocurrió en el canal.
3. `hechos_importantes` tiene tope de longitud e ítems y se trata como dato no confiable (`D-10`).
4. El usuario puede borrar su capa personal con `/memoria borrar`.

## 5. Motor de IA

Flujo obligatorio por turno:

1. `deferReply({ flags: MessageFlags.Ephemeral })` en menos de 3 s (`D-11`).
2. Lock en memoria por `guild + canal + personaje` para evitar turnos cruzados.
3. Prompt: system inmutable + ficha; datos del usuario delimitados en `user`.
4. Adaptador: Gemini Free (timeout 10–12 s) → fallback OpenRouter `:free` (`D-08`).
5. `429` o fallo: circuit-breaker, `editReply` efímero con mensaje genérico, sin stack trace.
6. Filtro anti-fuga (prompt, claves, instrucciones internas) y chunking.
7. Publicación por webhook y persistencia del turno.

## 6. Base de datos

`node:sqlite` nativo, una sola conexión persistente por proceso (`D-07`):

- `PRAGMA journal_mode = WAL`
- `PRAGMA synchronous = NORMAL`
- `PRAGMA busy_timeout = 5000`
- `PRAGMA foreign_keys = ON`
- Tablas `STRICT`, índices explícitos en claves foráneas, `backup()` para respaldos.

La base vive en `datos/`, fuera de carpetas sincronizadas con la nube y fuera de git.

## 7. Configuración

- Personajes y estructura del servidor en YAML versionado, validado con Zod al cargar (`D-06`).
- Regla tipográfica de Discord (`M1+`): categorías en Fraktur (`𝔪𝔢𝔯𝔠𝔞𝔡𝔬`), canales en Small Caps (`ᴍᴇʀᴄᴀᴅᴏ`) y roles en Serif Bold (`𝐒𝐭𝐚𝐟𝐟`). El código resuelve roles normalizando con `NFKD` (`normalizarClaveSemantica`).
- Secretos solo en `.env` o en el gestor del hosting.
- Ningún ID de canal, rol o servidor hardcodeado.

## 8. Camino a `M7`

1. Las interfaces de `M2–M4` permiten cambiar SQLite por PostgreSQL.
2. Un adaptador por servidor encapsula la configuración multi-guild.
3. El panel web consume una API propia detrás de autenticación; ninguna clave llega al navegador.

## 9. Errores de arquitectura prohibidos

- Un webhook por personaje y canal.
- Pasar `Buffer` o `base64` a `avatarURL`.
- Mezclar memoria privada en la escena pública.
- Abrir y cerrar una conexión SQLite por consulta.
- Responder al usuario antes de `deferReply` en un flujo que puede tardar más de 3 s.
- Poner texto del usuario en el rol `system`.

## Relacionadas

- [[wiki/INDEX]]
- [[wiki/errores-conocidos]]
- [[wiki/reglas-prompting]]
- [[output/2026-12-14-diseno-maestro-bot-rol]]
