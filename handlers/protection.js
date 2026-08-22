const { loadJSON, saveJSON } = require('../utils/storage');

// Per-chat protection settings, persisted to disk
let settings = loadJSON('protection.json', {});

function getChatSettings(chatId) {
  const key = chatId.toString();
  if (!settings[key]) {
    settings[key] = {
      antilink: false,
      antispam: false,
      antiflood: false,
      antisticker: false,
      antiforward: false,
    };
  }
  // backfill any missing keys for existing saved chats
  const defaults = { antilink: false, antispam: false, antiflood: false, antisticker: false, antiforward: false };
  settings[key] = { ...defaults, ...settings[key] };
  return settings[key];
}

function saveSettings() {
  saveJSON('protection.json', settings);
}

// Basic spam tracking, counts messages per user in a short time window
const spamTracker = new Map();
const SPAM_WINDOW_MS = 6000;
const SPAM_MAX_MESSAGES = 5;

// Flood tracking, counts media messages per user in a short window
const floodTracker = new Map();
const FLOOD_WINDOW_MS = 10000;
const FLOOD_MAX_MEDIA = 6;

const linkPattern = /(https?:\/\/|www\.|t\.me\/|telegram\.me\/)\S+/i;

function registerProtectionHandlers(bot) {
  async function isGroupAdmin(chatId, userId) {
    try {
      const member = await bot.getChatMember(chatId, userId);
      return ['administrator', 'creator'].includes(member.status);
    } catch {
      return false;
    }
  }

  function makeToggleCommand(commandName, settingKey, label) {
    const pattern = new RegExp(`\\/${commandName} (on|off)`);
    bot.onText(pattern, async (msg, match) => {
      const chatId = msg.chat.id;
      if (msg.chat.type === 'private') return bot.sendMessage(chatId, 'This command only works in groups.');
      const requesterIsAdmin = await isGroupAdmin(chatId, msg.from.id);
      if (!requesterIsAdmin) return bot.sendMessage(chatId, 'Only group admins can use this command.');

      const chatSettings = getChatSettings(chatId);
      chatSettings[settingKey] = match[1] === 'on';
      saveSettings();
      await bot.sendMessage(chatId, `${label} protection is now ${chatSettings[settingKey] ? 'enabled' : 'disabled'}.`);
    });
  }

  makeToggleCommand('antilink', 'antilink', 'Anti-link');
  makeToggleCommand('antispam', 'antispam', 'Anti-spam');
  makeToggleCommand('antiflood', 'antiflood', 'Anti-flood');
  makeToggleCommand('antisticker', 'antisticker', 'Anti-sticker');
  makeToggleCommand('antiforward', 'antiforward', 'Anti-forward');

  bot.onText(/\/protection/, async (msg) => {
    const chatId = msg.chat.id;
    if (msg.chat.type === 'private') return bot.sendMessage(chatId, 'This command only works in groups.');
    const s = getChatSettings(chatId);
    await bot.sendMessage(
      chatId,
      '*Group Protection Status*\n\n' +
      `Anti-link: ${s.antilink ? 'on' : 'off'}\n` +
      `Anti-spam: ${s.antispam ? 'on' : 'off'}\n` +
      `Anti-flood: ${s.antiflood ? 'on' : 'off'}\n` +
      `Anti-sticker: ${s.antisticker ? 'on' : 'off'}\n` +
      `Anti-forward: ${s.antiforward ? 'on' : 'off'}\n\n` +
      'Toggle any of these with, for example, slash antilink on, or slash antilink off.',
      { parse_mode: 'Markdown' }
    );
  });

  // Message listener that enforces protections
  bot.on('message', async (msg) => {
    if (msg.chat.type === 'private') return;
    const chatId = msg.chat.id;
    const userId = msg.from.id;

    const requesterIsAdmin = await isGroupAdmin(chatId, userId);
    if (requesterIsAdmin) return; // admins are exempt

    const chatSettings = getChatSettings(chatId);

    // Anti-link enforcement
    if (chatSettings.antilink && msg.text && linkPattern.test(msg.text)) {
      try {
        await bot.deleteMessage(chatId, msg.message_id);
        await bot.sendMessage(chatId, `Links are not allowed here, [${msg.from.first_name}](tg://user?id=${userId})`, { parse_mode: 'Markdown' });
      } catch (err) {
        console.error('Failed to delete link message:', err);
      }
      return;
    }

    // Anti-forward enforcement
    if (chatSettings.antiforward && (msg.forward_from || msg.forward_from_chat)) {
      try {
        await bot.deleteMessage(chatId, msg.message_id);
        await bot.sendMessage(chatId, `Forwarded messages are not allowed here, [${msg.from.first_name}](tg://user?id=${userId})`, { parse_mode: 'Markdown' });
      } catch (err) {
        console.error('Failed to delete forwarded message:', err);
      }
      return;
    }

    // Anti-sticker enforcement
    if (chatSettings.antisticker && msg.sticker) {
      try {
        await bot.deleteMessage(chatId, msg.message_id);
      } catch (err) {
        console.error('Failed to delete sticker message:', err);
      }
      return;
    }

    // Anti-spam enforcement, counts all text messages in a short window
    if (chatSettings.antispam && msg.text) {
      const key = `${chatId}_${userId}`;
      const now = Date.now();
      const entry = spamTracker.get(key) || { count: 0, firstMessageTime: now };

      if (now - entry.firstMessageTime > SPAM_WINDOW_MS) {
        entry.count = 1;
        entry.firstMessageTime = now;
      } else {
        entry.count += 1;
      }
      spamTracker.set(key, entry);

      if (entry.count > SPAM_MAX_MESSAGES) {
        try {
          await bot.restrictChatMember(chatId, userId, { can_send_messages: false });
          await bot.sendMessage(chatId, `[${msg.from.first_name}](tg://user?id=${userId}) has been muted for spamming.`, { parse_mode: 'Markdown' });
          spamTracker.delete(key);
        } catch (err) {
          console.error('Failed to mute spammer:', err);
        }
      }
      return;
    }

    // Anti-flood enforcement, counts media messages (photos, videos, stickers, gifs) in a short window
    if (chatSettings.antiflood && (msg.photo || msg.video || msg.animation || msg.sticker || msg.document)) {
      const key = `${chatId}_${userId}`;
      const now = Date.now();
      const entry = floodTracker.get(key) || { count: 0, firstMessageTime: now };

      if (now - entry.firstMessageTime > FLOOD_WINDOW_MS) {
        entry.count = 1;
        entry.firstMessageTime = now;
      } else {
        entry.count += 1;
      }
      floodTracker.set(key, entry);

      if (entry.count > FLOOD_MAX_MEDIA) {
        try {
          await bot.restrictChatMember(chatId, userId, { can_send_messages: false });
          await bot.sendMessage(chatId, `[${msg.from.first_name}](tg://user?id=${userId}) has been muted for flooding media.`, { parse_mode: 'Markdown' });
          floodTracker.delete(key);
        } catch (err) {
          console.error('Failed to mute flooder:', err);
        }
      }
    }
  });
}

module.exports = { registerProtectionHandlers };
