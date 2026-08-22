const { BOT_NAME, BOT_CREATOR } = require('../config/config');

function mainMenu() {
  return {
    text:
`╔══════════════════════╗
      ❄️  Y U K I  ❄️
╚══════════════════════╝

こんにちは — I'm Y U K I, a digital spirit awakened from the snow.
Created by ${BOT_CREATOR}. My mission is to assist you, protect your space, and make every interaction unforgettable.

Pick a category below 👇`,
    reply_markup: {
      inline_keyboard: [
        [{ text: '🛡️ Group Tools', callback_data: 'menu_group' }, { text: '🔒 Protection', callback_data: 'menu_protection' }],
        [{ text: '🎉 Fun & Games', callback_data: 'menu_fun' }, { text: '⬇️ Downloads', callback_data: 'menu_download' }],
        [{ text: '🤖 AI Chat', callback_data: 'menu_ai' }, { text: '🎨 Stickers & Images', callback_data: 'menu_media' }],
        [{ text: '💰 Economy', callback_data: 'menu_economy' }, { text: '🧰 Utilities', callback_data: 'menu_utility' }],
        [{ text: '👑 Owner', callback_data: 'menu_owner' }],
      ],
    },
  };
}

const submenus = {
  menu_group: {
    title: '🛡️ Group Tools',
    commands: [
      '/kick — remove a member',
      '/ban and /unban — manage banned users',
      '/mute and /unmute — manage muted users',
      '/promote and /demote — manage admins',
      '/tagall — mention everyone in the group',
      '/welcome — set a welcome message',
      '/setrules — set group rules',
      '/grouplink — get the invite link',
      '/warn and /warnings — warning system',
    ],
  },
  menu_protection: {
    title: '🔒 Group Protection',
    commands: [
      '/antilink on or off — delete messages containing links',
      '/antispam on or off — auto mute users sending too many messages quickly',
      '/antiflood on or off — auto mute users flooding media',
      '/antisticker on or off — block stickers',
      '/antiforward on or off — block forwarded messages',
      '/protection — view current protection settings',
    ],
  },
  menu_fun: {
    title: '🎉 Fun & Games',
    commands: [
      '/truth and /dare',
      '/wouldyourather',
      '/trivia',
      '/roast and /compliment',
      '/ship — compatibility check',
      '/8ball — ask a question',
      '/joke and /quote',
      '/wordchain — word chain game',
    ],
  },
  menu_download: {
    title: '⬇️ Downloads',
    commands: [
      '/tiktok <link> — download TikTok video, no watermark',
      '/ytmp3 <link> — YouTube audio',
      '/ytmp4 <link> — YouTube video',
      '/instagram <link> — Instagram media',
      '/facebook <link> — Facebook video',
      '/pinterest <link> — Pinterest media',
      '(YouTube, Instagram, Facebook & Pinterest need a free RapidAPI key — TikTok works instantly)',
    ],
  },
  menu_ai: {
    title: '🤖 AI Chat',
    commands: [
      '/ai <question> — ask Yuki anything',
      '/image <description> — generate an image',
      '/chatbot on or off — toggle auto-reply in groups',
    ],
  },
  menu_media: {
    title: '🎨 Stickers & Images',
    commands: [
      '/sticker — reply to a photo to convert it to a sticker',
      '/toimg — reply to a sticker to convert it to an image',
      '/removebg — reply to a photo to remove its background',
    ],
  },
  menu_economy: {
    title: '💰 Economy',
    commands: [
      '/balance — check your balance',
      '/daily — collect your daily reward',
      '/work — earn coins',
      '/gamble <amount> — try your luck',
      '/transfer <@user> <amount> — send coins to someone',
      '/richlist — see the top earners',
    ],
  },
  menu_utility: {
    title: '🧰 Utilities',
    commands: [
      '/translate <text> — translate text',
      '/shorturl <link> — shorten a URL',
      '/weather <city> — get weather info',
      '/runtime — check how long Yuki has been running',
      '/report <message> — report an issue',
    ],
  },
  menu_owner: {
    title: '👑 Owner',
    commands: [
      '/broadcast <message> — send a message to all users',
      '/addadmin <id> and /deladmin <id> — manage bot admins',
      '/stats — view user stats',
      '/eval <code> — run JavaScript (owner only)',
    ],
  },
};

function getSubmenu(key) {
  const menu = submenus[key];
  if (!menu) return null;
  const divider = '❄️ ─────────────────── ❄️';
  const text = `${menu.title}\n${divider}\n\n${menu.commands.join('\n')}\n\n${divider}`;
  return {
    text,
    reply_markup: {
      inline_keyboard: [[{ text: '⬅️ Back to Menu', callback_data: 'menu_main' }]],
    },
  };
}

module.exports = { mainMenu, getSubmenu, submenus };
