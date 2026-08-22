# ❄️ Y U K I — Telegram Bot

> こんにちは — I'm Y U K I, a digital spirit awakened from the snow.
> Created by SNOWFLAKE. My mission is to assist you, protect your space, and make every interaction unforgettable.

## Setup

1. Run `npm install` to install dependencies.
2. Copy `.env.example` to a new file named `.env`
3. Fill in your values:
   - `BOT_TOKEN` — get this from @BotFather on Telegram
   - `OWNER_ID` — your own Telegram user ID (use @userinfobot to find it)
   - `RAPIDAPI_KEY` — optional, needed for YouTube/Instagram/Facebook/Pinterest downloads. Get a free key at rapidapi.com
4. Run `npm start` to launch Yuki.

## File Structure

```
index.js            — entry point
config/config.js    — bot name, token loading
handlers/
  core.js           — /start, /menu, /runtime, /stats, /report
  group.js          — kick, ban, mute, promote, tagall, grouplink
  protection.js     — antilink, antispam, antiflood, antisticker, antiforward
  download.js       — tiktok, ytmp3, ytmp4, instagram, facebook, pinterest
  image.js          — sticker, toimg, removebg
  ai.js             — /ai chat, /chatbot group mode
utils/
  storage.js        — read/write JSON files
  admin.js          — admin and user tracking
  menu.js           — all menus and submenus
data/               — auto-created, stores admin.json and users.json
media/               — put your own images and videos here for the menu to randomly show
```

## Deploying

Works on any Node.js hosting platform: Pterodactyl, Railway, Render, VPS with PM2.
Set your environment variables on the platform dashboard or upload a `.env` file.
