function registerGroupHandlers(bot) {
  async function isGroupAdmin(chatId, userId) {
    try {
      const member = await bot.getChatMember(chatId, userId);
      return ['administrator', 'creator'].includes(member.status);
    } catch {
      return false;
    }
  }

  bot.onText(/\/kick/, async (msg) => {
    const chatId = msg.chat.id;
    if (msg.chat.type === 'private') return bot.sendMessage(chatId, 'This command only works in groups.');
    const requesterIsAdmin = await isGroupAdmin(chatId, msg.from.id);
    if (!requesterIsAdmin) return bot.sendMessage(chatId, 'Only group admins can use this command.');
    if (!msg.reply_to_message) return bot.sendMessage(chatId, 'Reply to the user you want to kick.');
    const targetId = msg.reply_to_message.from.id;
    try {
      await bot.banChatMember(chatId, targetId);
      await bot.unbanChatMember(chatId, targetId);
      await bot.sendMessage(chatId, 'User has been removed from the group.');
    } catch (err) {
      await bot.sendMessage(chatId, 'Failed to remove user, make sure the bot is an admin.');
    }
  });

  bot.onText(/\/ban/, async (msg) => {
    const chatId = msg.chat.id;
    if (msg.chat.type === 'private') return bot.sendMessage(chatId, 'This command only works in groups.');
    const requesterIsAdmin = await isGroupAdmin(chatId, msg.from.id);
    if (!requesterIsAdmin) return bot.sendMessage(chatId, 'Only group admins can use this command.');
    if (!msg.reply_to_message) return bot.sendMessage(chatId, 'Reply to the user you want to ban.');
    const targetId = msg.reply_to_message.from.id;
    try {
      await bot.banChatMember(chatId, targetId);
      await bot.sendMessage(chatId, 'User has been banned.');
    } catch (err) {
      await bot.sendMessage(chatId, 'Failed to ban user, make sure the bot is an admin.');
    }
  });

  bot.onText(/\/unban/, async (msg) => {
    const chatId = msg.chat.id;
    if (msg.chat.type === 'private') return bot.sendMessage(chatId, 'This command only works in groups.');
    const requesterIsAdmin = await isGroupAdmin(chatId, msg.from.id);
    if (!requesterIsAdmin) return bot.sendMessage(chatId, 'Only group admins can use this command.');
    if (!msg.reply_to_message) return bot.sendMessage(chatId, 'Reply to the user you want to unban.');
    const targetId = msg.reply_to_message.from.id;
    try {
      await bot.unbanChatMember(chatId, targetId);
      await bot.sendMessage(chatId, 'User has been unbanned.');
    } catch (err) {
      await bot.sendMessage(chatId, 'Failed to unban user.');
    }
  });

  bot.onText(/\/mute/, async (msg) => {
    const chatId = msg.chat.id;
    if (msg.chat.type === 'private') return bot.sendMessage(chatId, 'This command only works in groups.');
    const requesterIsAdmin = await isGroupAdmin(chatId, msg.from.id);
    if (!requesterIsAdmin) return bot.sendMessage(chatId, 'Only group admins can use this command.');
    if (!msg.reply_to_message) return bot.sendMessage(chatId, 'Reply to the user you want to mute.');
    const targetId = msg.reply_to_message.from.id;
    try {
      await bot.restrictChatMember(chatId, targetId, {
        can_send_messages: false,
      });
      await bot.sendMessage(chatId, 'User has been muted.');
    } catch (err) {
      await bot.sendMessage(chatId, 'Failed to mute user, make sure the bot is an admin.');
    }
  });

  bot.onText(/\/unmute/, async (msg) => {
    const chatId = msg.chat.id;
    if (msg.chat.type === 'private') return bot.sendMessage(chatId, 'This command only works in groups.');
    const requesterIsAdmin = await isGroupAdmin(chatId, msg.from.id);
    if (!requesterIsAdmin) return bot.sendMessage(chatId, 'Only group admins can use this command.');
    if (!msg.reply_to_message) return bot.sendMessage(chatId, 'Reply to the user you want to unmute.');
    const targetId = msg.reply_to_message.from.id;
    try {
      await bot.restrictChatMember(chatId, targetId, {
        can_send_messages: true,
        can_send_media_messages: true,
        can_send_other_messages: true,
        can_add_web_page_previews: true,
      });
      await bot.sendMessage(chatId, 'User has been unmuted.');
    } catch (err) {
      await bot.sendMessage(chatId, 'Failed to unmute user.');
    }
  });

  bot.onText(/\/promote/, async (msg) => {
    const chatId = msg.chat.id;
    if (msg.chat.type === 'private') return bot.sendMessage(chatId, 'This command only works in groups.');
    const requesterIsAdmin = await isGroupAdmin(chatId, msg.from.id);
    if (!requesterIsAdmin) return bot.sendMessage(chatId, 'Only group admins can use this command.');
    if (!msg.reply_to_message) return bot.sendMessage(chatId, 'Reply to the user you want to promote.');
    const targetId = msg.reply_to_message.from.id;
    try {
      await bot.promoteChatMember(chatId, targetId, {
        can_change_info: true,
        can_delete_messages: true,
        can_invite_users: true,
        can_restrict_members: true,
        can_pin_messages: true,
      });
      await bot.sendMessage(chatId, 'User has been promoted to admin.');
    } catch (err) {
      await bot.sendMessage(chatId, 'Failed to promote user.');
    }
  });

  bot.onText(/\/demote/, async (msg) => {
    const chatId = msg.chat.id;
    if (msg.chat.type === 'private') return bot.sendMessage(chatId, 'This command only works in groups.');
    const requesterIsAdmin = await isGroupAdmin(chatId, msg.from.id);
    if (!requesterIsAdmin) return bot.sendMessage(chatId, 'Only group admins can use this command.');
    if (!msg.reply_to_message) return bot.sendMessage(chatId, 'Reply to the user you want to demote.');
    const targetId = msg.reply_to_message.from.id;
    try {
      await bot.promoteChatMember(chatId, targetId, {
        can_change_info: false,
        can_delete_messages: false,
        can_invite_users: false,
        can_restrict_members: false,
        can_pin_messages: false,
      });
      await bot.sendMessage(chatId, 'User has been demoted.');
    } catch (err) {
      await bot.sendMessage(chatId, 'Failed to demote user.');
    }
  });

  bot.onText(/\/tagall/, async (msg) => {
    const chatId = msg.chat.id;
    if (msg.chat.type === 'private') return bot.sendMessage(chatId, 'This command only works in groups.');
    try {
      const admins = await bot.getChatAdministrators(chatId);
      const mentions = admins.map(a => `[${a.user.first_name}](tg://user?id=${a.user.id})`).join(' ');
      await bot.sendMessage(chatId, `Attention everyone!\n${mentions}`, { parse_mode: 'Markdown' });
    } catch (err) {
      await bot.sendMessage(chatId, 'Failed to tag members.');
    }
  });

  bot.onText(/\/grouplink/, async (msg) => {
    const chatId = msg.chat.id;
    if (msg.chat.type === 'private') return bot.sendMessage(chatId, 'This command only works in groups.');
    try {
      const link = await bot.exportChatInviteLink(chatId);
      await bot.sendMessage(chatId, `Group invite link: ${link}`);
    } catch (err) {
      await bot.sendMessage(chatId, 'Failed to get invite link, make sure the bot is an admin.');
    }
  });
}

module.exports = { registerGroupHandlers };
