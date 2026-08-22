const axios = require('axios');
const sharp = require('sharp');

function missingKeyMessage() {
  return 'This feature needs a RapidAPI key. Add RAPIDAPI_KEY to your .env file, get a free key at rapidapi.com, then try again.';
}

async function fetchBuffer(fileLink) {
  const response = await axios.get(fileLink, { responseType: 'arraybuffer' });
  return Buffer.from(response.data);
}

function registerImageHandlers(bot) {
  // Convert a photo to a sticker
  bot.onText(/\/sticker/, async (msg) => {
    const chatId = msg.chat.id;
    const target = msg.reply_to_message && msg.reply_to_message.photo ? msg.reply_to_message : msg;
    if (!target.photo) {
      return bot.sendMessage(chatId, 'Send or reply to a photo with /sticker to turn it into a sticker.');
    }
    try {
      const photo = target.photo[target.photo.length - 1];
      const fileLink = await bot.getFileLink(photo.file_id);
      const inputBuffer = await fetchBuffer(fileLink);
      const webpBuffer = await sharp(inputBuffer)
        .resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .webp()
        .toBuffer();
      await bot.sendSticker(chatId, webpBuffer);
    } catch (err) {
      console.error('Sticker conversion failed:', err.message);
      await bot.sendMessage(chatId, 'Could not convert that image to a sticker.');
    }
  });

  // Convert a sticker back to an image
  bot.onText(/\/toimg/, async (msg) => {
    const chatId = msg.chat.id;
    const target = msg.reply_to_message && msg.reply_to_message.sticker ? msg.reply_to_message : msg;
    if (!target.sticker) {
      return bot.sendMessage(chatId, 'Send or reply to a sticker with /toimg to turn it into an image.');
    }
    if (target.sticker.is_animated || target.sticker.is_video) {
      return bot.sendMessage(chatId, 'Animated and video stickers cannot be converted, only static stickers work.');
    }
    try {
      const fileLink = await bot.getFileLink(target.sticker.file_id);
      const inputBuffer = await fetchBuffer(fileLink);
      const pngBuffer = await sharp(inputBuffer).png().toBuffer();
      await bot.sendPhoto(chatId, pngBuffer);
    } catch (err) {
      console.error('Sticker to image conversion failed:', err.message);
      await bot.sendMessage(chatId, 'Could not convert that sticker to an image.');
    }
  });

  // Remove background from a photo, requires a RapidAPI key
  bot.onText(/\/removebg/, async (msg) => {
    const chatId = msg.chat.id;
    const target = msg.reply_to_message && msg.reply_to_message.photo ? msg.reply_to_message : msg;
    if (!target.photo) {
      return bot.sendMessage(chatId, 'Send or reply to a photo with /removebg to remove its background.');
    }
    if (!process.env.RAPIDAPI_KEY) {
      return bot.sendMessage(chatId, missingKeyMessage());
    }
    try {
      const photo = target.photo[target.photo.length - 1];
      const fileLink = await bot.getFileLink(photo.file_id);
      const inputBuffer = await fetchBuffer(fileLink);

      const response = await axios.post(
        'https://background-removal2.p.rapidapi.com/removebg',
        inputBuffer,
        {
          headers: {
            'Content-Type': 'application/octet-stream',
            'X-RapidAPI-Key': process.env.RAPIDAPI_KEY,
            'X-RapidAPI-Host': 'background-removal2.p.rapidapi.com',
          },
          responseType: 'arraybuffer',
        }
      );

      await bot.sendPhoto(chatId, Buffer.from(response.data));
    } catch (err) {
      console.error('Background removal failed:', err.message);
      await bot.sendMessage(chatId, 'Could not remove the background from that image.');
    }
  });
}

module.exports = { registerImageHandlers };
