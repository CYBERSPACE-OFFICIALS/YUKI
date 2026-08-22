require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');
const chalk = require('chalk');
const { BOT_TOKEN, BOT_NAME } = require('./config/config');
const { loadAdmins, loadUsers } = require('./utils/admin');
const { registerCoreHandlers } = require('./handlers/core');
const { registerGroupHandlers } = require('./handlers/group');
const { registerAIHandlers } = require('./handlers/ai');
const { registerProtectionHandlers } = require('./handlers/protection');
const { registerDownloadHandlers } = require('./handlers/download');
const { registerImageHandlers } = require('./handlers/image');

if (!BOT_TOKEN) {
  console.error('BOT_TOKEN is missing, add it to your .env file.');
  process.exit(1);
}

const bot = new TelegramBot(BOT_TOKEN, { polling: true });

(async () => {
  loadAdmins();
  loadUsers();

  registerCoreHandlers(bot);
  registerGroupHandlers(bot);
  registerAIHandlers(bot);
  registerProtectionHandlers(bot);
  registerDownloadHandlers(bot);
  registerImageHandlers(bot);

  console.log(chalk.green('❄️  Y U K I is up and running...'));
})();

let isShuttingDown = false;
function gracefulShutdown(signal) {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.log(`Received ${signal}, shutting down.`);
  bot.stopPolling();
  process.exit(0);
}

process.once('SIGINT', () => gracefulShutdown('SIGINT'));
process.once('SIGTERM', () => gracefulShutdown('SIGTERM'));
