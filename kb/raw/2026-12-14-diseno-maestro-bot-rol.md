---
tipo: raw
estado: crudo
tema: [discord, rol, arquitectura, planificacion]
fuente: "Sesión de diseño 2026-12-14 con el dueño"
creado: 2026-12-14
validado: null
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

- `personajes`: índice de fichas (slug, nombre, avatar, activo).
- `conversaciones`: usuario + personaje + canal, con resumen.
- `mensajes`: ventana reciente, con índice por conversación y fecha.
- Configuración de canales/roles en YAML, no en SQL.

## 10. Seguridad

- Token de Discord en `.env`; nunca en código, logs ni chat.
- Permisos mínimos: webhooks, enviar mensajes, leer historial, comandos slash.
- System prompt inmutable; el texto del usuario es dato, no instrucción.
- Filtro de salida y pruebas de prompt injection.
- Memoria borrable por el usuario (`/memoria borrar`).
- Logs sin PII ni contenido privado.

## 11. Lo que queda por decidir (dueño)

- **Stack:** Node/TypeScript (recomendado) vs Python.
- **Proveedor de LLM:** Gemini, OpenAI, Anthropic u otro; modelo y presupuesto mensual.
- **Hosting:** PC, VPS o PaaS; ¿24/7?
- **Contenido:** SFW por defecto; ¿canales NSFW con edad restringida?
- **Personajes:** cuántos para la primera versión y quién escribe las fichas.
- **Comandos:** nombres definitivos.

## 12. Qué queda en manos del constructor

- Estructura exacta de carpetas y nombres de módulos.
- Esquema final de YAML de personaje.
- Estrategia de resumen de memoria (cuándo y con qué modelo).
- Diseño de los tests y del modo `dry-run`.
- Detalles de la decoración de canales (a partir de las referencias del dueño).

## 13. Criterio de aprobación

El dueño aprueba este documento, elige el stack y responde las decisiones de §11 que bloquean `M0`. Después se escribe el plan de implementación y se crea la rama `feat/m0-fundacion`.
