const axios = require('axios');

// Simple in-memory toggle for group chatbot mode
const chatbotEnabledChats = new Set();

async function askAI(prompt) {
  // Placeholder AI call - replace with your preferred AI API endpoint and key
  try {
    // Example structure - user should plug in their own AI provider here
    // const response = await axios.post('https://api.your-ai-provider.com/chat', { prompt });
    // return response.data.reply;
    return `You said: ${prompt}\n\n(Connect your AI provider in handlers/ai.js to get real responses.)`;
  } catch (err) {
    console.error('AI request failed:', err);
    return 'Sorry, I could not process that right now.';
  }
}

function registerAIHandlers(bot) {
  bot.onText(/\/ai (.+)/, async (msg, match) => {
    const chatId = msg.chat.id;
    const prompt = match[1];
    const reply = await askAI(prompt);
    await bot.sendMessage(chatId, reply);
  });

  bot.onText(/\/chatbot (on|off)/, async (msg, match) => {
    const chatId = msg.chat.id;
    const mode = match[1];
    if (mode === 'on') {
      chatbotEnabledChats.add(chatId);
      await bot.sendMessage(chatId, 'Chatbot mode is now on, I will respond to messages in this chat.');
    } else {
      chatbotEnabledChats.delete(chatId);
      await bot.sendMessage(chatId, 'Chatbot mode is now off.');
    }
  });

  bot.on('message', async (msg) => {
    if (!msg.text || msg.text.startsWith('/')) return;
    const chatId = msg.chat.id;
    if (chatbotEnabledChats.has(chatId)) {
      const reply = await askAI(msg.text);
      await bot.sendMessage(chatId, reply);
    }
  });
}

module.exports = { registerAIHandlers };
