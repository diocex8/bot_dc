# Checklist para aplicar la estructura al servidor REAL (`M1 → Producción`)

> **Regla ODD:** Nunca ejecutar `--apply` en el servidor real sin haber inspeccionado antes su `--snapshot` y su `--dry-run`.

---

## Paso 1 — Conectar `NPR` en modo solo lectura al servidor real

1. Invita tu bot `NPR` al **servidor real** con permisos mínimos de lectura únicamente:
   `View Channels` + `Read Message History` + `Send Messages` (`3072`). **Sin `Manage Channels`, sin `Manage Roles` y sin `Administrator`.**
2. En tu archivo `.env` local, cambia `DISCORD_GUILD_ID` por el ID de tu **servidor real** (guardando en un comentario el ID del servidor de pruebas para alternar cuando quieras).

## Paso 2 — Capturar snapshot y revisar tu plantilla de fichas

```powershell
npm run server:snapshot
```

1. Abre el archivo JSON recién creado en `datos/snapshots/snapshot-<ID_REAL>-....json`.
2. Revisa los nombres exactos de:
   - Tu canal actual donde guardas la **plantilla de fichas**.
   - Los canales `#general`, `#memes`, `#comandos`, `#multimedia`, `#arte`, voz `General` y cualquier otro canal que quieras conservar.
3. Si el canal de tu plantilla se llama distinto a `│·🏷️·ꜰɪᴄʜᴀꜱ` (o quieres mantenerlo aparte como canal solo-lectura dentro de `· 🗝️ 𝔯𝔢𝔤𝔦𝔰𝔱𝔯𝔬 ·`), añádelo a `config/servidor.yaml` antes de seguir.

## Paso 3 — Simular sin tocar nada (`dry-run`)

```powershell
npm run server:dry-run
```

Verifica en la salida JSON:
- `canalesAActualizar` muestra exactamente los canales existentes que quieres decorar y reubicar.
- Ningún canal con mensajes o tu plantilla queda fuera de lugar (recuerda: nuestro script **nunca borra canales**).

## Paso 4 — Aplicar con permisos temporales y comprobar idempotencia

1. En tu servidor real (**Ajustes del servidor → Roles → `NPR`**), activa temporalmente **Gestionar canales** y **Gestionar roles**, y sube el rol `NPR` arriba (debajo de tu rol de dueño).
2. Ejecuta:
   ```powershell
   npm run server:apply
   npm run server:dry-run
   ```
3. Confirma que el segundo `dry-run` imprime `Cambios totales: 0`.

## Paso 5 — Revocar permisos temporales y activar bots externos

1. Vuelve a **Ajustes del servidor → Roles → `NPR`** y **apaga** `Gestionar canales` y `Gestionar roles`.
2. Sigue en orden:
   - [01-textos-umbral-fracturado.md](./01-textos-umbral-fracturado.md) (pegar textos oficiales).
   - [02-guia-bots-administracion-tickets.md](./02-guia-bots-administracion-tickets.md) (AutoMod, Carl-bot, Tickets.bot).
   - [03-guia-economia-entretenimiento-rol.md](./03-guia-economia-entretenimiento-rol.md) (UnbelievaBoat, Nekotina sin economía duplicada, Zira, Tupperbox).
3. Vuelve a dejar `DISCORD_GUILD_ID` apuntando al servidor de pruebas en `.env` para cuando empecemos `M2` (personajes).
