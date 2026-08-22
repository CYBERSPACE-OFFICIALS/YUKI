const {
  downloadTikTok,
  downloadYoutubeMp3,
  downloadYoutubeMp4,
  downloadInstagram,
  downloadFacebook,
  downloadPinterest,
} = require('../utils/downloader');

function missingKeyMessage() {
  return 'This download type needs a RapidAPI key. Add RAPIDAPI_KEY to your .env file, get a free key at rapidapi.com, then try again.';
}

function registerDownloadHandlers(bot) {
  bot.onText(/\/tiktok (.+)/, async (msg, match) => {
    const chatId = msg.chat.id;
    const url = match[1].trim();
    await bot.sendMessage(chatId, 'Fetching your TikTok video, one moment.');
    const result = await downloadTikTok(url);
    if (!result || !result.videoUrl) {
      return bot.sendMessage(chatId, 'Could not fetch that TikTok video, double check the link.');
    }
    try {
      await bot.sendVideo(chatId, result.videoUrl, { caption: result.title || 'Here you go!' });
    } catch (err) {
      await bot.sendMessage(chatId, `Here is your video link: ${result.videoUrl}`);
    }
  });

  bot.onText(/\/ytmp3 (.+)/, async (msg, match) => {
    const chatId = msg.chat.id;
    const url = match[1].trim();
    await bot.sendMessage(chatId, 'Fetching audio, this can take a few seconds.');
    const result = await downloadYoutubeMp3(url);
    if (!result || result.error === 'missing_key') {
      return bot.sendMessage(chatId, missingKeyMessage());
    }
    if (!result.link) {
      return bot.sendMessage(chatId, 'Could not fetch that audio, double check the link.');
    }
    try {
      await bot.sendAudio(chatId, result.link, { title: result.title || 'audio' });
    } catch (err) {
      await bot.sendMessage(chatId, `Here is your audio link: ${result.link}`);
    }
  });

  bot.onText(/\/ytmp4 (.+)/, async (msg, match) => {
    const chatId = msg.chat.id;
    const url = match[1].trim();
    await bot.sendMessage(chatId, 'Fetching video, this can take a few seconds.');
    const result = await downloadYoutubeMp4(url);
    if (!result || result.error === 'missing_key') {
      return bot.sendMessage(chatId, missingKeyMessage());
    }
    if (!result.link) {
      return bot.sendMessage(chatId, 'Could not fetch that video, double check the link.');
    }
    try {
      await bot.sendVideo(chatId, result.link);
    } catch (err) {
      await bot.sendMessage(chatId, `Here is your video link: ${result.link}`);
    }
  });

  bot.onText(/\/instagram (.+)/, async (msg, match) => {
    const chatId = msg.chat.id;
    const url = match[1].trim();
    await bot.sendMessage(chatId, 'Fetching your Instagram media, one moment.');
    const result = await downloadInstagram(url);
    if (!result || result.error === 'missing_key') {
      return bot.sendMessage(chatId, missingKeyMessage());
    }
    const mediaUrl = result.url || (result.media && result.media[0] && result.media[0].url);
    if (!mediaUrl) {
      return bot.sendMessage(chatId, 'Could not fetch that Instagram media, double check the link.');
    }
    try {
      await bot.sendVideo(chatId, mediaUrl);
    } catch (err) {
      try {
        await bot.sendPhoto(chatId, mediaUrl);
      } catch (err2) {
        await bot.sendMessage(chatId, `Here is your media link: ${mediaUrl}`);
      }
    }
  });

  bot.onText(/\/facebook (.+)/, async (msg, match) => {
    const chatId = msg.chat.id;
    const url = match[1].trim();
    await bot.sendMessage(chatId, 'Fetching your Facebook video, one moment.');
    const result = await downloadFacebook(url);
    if (!result || result.error === 'missing_key') {
      return bot.sendMessage(chatId, missingKeyMessage());
    }
    const videoUrl = result.hd || result.sd || result.link;
    if (!videoUrl) {
      return bot.sendMessage(chatId, 'Could not fetch that Facebook video, double check the link.');
    }
    try {
      await bot.sendVideo(chatId, videoUrl);
    } catch (err) {
      await bot.sendMessage(chatId, `Here is your video link: ${videoUrl}`);
    }
  });


  bot.onText(/\/pinterest (.+)/, async (msg, match) => {
    const chatId = msg.chat.id;
    const url = match[1].trim();
    await bot.sendMessage(chatId, 'Fetching your Pinterest media, one moment.');
    const result = await downloadPinterest(url);
    if (!result || result.error === 'missing_key') {
      return bot.sendMessage(chatId, missingKeyMessage());
    }
    const mediaUrl = result.url || result.link || (result.media && result.media[0] && result.media[0].url);
    if (!mediaUrl) {
      return bot.sendMessage(chatId, 'Could not fetch that Pinterest media, double check the link.');
    }
    try {
      await bot.sendVideo(chatId, mediaUrl);
    } catch (err) {
      try {
        await bot.sendPhoto(chatId, mediaUrl);
      } catch (err2) {
        await bot.sendMessage(chatId, `Here is your media link: ${mediaUrl}`);
      }
    }
  });
}

module.exports = { registerDownloadHandlers };
