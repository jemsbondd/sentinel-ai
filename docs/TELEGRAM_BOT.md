# Nazar Telegram bot

Read-only Telegram bot: status, alerts, incidents and vulnerabilities of **your own organization**, in
Easy / Professional / Expert detail and in Uzbek, Russian or English, plus push notifications for new
alerts and high or critical incidents. It never changes anything in Nazar (AI tier 1: inform only).

## Start it

1. Create a bot with @BotFather and put its token in `.env` (never in Git):
   `TELEGRAM_BOT_TOKEN=123456:ABC…` (optional `TELEGRAM_TIMEZONE=Asia/Tashkent`).
2. `docker compose --env-file .env -f infra/docker/compose.yaml --profile telegram up -d telegram`
3. `docker logs sentinel-telegram-1` should say `started as @your_bot`.

The bot uses long polling: it needs outbound HTTPS to `api.telegram.org`, opens no port and needs no
public address, so it works from a laptop on WSL2.

## Link a chat

1. In Nazar open **Profil → Telegram** and press **Ulash kodini olish**.
2. Tap **Telegramda ochish** (a `t.me/<bot>?start=<code>` link) or send `/link <code>` to the bot.
3. The code is 8 characters, single use, valid 10 minutes, stored only in Redis (hashed key). At most
   5 codes per account per 10 minutes and 5 link attempts per chat per 10 minutes.

Unlink from the web page or from the bot's Settings. Linking and unlinking are written to the activity log.

## What the bot shows

| Button / command | Easy | Professional | Expert |
|---|---|---|---|
| 📊 Holat `/status` | plain sentences: what is wrong, or "Hammasi joyida" | counts: devices, down, alerts, incidents, vulnerabilities, syslog errors; servers with problems (Prometheus) | counts + every server with CPU/RAM/disk + incident and alert lists with times |
| 🔔 `/alerts` | up to 3 | up to 10 with times | + reviewed state |
| 🛡 `/incidents` | titles | INC refs and severity | + status and time |
| 🐞 `/vulns` | titles | + severity and due date | same |
| ⚙️ `/settings` | mode, language, notifications on/off, disconnect | | |

Monitoring data is labelled demo while the collector is simulated, and the bot says plainly that no
SIEM/EDR is connected.

## Security

- Only private chats; group and channel messages are refused without reading any data.
- A chat sees data only while its account is enabled, has replaced any one-time password and belongs to an
  organization; disabling the account silences the chat at once.
- Messages contain device names, counts and times; **IP addresses and secrets are never sent**.
  Telegram is an external service: the owner opted in on 2026-12-06.
- The token lives only in the bot container's environment and is never logged (errors drop the URL).
- The container is read-only, drops all capabilities and joins only the internal data network and its own
  egress network.
- 30 messages per minute per chat; Redis outages fail closed.

## Servers (with Prometheus)

When real metrics are connected for the organization (docs/METRICS.md), the status answer includes the
servers, and the bot sends a message when a server becomes critical or stops answering, and again when
it is healthy. Each change is sent once (state kept in Redis per chat).
