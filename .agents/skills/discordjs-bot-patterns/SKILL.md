---
name: discordjs-bot-patterns
description: "Patrones verificados de discord.js 14.28.1 para bot_dc: intents minimos, comandos slash, context menus, deferReply, webhooks de canal, permisos, errores y deploy de comandos. Usala al implementar o revisar cualquier interaccion con Discord."
---

# Patrones de discord.js 14.28.1 (bot_dc)

## 1. Cliente e intents

```ts
import { Client, GatewayIntentBits } from 'discord.js';

export function crearCliente(): Client {
  return new Client({ intents: [GatewayIntentBits.Guilds] });
}
```

- Solo `Guilds` en `M0`. `MessageContent` y `GuildMembers` son privilegiados y requieren aprobacion escrita.
- `Events.ClientReady` con `cliente.once` para no re-registrar en cada recarga de `tsx watch`.
- `cliente.login(token)` dentro de `try/catch`; en fallo, log sin token y `process.exitCode = 1`.

## 2. Registro de comandos

- El registro vive en `npm run deploy:commands`, **no** en el arranque del bot: `tsx watch` recarga muchas veces y satura la API.
- Global (`application.commands.set(payload)`) tarda en propagarse; en desarrollo se registra por guild (`set(payload, guildId)`).
- `cliente.application` puede ser `null` si el cliente no esta listo: comprobar y lanzar un error claro.

## 3. Interacciones

### Comando slash

```ts
await interaccion.deferReply({ flags: MessageFlags.Ephemeral });
// trabajo lento (> 3 s)
await interaccion.deleteReply();
```

- Discord invalida la interaccion a los ~3 s: siempre ACK antes de llamar a un LLM.
- `MessageFlags.Ephemeral` para errores y para el ACK de rol.
- Un router unico envuelve `execute` en `try/catch`, loguea sin propagar y responde con un mensaje generico si `!interaccion.replied && !interaccion.deferred`.

### Context menu sobre el mensaje de un tupper

- `MessageContextMenuCommand` entrega `targetMessage.content` y `targetMessage.author.username` **sin** `MESSAGE_CONTENT`.
- La identidad real es `interaction.user.id`; el nombre del tupper solo decora.
- Nombre del comando en minusculas, sin emojis.

### Componentes

- `StringSelectMenu` efimero cuando hay varios personajes activos: un clic, sin escribir.
- Toda interaccion de componente responde o actualiza dentro de los 3 s.

## 4. Webhooks

- **1 webhook por canal**, cacheado en memoria y reutilizado:

```ts
await webhook.send({ content, username, avatarURL, allowedMentions: { parse: [] } });
```

- Limite duro: **15 webhooks por canal** (error `30007`), cupo compartido con Tupperbox.
- `avatarURL` debe ser HTTPS publica y estable. No acepta archivo local ni `base64`.
- `username`: 1-80 caracteres, sin `discord` ni `clyde`.
- `content`: maximo 2000 caracteres; partir en varios envios.
- Si el webhook devuelve `Unknown Webhook`, se recrea una vez y se reintenta.
- `allowedMentions: { parse: [] }` evita mentions accidentales.

## 5. Permisos

- Minimos: `ViewChannel`, `SendMessages`, `ManageWebhooks`, `ReadMessageHistory`, `UseApplicationCommands`.
- `Administrator` prohibido.
- Comprobar permisos con `interaccion.appPermissions` antes de intentar publicar y responder con un error claro si faltan.

## 6. Errores y logs

- Nunca loguear el token ni el objeto `client`.
- Los errores de API de Discord traen `code` (p. ej. `30007`, `50013`): loguear `code` y `message`, no el payload completo.
- Respetar `Retry-After` en `429`; no reintentar en bucle.
- Respuesta al usuario siempre generica; el detalle tecnico va solo al log.

## 7. Checklist

- [ ] Solo los intents necesarios.
- [ ] `once` para `ClientReady`.
- [ ] Registro de comandos fuera del arranque.
- [ ] `deferReply` antes de cualquier operacion lenta.
- [ ] 1 webhook por canal y `avatarURL` HTTPS.
- [ ] `content` <= 2000 caracteres.
- [ ] Errores sin fuga de datos.
