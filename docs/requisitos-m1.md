# Requisitos — M1: Estructura, roles y decoracion del servidor

## 1. Identificacion

| Campo | Valor |
|---|---|
| Modulo / feature | Sincronizacion de categorias, canales decorados y roles desde YAML |
| Fase (`M0`–`M7`) | M1 |
| Rama | `feature/m1-estructura-servidor` |
| Autor | Equipo + Dueno |
| Fecha | 2026-12-14 |
| Estado | aprobado |

## 2. Problema y objetivo

- **Problema:** el servidor de Discord esta casi vacio (`#general`, `#memes`, `#comandos`, `#multimedia`, `#arte` y voz `General`), sin estructura para rol multi-mundo, economia, soporte por tickets, staff ni zona NSFW (+18).
- **Objetivo:** dejar un configurador YAML versionado (`config/servidor.yaml`) validado con Zod y un CLI idempotente (`server:snapshot`, `server:dry-run`, `server:apply`) con estetica **A — Umbral Fracturado** que conserve y reubique los canales existentes sin borrar nada.
- **Por que ahora:** antes de crear personajes (`M2`) o motor de IA (`M3`), el servidor necesita categorias, canales, roles y permisos coherentes.

## 3. Usuarios y contexto

- **Quien lo usa:** dueno/staff al sincronizar la estructura desde CLI; jugadores al navegar el servidor.
- **Donde:** primero en la guild de pruebas, luego en el servidor principal tras inspeccionar su snapshot.
- **Volumen esperado:** 4 roles base, 9 categorias y ~20 canales.

## 4. Alcance

### Dentro
- Esquema Zod estricto (`src/servidor/esquemaServidor.ts`) para roles, categorias, canales, perfiles de acceso y `conservarDesde`.
- Configuracion declarativa `config/servidor.yaml` en estetica **A — Umbral Fracturado** (dark fantasy + sci-fi + multi-mundos, sin off-rol, conservando los 6 canales existentes y la plantilla de fichas intacta).
- Captura de snapshot JSON sin PII en `datos/snapshots/` (`--snapshot`, previo en `--dry-run`, previo y posterior en `--apply`).
- Planificador idempotente (`src/servidor/planificador.ts`) sin operaciones destructivas.
- Traductor de perfiles de acceso a `permissionOverwrites` de Discord, garantizando acceso al propio bot en `nsfw` y `staff_privado`.
- CLI (`src/servidor/cliEstructura.ts`) con `--snapshot`, `--dry-run` y `--apply`.

### Fuera (no-goals)
- Borrado o archivado destructivo de canales o roles existentes.
- Implementacion de logica de economia, autoroles o bot de tickets (los cubren UnbelievaBoat, Zira y bot dedicado externo).
- Definicion definitiva del lore o comandos de IA (`M2`/`M3`).

### Anti-goals (aunque funcione, seria un fracaso)
- Borrar mensajes o canales ya existentes (incluida la plantilla de fichas del dueno).
- Dejar al bot bloqueado fuera de canales `nsfw` o `staff_privado`.
- Pedir permiso `Administrator` o mantener `ManageChannels`/`ManageRoles` activos en produccion despues de aplicar `M1`.

## 5. Requisitos funcionales

| ID | Requisito | Criterio de aceptacion (verificable) | Prioridad |
|---|---|---|---|
| RF-01 | Validar `config/servidor.yaml` con Zod estricto | `tests/servidor/esquemaServidor.test.ts` aprueba `config/servidor.yaml` y rechaza campos extra, duplicados y `nsfw` invalido | MUST |
| RF-02 | Conservar y reubicar canales existentes | `planificarCambios` empareja `#general`, `#memes`, `#comandos`, `#multimedia`, `#arte` y voz `General` por `conservarDesde` sin borrar canales extra | MUST |
| RF-03 | Idempotencia | Una segunda ejecucion de `planificarCambios` sobre el estado resultante produce 0 creaciones y 0 actualizaciones | MUST |
| RF-04 | `dry-run` sin mutaciones | `ejecutarSincronizacion({ modo: 'dry-run' })` guarda snapshot previo y no invoca crear/actualizar en el puerto | MUST |
| RF-05 | `apply` con snapshots antes/despues y validacion de permisos | `ejecutarSincronizacion({ modo: 'apply' })` verifica `ManageChannels` y `ManageRoles` antes de mutar y guarda snapshot previo y posterior | MUST |
| RF-06 | Permisos por perfil + acceso del bot | `nsfw` requiere rol `Verificado` (sin `+18`) y flag `nsfw: true`; `staff_privado` y `nsfw` conceden acceso explicito al `botId` | MUST |

## 6. Requisitos no funcionales

| ID | Requisito | Metrica / criterio | Prioridad |
|---|---|---|---|
| RNF-01 | Legibilidad | Funciones `<= 25` lineas, `<= 3` parametros, anidacion `<= 3`, cero `any`, cero emojis en `src/` | MUST |
| RNF-02 | Seguridad | Token fuera de codigo/logs/snapshots; permisos temporales `ManageChannels` y `ManageRoles` revocados tras aplicar | MUST |
| RNF-03 | Determinismo | Scripts repetibles, sin hardcodeo de IDs en codigo | MUST |

## 7. Datos y persistencia

- Configuracion declarativa en `config/servidor.yaml` (versionado en Git).
- Snapshots JSON en `datos/snapshots/` (excluido de Git por `datos/*`, solo IDs/nombres/tipos de canales y roles, sin PII de usuarios).

## 8. Seguridad y abuso

- **Permisos temporales:** autorizar `ManageChannels` + `ManageRoles` (`268504080` junto con permisos base) solo para ejecutar `--apply`, y revocarlos inmediatamente despues dejando permisos de runtime (`ViewChannel`, `SendMessages`, `ReadMessageHistory`). `Administrator` prohibido.
- **NSFW:** todo canal en `abismo` lleva `nsfw: true` a nivel de Discord API y visibilidad restringida al rol `Verificado` y `Staff`.

## 9. Aprobacion

- **Dueno:** aprobado el 2026-12-14 (estetica A — Umbral Fracturado, rol `Verificado` sin `+18`, conservar canales existentes, zona NSFW, soporte para bot de tickets externo, regla tipografica Fraktur en categorias / Small Caps en canales / Serif Bold en roles).
