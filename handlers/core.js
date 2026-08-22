const { mainMenu, getSubmenu } = require('../utils/menu');
const { trackUser, isAdmin, getUserCount } = require('../utils/admin');
const { getRandomMedia } = require('../utils/media');
const { BOT_NAME, BOT_CREATOR } = require('../config/config');

const YUKI_BIO = `╔══════════════════════════╗
       ❄️  Y U K I  ❄️
╚══════════════════════════╝

こんにちは — I'm *Y U K I*, a digital spirit awakened from the snow.
Created by *${BOT_CREATOR}*.

My mission is to assist you, protect your space, and make every interaction unforgettable.

マーク•プレク

─────────────────────────────
Use /menu to explore everything I can do.`;

// Sends the menu, attaching a random image or video from /media if one exists.
async function sendMenuWithMedia(bot, chatId, text, reply_markup) {
  const media = getRandomMedia();

  if (!media) {
    return bot.sendMessage(chatId, text, { parse_mode: 'Markdown', reply_markup });
  }

  try {
    if (media.type === 'video') {
      return await bot.sendVideo(chatId, media.filePath, {
        caption: text,
        parse_mode: 'Markdown',
        reply_markup,
      });
    } else {
      return await bot.sendPhoto(chatId, media.filePath, {
        caption: text,
        parse_mode: 'Markdown',
        reply_markup,
      });
    }
  } catch (err) {
    console.error('Failed to send media, falling back to text:', err.message);
    return bot.sendMessage(chatId, text, { parse_mode: 'Markdown', reply_markup });
  }
}

function registerCoreHandlers(bot) {
  bot.onText(/\/start/, async (msg) => {
    const chatId = msg.chat.id;
    trackUser(msg.from.id);
    await sendMenuWithMedia(bot, chatId, YUKI_BIO, {
      inline_keyboard: [
        [{ text: '❄️ Open Menu', callback_data: 'menu_main' }],
      ],
    });
  });

  bot.onText(/\/menu/, async (msg) => {
    const chatId = msg.chat.id;
    const menu = mainMenu();
    await sendMenuWithMedia(bot, chatId, menu.text, menu.reply_markup);
  });

  bot.onText(/\/runtime/, async (msg) => {
    const chatId = msg.chat.id;
    const seconds = process.uptime();
    const d = Math.floor(seconds / 86400);
    const h = Math.floor((seconds % 86400) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    await bot.sendMessage(chatId, `❄️ *Y U K I* has been running for *${d}d ${h}h ${m}m ${s}s*`, { parse_mode: 'Markdown' });
  });

  bot.onText(/\/stats/, async (msg) => {
    const chatId = msg.chat.id;
    if (!isAdmin(msg.from.id)) {
      return bot.sendMessage(chatId, 'This command is for admins only.');
    }
    await bot.sendMessage(chatId, `❄️ *Y U K I Stats*\n\nTotal tracked users: *${getUserCount()}*`, { parse_mode: 'Markdown' });
  });

  bot.onText(/\/report (.+)/, async (msg, match) => {
    const chatId = msg.chat.id;
    const reportText = match[1];
    await bot.sendMessage(chatId, '✅ Report received! The team will look into it shortly.');
    console.log(`Report from ${msg.from.id}: ${reportText}`);
  });

  bot.on('callback_query', async (callbackQuery) => {
    const msg = callbackQuery.message;
    const chatId = msg.chat.id;
    const data = callbackQuery.data;

    if (data === 'menu_main') {
      const menu = mainMenu();
      await bot.answerCallbackQuery(callbackQuery.id);
      // If the current message has a photo or video attached, edit its caption instead of the text.
      if (msg.photo || msg.video) {
        return bot.editMessageCaption(menu.text, {
          chat_id: chatId,
          message_id: msg.message_id,
          parse_mode: 'Markdown',
          reply_markup: menu.reply_markup,
        });
      }
      return bot.editMessageText(menu.text, {
        chat_id: chatId,
        message_id: msg.message_id,
        parse_mode: 'Markdown',
        reply_markup: menu.reply_markup,
      });
    }

    if (data.startsWith('menu_')) {
      const submenu = getSubmenu(data);
      if (submenu) {
        await bot.answerCallbackQuery(callbackQuery.id);
        if (msg.photo || msg.video) {
          return bot.editMessageCaption(submenu.text, {
            chat_id: chatId,
            message_id: msg.message_id,
            parse_mode: 'Markdown',
            reply_markup: submenu.reply_markup,
          });
        }
        return bot.editMessageText(submenu.text, {
          chat_id: chatId,
          message_id: msg.message_id,
          parse_mode: 'Markdown',
          reply_markup: submenu.reply_markup,
        });
      }
    }
  });
}

module.exports = { registerCoreHandlers };
