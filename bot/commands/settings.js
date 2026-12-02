// Imports
const Discord = require(`discord.js`);

const database = require(`../helpers/database-manager`);
const resolvers = require(`../helpers/resolvers`);
const reactManager = require(`../helpers/role-react-manager-2`);
const replyHelper = require(`../helpers/interaction-helper`);

// Vars
const activeChanges = new Set();

// Exports
module.exports = {handle, getHelp};

// Help command text
const help = {
  type: Discord.ApplicationCommandType.ChatInput,
  text: `Allows a server admin to change bot settings.`,
  level: `admin`,
  allowDM: false,
  options: [
    {
      name: `welcome-message`,
      type: Discord.ApplicationCommandOptionType.Subcommand,
      description: `Sets the server's welcome message.`,
      options: [
        {
          name: `message`,
          description: `The message to greet users with.  Use !!newuser!! to mention the new user.`,
          type: Discord.ApplicationCommandOptionType.String,
          required: true,
        },
      ],
    },
    {
      name: `welcome-channel`,
      type: Discord.ApplicationCommandOptionType.Subcommand,
      description: `Sets or disables the server's welcome channel.`,
      options: [
        {
          name: `channel`,
          description: `The channel to greet users in.`,
          type: Discord.ApplicationCommandOptionType.Channel,
          required: false,
        },
        {
          name: `disable`,
          description: `Whether or not to disable the welcome channel.`,
          type: Discord.ApplicationCommandOptionType.Boolean,
          required: false,
        },
      ],
    },
    {
      name: `logs-channel`,
      type: Discord.ApplicationCommandOptionType.Subcommand,
      description: `Sets or disables the logs channel.`,
      options: [
        {
          name: `channel`,
          description: `The channel to send logs in.`,
          type: Discord.ApplicationCommandOptionType.Channel,
          required: false,
        },
        {
          name: `disable`,
          description: `Whether or not to disable the logs channel.`,
          type: Discord.ApplicationCommandOptionType.Boolean,
          required: false,
        },
      ],
    },
    {
      name: `starboard-channel`,
      type: Discord.ApplicationCommandOptionType.Subcommand,
      description: `Sets or disables the starboard channel.`,
      options: [
        {
          name: `channel`,
          description: `The channel to send starred messages in.`,
          type: Discord.ApplicationCommandOptionType.Channel,
          required: false,
        },
        {
          name: `disable`,
          description: `Whether or not to disable the starboard.`,
          type: Discord.ApplicationCommandOptionType.Boolean,
          required: false,
        },
      ],
    },
    {
      name: `starboard-threshold`,
      type: Discord.ApplicationCommandOptionType.Subcommand,
      description: `Sets the starboard channel threshold.`,
      options: [
        {
          name: `threshold`,
          description: `The number of star reactions needed to put the message on the starboard.`,
          type: Discord.ApplicationCommandOptionType.Integer,
          required: true,
        },
      ],
    },
    {
      name: `streaming-role`,
      type: Discord.ApplicationCommandOptionType.Subcommand,
      description: `Sets or disables the streaming role.`,
      options: [
        {
          name: `role`,
          description: `The role to give to users streaming.`,
          type: Discord.ApplicationCommandOptionType.Role,
          required: false,
        },
        {
          name: `disable`,
          description: `Whether or not to disable the streaming role.`,
          type: Discord.ApplicationCommandOptionType.Boolean,
          required: false,
        },
      ],
    },
    {
      name: `react-channel`,
      type: Discord.ApplicationCommandOptionType.Subcommand,
      description: `Sets or disables the reaction role channel.`,
      options: [
        {
          name: `channel`,
          description: `The channel to use for reaction roles.`,
          type: Discord.ApplicationCommandOptionType.Channel,
          required: false,
        },
        {
          name: `disable`,
          description: `Whether or not to disable the reaction role channel.`,
          type: Discord.ApplicationCommandOptionType.Boolean,
          required: false,
        },
      ],
    },
    {
      name: `react-add`,
      type: Discord.ApplicationCommandOptionType.Subcommand,
      description: `Adds a reaction role.`,
      options: [
        {
          name: `role`,
          description: `The role to use for the reaction role.`,
          type: Discord.ApplicationCommandOptionType.Role,
          required: true,
        },
        {
          name: `emoji`,
          description: `The name of the emoji to use for the reaction role. (case sensitive)`,
          type: Discord.ApplicationCommandOptionType.String,
          required: true,
        },
        {
          name: `category`,
          description: `The name of the category to use for the reaction role. (case sensitive)`,
          type: Discord.ApplicationCommandOptionType.String,
          required: true,
        },
        {
          name: `description`,
          description: `The description for the category when making a new one.`,
          type: Discord.ApplicationCommandOptionType.String,
          required: false,
        },
      ],
    },
    {
      name: `react-emoji`,
      type: Discord.ApplicationCommandOptionType.Subcommand,
      description: `Change the emoji on a reaction role.`,
      options: [
        {
          name: `category`,
          description: `The category to update the role in.`,
          type: Discord.ApplicationCommandOptionType.String,
          required: true,
        },
        {
          name: `role`,
          description: `The role to update in the category.`,
          type: Discord.ApplicationCommandOptionType.Role,
          required: true,
        },
        {
          name: `emoji`,
          description: `The emoji to change to.`,
          type: Discord.ApplicationCommandOptionType.String,
          required: true,
        },
      ],
    },
    {
      name: `react-remove`,
      type: Discord.ApplicationCommandOptionType.Subcommand,
      description: `Removes a reaction role.`,
      options: [
        {
          name: `category`,
          description: `The category to remove the role from.`,
          type: Discord.ApplicationCommandOptionType.String,
          required: true,
        },
        {
          name: `role`,
          description: `The role to remove from the category.`,
          type: Discord.ApplicationCommandOptionType.Role,
          required: true,
        },
      ],
    },
    {
      name: `react-update`,
      type: Discord.ApplicationCommandOptionType.Subcommand,
      description: `Forces an update on all reaction roles.  Only needed if there's an error.`,
    },
    {
      name: `react-cat-name`,
      type: Discord.ApplicationCommandOptionType.Subcommand,
      description: `Updates the name of a reaction role category.`,
      options: [
        {
          name: `currentcategory`,
          description: `The current name of the category.`,
          type: Discord.ApplicationCommandOptionType.String,
          required: true,
        },
        {
          name: `newcategory`,
          description: `The new name for the category.`,
          type: Discord.ApplicationCommandOptionType.String,
          required: true,
        },
      ],
    },
    {
      name: `react-cat-info`,
      type: Discord.ApplicationCommandOptionType.Subcommand,
      description: `Updates the description of a reaction role category.`,
      options: [
        {
          name: `category`,
          description: `The name of the category.`,
          type: Discord.ApplicationCommandOptionType.String,
          required: true,
        },
        {
          name: `description`,
          description: `The new description for the category.`,
          type: Discord.ApplicationCommandOptionType.String,
          required: true,
        },
      ],
    },
    {
      name: `react-verify`,
      type: Discord.ApplicationCommandOptionType.Subcommand,
      description: `Verifies all reaction roles are valid and removes invalid ones.`,
    },
    {
      name: `verified-role`,
      type: Discord.ApplicationCommandOptionType.Subcommand,
      description: `Sets or disables the verified user role.`,
      options: [
        {
          name: `role`,
          description: `The role to give to verified users.`,
          type: Discord.ApplicationCommandOptionType.Role,
          required: false,
        },
        {
          name: `disable`,
          description: `Whether or not to disable the verified role.`,
          type: Discord.ApplicationCommandOptionType.Boolean,
          required: false,
        },
      ],
    },
    {
      name: `report-channel`,
      type: Discord.ApplicationCommandOptionType.Subcommand,
      description: `Sets or disables the report channel.`,
      options: [
        {
          name: `channel`,
          description: `The channel to send flagged messages and tickets in.`,
          type: Discord.ApplicationCommandOptionType.Channel,
          required: false,
        },
        {
          name: `disable`,
          description: `Whether or not to disable the report channel.`,
          type: Discord.ApplicationCommandOptionType.Boolean,
          required: false,
        },
      ],
    },
    {
      name: `report-role`,
      type: Discord.ApplicationCommandOptionType.Subcommand,
      description: `Sets or disables the report role.`,
      options: [
        {
          name: `role`,
          description: `The role to ping for flagged messages and tickets.`,
          type: Discord.ApplicationCommandOptionType.Role,
          required: false,
        },
        {
          name: `disable`,
          description: `Whether or not to disable the report role.`,
          type: Discord.ApplicationCommandOptionType.Boolean,
          required: false,
        },
      ],
    },
    {
      name: `timeout-role`,
      type: Discord.ApplicationCommandOptionType.Subcommand,
      description: `Sets or disables the timeout role.`,
      options: [
        {
          name: `role`,
          description: `The role to give to put users in timeout.`,
          type: Discord.ApplicationCommandOptionType.Role,
          required: false,
        },
        {
          name: `disable`,
          description: `Whether or not to disable the timeout role.`,
          type: Discord.ApplicationCommandOptionType.Boolean,
          required: false,
        },
      ],
    },
  ],
};

// Exported functions
async function handle(client, interaction) {
  if (!interaction.channel) {
    replyHelper.interactionReply(interaction, { content: `That command has to be used in a server.`, flags: Discord.MessageFlags.Ephemeral });
    return;
  }

  if (activeChanges.has(interaction.guildId)) {
    replyHelper.interactionReply(interaction, { content: `Only one change can be made at a time.`, flags: Discord.MessageFlags.Ephemeral });
  } else {
    activeChanges.add(interaction.guildId);
    changeSettings(interaction, client);
  }
}

function getHelp() {
  return help;
}

// Private functions
function changeSettings(interaction, client) {
  switch (interaction.options.getSubcommand()) {
    case `welcome-message`:
      changeWelcomeMessage(interaction);
      break;
    case `welcome-channel`:
      changeWelcomeChannel(interaction);
      break;
    case `logs-channel`:
      changeLogsChannel(interaction);
      break;
    case `starboard-channel`:
      changeStarboardChannel(interaction);
      break;
    case `starboard-threshold`:
      changeStarboardThreshold(interaction);
      break;
    case `streaming-role`:
      changeStreamingRole(interaction);
      break;
    case `react-channel`:
      changeRoleChannel(interaction, client);
      break;
    case `react-add`:
      addRoleReaction(interaction, client);
      break;
    case `react-emoji`:
      changeRoleReactionEmoji(interaction, client);
      break;
    case `react-remove`:
      removeRoleReaction(interaction, client);
      break;
    case `react-update`:
      updateRoleReactions(interaction, client);
      break;
    case `react-cat-name`:
      updateCategoryName(interaction, client);
      break;
    case `react-cat-info`:
      updateCategoryInfo(interaction, client);
      break;
    case `react-verify`:
      verifyReactRoles(interaction, client);
      break;
    case `verified-role`:
      changeVerifiedRole(interaction);
      break;
    case `report-channel`:
      changeReportChannel(interaction);
      break;
    case `report-role`:
      changeReportRole(interaction);
      break;
    case `timeout-role`:
      changeTimeoutRole(interaction);
      break;
    default:
      activeChanges.delete(interaction.guildId);
      console.error(`Somehow an invalid setting was passed, check the slash command settings or add the invalid command.\nInvalid setting: ${interaction.options.getSubcommand()}`);
      replyHelper.interactionReply(interaction, { content: `There was an internal bot error.`, flags: Discord.MessageFlags.Ephemeral });
      break;
  }
}

async function changeWelcomeMessage(interaction) {
  const result = await database.updateOrCreateEntry(`Guilds`, {guildID: interaction.guildId}, {welcomeMessage: interaction.options.get(`message`).value});

  if (result) {
    replyHelper.interactionReply(interaction, { content: `Join message has been updated!\nUse \`/test Welcome Message\` to test it.`, flags: Discord.MessageFlags.Ephemeral });
  } else {
    replyHelper.interactionReply(interaction, { content: `There was an error saving the new welcome message.\nTell the bot developers if the issue persists.`, flags: Discord.MessageFlags.Ephemeral });
  }

  activeChanges.delete(interaction.guildId);
}

async function changeWelcomeChannel(interaction) {
  const options = interaction.options;
  let result;

  if (options.get(`channel`) && (!interaction.options.get(`channel`).channel || options.get(`channel`).channel.type !== Discord.ChannelType.GuildText)) {
    replyHelper.interactionReply(interaction, { content: `That's not a valid text channel.`, flags: Discord.MessageFlags.Ephemeral });
    activeChanges.delete(interaction.guildId);
    return;
  }

  if (options.get(`disable`) && options.get(`disable`).value) {
    result = await database.updateOrCreateEntry(`Guilds`, {guildID: interaction.guildId}, {welcomeChannelID: null});
  } else if (options.get(`channel`)) {
    result = await database.updateOrCreateEntry(`Guilds`, {guildID: interaction.guildId}, {welcomeChannelID: options.get(`channel`).channel.id});
  } else {
    replyHelper.interactionReply(interaction, { content: `Please provide a channel or set disable to true to disable the welcome message.`, flags: Discord.MessageFlags.Ephemeral });
    activeChanges.delete(interaction.guildId);
    return;
  }

  if (result) {
    replyHelper.interactionReply(interaction, { content: `Welcome message channel has been updated!\nUse \`/test Welcome Channel\` to test it.`, flags: Discord.MessageFlags.Ephemeral });
  } else {
    replyHelper.interactionReply(interaction, { content: `There was an error updating the welcome message channel.\nTell the bot developers if the issue persists.`, flags: Discord.MessageFlags.Ephemeral });
  }

  activeChanges.delete(interaction.guildId);
}

async function changeLogsChannel(interaction) {
  const options = interaction.options;
  let result;

  if (options.get(`channel`) && (!interaction.options.get(`channel`).channel || options.get(`channel`).channel.type !== Discord.ChannelType.GuildText)) {
    replyHelper.interactionReply(interaction, { content: `That's not a valid text channel.`, flags: Discord.MessageFlags.Ephemeral });
    activeChanges.delete(interaction.guildId);
    return;
  }

  if (options.get(`disable`) && options.get(`disable`).value) {
    result = await database.updateEntry(`Guilds`, {guildID: interaction.guildId}, {logsChannelID: null});
  } else if (options.get(`channel`)) {
    result = await database.updateEntry(`Guilds`, {guildID: interaction.guildId}, {logsChannelID: options.get(`channel`).channel.id});
  } else {
    replyHelper.interactionReply(interaction, { content: `Please provide a channel or set disable to true to disable logs.`, flags: Discord.MessageFlags.Ephemeral });
    activeChanges.delete(interaction.guildId);
    return;
  }

  if (result) {
    replyHelper.interactionReply(interaction, { content: `Logs channel has been updated!\nUse \`/test Logs Channel\` to test it.`, flags: Discord.MessageFlags.Ephemeral });
  } else {
    replyHelper.interactionReply(interaction, { content: `There was an error updating the logs channel.\nTell the bot developers if the issue persists.`, flags: Discord.MessageFlags.Ephemeral });
  }

  activeChanges.delete(interaction.guildId);
}

async function changeStarboardChannel(interaction) {
  const options = interaction.options;
  let result;

  if (options.get(`channel`) && (!interaction.options.get(`channel`).channel || options.get(`channel`).channel.type !== Discord.ChannelType.GuildText)) {
    replyHelper.interactionReply(interaction, { content: `That's not a valid text channel.`, flags: Discord.MessageFlags.Ephemeral });
    activeChanges.delete(interaction.guildId);
    return;
  }

  if (options.get(`disable`) && options.get(`disable`).value) {
    result = await database.updateEntry(`Guilds`, {guildID: interaction.guildId}, {starboardChannelID: null});
  } else if (options.get(`channel`)) {
    result = await database.updateEntry(`Guilds`, {guildID: interaction.guildId}, {starboardChannelID: options.get(`channel`).channel.id});
  } else {
    replyHelper.interactionReply(interaction, { content: `Please provide a channel or set disable to true to disable the starboard.`, flags: Discord.MessageFlags.Ephemeral });
    activeChanges.delete(interaction.guildId);
    return;
  }

  if (result) {
    replyHelper.interactionReply(interaction, { content: `Starboard channel has been updated!\nAn admin can use a 🌟 reaction to test it.`, flags: Discord.MessageFlags.Ephemeral });
  } else {
    replyHelper.interactionReply(interaction, { content: `There was an error updating the starboard channel.\nTell the bot developers if the issue persists.`, flags: Discord.MessageFlags.Ephemeral });
  }

  activeChanges.delete(interaction.guildId);
}

async function changeStarboardThreshold(interaction) {
  const newNum = interaction.options.get(`threshold`).value;
  if (newNum < 1 || newNum > 1000) {
    replyHelper.interactionReply(interaction, { content: `That's an invalid number, please try again.`, flags: Discord.MessageFlags.Ephemeral });
  } else {
    const result = await database.updateOrCreateEntry(`Guilds`, {guildID: interaction.guildId}, {starboardThreshold: newNum});

    if (result) {
      replyHelper.interactionReply(interaction, { content: `Starboard threshold has been updated!\nMake sure you have a starboard channel set!\nUse \`/settings starboard-channel\` to change it.`, flags: Discord.MessageFlags.Ephemeral });
    } else {
      replyHelper.interactionReply(interaction, { content: `There was an error updating the starboard channel.\nTell the bot developers if the issue persists.`, flags: Discord.MessageFlags.Ephemeral });
    }
  }

  activeChanges.delete(interaction.guildId);
}

async function changeStreamingRole(interaction) {
  const options = interaction.options;
  let result;

  if (options.get(`disable`) && options.get(`disable`).value) {
    result = await database.updateEntry(`Guilds`, {guildID: interaction.guildId}, {streamingRoleID: null});
  } else if (options.get(`role`)) {
    result = await database.updateEntry(`Guilds`, {guildID: interaction.guildId}, {streamingRoleID: options.get(`role`).role.id});
  } else {
    replyHelper.interactionReply(interaction, { content: `Please provide a role or set disable to true to disable the streaming role.`, flags: Discord.MessageFlags.Ephemeral });
    activeChanges.delete(interaction.guildId);
    return;
  }

  if (result) {
    replyHelper.interactionReply(interaction, { content: `Streaming role has been updated!`, flags: Discord.MessageFlags.Ephemeral });
  } else {
    replyHelper.interactionReply(interaction, { content: `There was an error updating the streaming role.\nTell the bot developers if the issue persists.`, flags: Discord.MessageFlags.Ephemeral });
  }

  activeChanges.delete(interaction.guildId);
}

async function changeRoleChannel(interaction, client) {
  const options = interaction.options;
  let result;

  if (options.get(`channel`) && (!interaction.options.get(`channel`).channel || options.get(`channel`).channel.type !== Discord.ChannelType.GuildText)) {
    replyHelper.interactionReply(interaction, { content: `That's not a valid text channel.`, flags: Discord.MessageFlags.Ephemeral });
    activeChanges.delete(interaction.guildId);
    return;
  }

  if (options.get(`disable`) && options.get(`disable`).value) {
    result = await database.updateOrCreateEntry(`Guilds`, {guildID: interaction.guildId}, {rolesChannelID: null});
  } else if (options.get(`channel`)) {
    result = await database.updateOrCreateEntry(`Guilds`, {guildID: interaction.guildId}, {rolesChannelID: options.get(`channel`).channel.id});
  } else {
    replyHelper.interactionReply(interaction, { content: `Please provide a channel or set disable to true to disable the reaction role channel.`, flags: Discord.MessageFlags.Ephemeral });
    activeChanges.delete(interaction.guildId);
    return;
  }

  if (result) {
    await interaction.deferReply();
    await reactManager.updateGuildMessages(client, interaction.guildId);
    replyHelper.interactionEdit(interaction, { content: `Reaction role channel has been updated!`, flags: Discord.MessageFlags.Ephemeral });
  } else {
    replyHelper.interactionReply(interaction, { content: `There was an error updating the reaction role channel.\nTell the bot developers if the issue persists.`, flags: Discord.MessageFlags.Ephemeral });
  }

  activeChanges.delete(interaction.guildId);
}

async function addRoleReaction(interaction, client) {
  await interaction.deferReply();
  try {
    const guildSettings = await database.getEntry(`Guilds`, {guildID: interaction.guildId});

    if (!guildSettings || !guildSettings.rolesChannelID) {
      replyHelper.interactionEdit(interaction, { content: `There isn't a reaction role channel set.\nPlease set one up with \`/settings react-channel\``, flags: Discord.MessageFlags.Ephemeral });
      activeChanges.delete(interaction.guildId);
      return;
    }

    const options = interaction.options;

    const emojiID = resolvers.resolveEmojiID(client, options.get(`emoji`).value);

    if (!emojiID) {
      replyHelper.interactionEdit(interaction, { content: `That emoji seems invalid.  Please try again.`, flags: Discord.MessageFlags.Ephemeral });
      activeChanges.delete(interaction.guildId);
      return;
    }

    const roleCategory = await database.getEntry(`RoleCategories`, {guildID: interaction.guildId, categoryName: options.get(`category`).value});

    if (roleCategory) {
      const matchingRole = await database.getEntry(`Roles`, {roleCategory: roleCategory.ID, emojiID});

      if (matchingRole) {
        replyHelper.interactionEdit(interaction, { content: `A role in that category is already using that emoji, please try again.`, flags: Discord.MessageFlags.Ephemeral });
        activeChanges.delete(interaction.guildId);
        return;
      }

      const totalRoles = await database.getAllEntries(`Roles`, {guildID: interaction.guildId, roleCategory: roleCategory.ID});

      if (totalRoles.length > 24) {
        replyHelper.interactionEdit(interaction, { content: `That category has the maximum amount of roles already, please try again.`, flags: Discord.MessageFlags.Ephemeral });
        activeChanges.delete(interaction.guildId);
        return;
      }

      const result = await database.createEntry(`Roles`, {guildID: interaction.guildId, roleID: options.get(`role`).role.id, roleCategory: roleCategory.ID, emojiID});

      await reactManager.addRoleData(client, interaction.guildId, roleCategory.ID, emojiID, options.get(`role`).role.id);

      if (result) {
        replyHelper.interactionEdit(interaction, { content: `The reaction role has been added!`, flags: Discord.MessageFlags.Ephemeral });
      } else {
        replyHelper.interactionEdit(interaction, { content: `There was an error adding the reaction role.\nTell the bot developers if the issue persists.`, flags: Discord.MessageFlags.Ephemeral });
      }
    } else {
      if (!options.get(`description`)) {
        replyHelper.interactionEdit(interaction, { content: `No category description was provided for the new category, try again with one.`, flags: Discord.MessageFlags.Ephemeral });
        activeChanges.delete(interaction.guildId);
        return;
      }

      const newRoleCategory = await database.createEntry(`RoleCategories`, {guildID: interaction.guildId, categoryName: options.get(`category`).value, categoryDescription: options.get(`description`).value});

      const result = await database.createEntry(`Roles`, {guildID: interaction.guildId, roleID: options.get(`role`).role.id, roleCategory: newRoleCategory.ID, emojiID});

      await reactManager.addRoleData(client, interaction.guildId, newRoleCategory.ID, emojiID, options.get(`role`).role.id, options.get(`description`).value, options.get(`category`).value);

      if (result) {
        replyHelper.interactionEdit(interaction, { content: `The reaction role has been added!`, flags: Discord.MessageFlags.Ephemeral });
      } else {
        replyHelper.interactionEdit(interaction, { content: `There was an error adding the reaction role.\nTell the bot developers if the issue persists.`, flags: Discord.MessageFlags.Ephemeral });
      }
    }
  } catch (err) {
    console.error(err);
    replyHelper.interactionEdit(interaction, { content: `There was an internal error, please try again.`, flags: Discord.MessageFlags.Ephemeral });
  }

  activeChanges.delete(interaction.guildId);
}

async function changeRoleReactionEmoji(interaction, client) {
  await interaction.deferReply();
  try {
    const guildSettings = await database.getEntry(`Guilds`, {guildID: interaction.guildId});

    if (!guildSettings || !guildSettings.rolesChannelID) {
      replyHelper.interactionEdit(interaction, { content: `This guild has no reaction role channel, please set one up with \`/settings react-channel\`."`, flags: Discord.MessageFlags.Ephemeral });
      activeChanges.delete(interaction.guildId);
      return;
    }

    const roleCategories = await database.getAllEntries(`RoleCategories`, {guildID: interaction.guildId});

    if (!roleCategories || roleCategories.length < 1) {
      replyHelper.interactionEdit(interaction, { content: `There are no reaction roles!`, flags: Discord.MessageFlags.Ephemeral });
      activeChanges.delete(interaction.guildId);
      return;
    }

    const options = interaction.options;

    const roleCategory = await database.getEntry(`RoleCategories`, {guildID: interaction.guildId, categoryName: options.get(`category`).value});

    if (!roleCategory) {
      replyHelper.interactionEdit(interaction, { content: `No role category was found, please try again.`, flags: Discord.MessageFlags.Ephemeral });
      activeChanges.delete(interaction.guildId);
      return;
    }

    const newEmojiID = resolvers.resolveEmojiID(client, options.get(`emoji`).value);

    if (!newEmojiID) {
      replyHelper.interactionEdit(interaction, { content: `That emoji seems invalid.  Please try again.`, flags: Discord.MessageFlags.Ephemeral });
      activeChanges.delete(interaction.guildId);
      return;
    }

    const roleOld = await database.getEntry(`Roles`, {guildID: interaction.guildId, roleID: options.get(`role`).role.id, roleCategory: roleCategory.ID});
    const roleUpdate = await database.updateEntry(`Roles`, {guildID: interaction.guildId, roleID: options.get(`role`).role.id, roleCategory: roleCategory.ID}, {emojiID: newEmojiID});

    if (roleUpdate) {
      await reactManager.updateRoleData(client, interaction.guildId, roleCategory.ID, roleOld.emojiID, newEmojiID);
      replyHelper.interactionEdit(interaction, { content: `The role's emoji has been updated!`, flags: Discord.MessageFlags.Ephemeral });
    } else {
      replyHelper.interactionEdit(interaction, { content: `Failed to update the role emoji, please try again.`, flags: Discord.MessageFlags.Ephemeral });
      activeChanges.delete(interaction.guildId);
      return;
    }
  } catch (err) {
    console.error(err);
    replyHelper.interactionEdit(interaction, { content: `There was an internal error, please try again.`, flags: Discord.MessageFlags.Ephemeral });
  }

  activeChanges.delete(interaction.guildId);
}

async function removeRoleReaction(interaction, client) {
  await interaction.deferReply();
  try {
    const guildSettings = await database.getEntry(`Guilds`, {guildID: interaction.guildId});

    if (!guildSettings || !guildSettings.rolesChannelID) {
      replyHelper.interactionEdit(interaction, { content: `This guild has no reaction role channel, please set one up with \`/settings react-channel\`."`, flags: Discord.MessageFlags.Ephemeral });
      activeChanges.delete(interaction.guildId);
      return;
    }

    const roleCategories = await database.getAllEntries(`RoleCategories`, {guildID: interaction.guildId});

    if (!roleCategories || roleCategories.length < 1) {
      replyHelper.interactionEdit(interaction, { content: `There are no reaction roles!`, flags: Discord.MessageFlags.Ephemeral });
      activeChanges.delete(interaction.guildId);
      return;
    }

    const options = interaction.options;

    const roleCategory = await database.getEntry(`RoleCategories`, {guildID: interaction.guildId, categoryName: options.get(`category`).value});

    if (!roleCategory) {
      replyHelper.interactionEdit(interaction, { content: `No role category was found, please try again.`, flags: Discord.MessageFlags.Ephemeral });
      activeChanges.delete(interaction.guildId);
      return;
    }

    const oldRole = await database.getEntry(`Roles`, {guildID: interaction.guildId, roleID: options.get(`role`).role.id, roleCategory: roleCategory.ID});
    const matchingRole = await database.removeEntry(`Roles`, {guildID: interaction.guildId, roleID: options.get(`role`).role.id, roleCategory: roleCategory.ID});

    if (matchingRole && oldRole) {
      const rolesLeft = await database.getAllEntries(`Roles`, {guildID: interaction.guildId, roleCategory: roleCategory.ID});

      if (!rolesLeft || rolesLeft.length < 1) {
        await reactManager.removeRoleData(client, interaction.guildId, roleCategory.ID);
        database.removeEntry(`RoleCategories`, {guildID: interaction.guildId, categoryName: options.get(`category`).value});
      } else {
        await reactManager.removeRoleData(client, interaction.guildId, roleCategory.ID, oldRole.emojiID);
      }

      replyHelper.interactionEdit(interaction, { content: `The role has been removed.`, flags: Discord.MessageFlags.Ephemeral });
    } else {
      replyHelper.interactionEdit(interaction, { content: `No reaction role was found, please try again.`, flags: Discord.MessageFlags.Ephemeral });
    }
  } catch {
    replyHelper.interactionEdit(interaction, { content: `There was an internal error, please try again.`, flags: Discord.MessageFlags.Ephemeral });
  }

  activeChanges.delete(interaction.guildId);
}

async function updateRoleReactions(interaction, client) {
  await interaction.deferReply();
  const guildSettings = await database.getEntry(`Guilds`, {guildID: interaction.guildId});

  if (guildSettings && guildSettings.rolesChannelID) {
    await reactManager.updateGuildMessages(client, interaction.guildId);

    replyHelper.interactionEdit(interaction, { content: `The role reactions have been updated!`, flags: Discord.MessageFlags.Ephemeral });
  } else {
    replyHelper.interactionEdit(interaction, { content: `This guild has no reaction role channel, please set one up with \`/settings react-channel\`."`, flags: Discord.MessageFlags.Ephemeral });
  }

  activeChanges.delete(interaction.guildId);
}

async function updateCategoryName(interaction, client) {
  await interaction.deferReply();
  try {
    const guildSettings = await database.getEntry(`Guilds`, {guildID: interaction.guildId});

    if (!guildSettings || !guildSettings.rolesChannelID) {
      replyHelper.interactionEdit(interaction, { content: `This guild has no reaction role channel, please set one up with \`/settings react-channel\`."`, flags: Discord.MessageFlags.Ephemeral });
      activeChanges.delete(interaction.guildId);
      return;
    }

    const options = interaction.options;

    const result = await database.updateEntry(`RoleCategories`, {guildID: interaction.guildId, categoryName: options.get(`currentcategory`).value}, {categoryName: options.get(`newcategory`).value});
    const newResult = await database.getEntry(`RoleCategories`, {guildID: interaction.guildId, categoryName: options.get(`newcategory`).value});

    if (result && newResult) {
      await reactManager.updateCategoryData(client, newResult.guildID, newResult.ID, newResult.categoryName);
      replyHelper.interactionEdit(interaction, { content: `The category name was updated.`, flags: Discord.MessageFlags.Ephemeral });
    } else {
      replyHelper.interactionEdit(interaction, { content: `Failed to update that category, please try again.`, flags: Discord.MessageFlags.Ephemeral });
    }
  } catch {
    replyHelper.interactionEdit(interaction, { content: `There was an internal error, please try again.`, flags: Discord.MessageFlags.Ephemeral });
  }

  activeChanges.delete(interaction.guildId);
}

async function updateCategoryInfo(interaction, client) {
  await interaction.deferReply();
  try {
    const guildSettings = await database.getEntry(`Guilds`, {guildID: interaction.guildId});

    if (!guildSettings || !guildSettings.rolesChannelID) {
      replyHelper.interactionEdit(interaction, { content: `This guild has no reaction role channel, please set one up with \`/settings react-channel\`.`, flags: Discord.MessageFlags.Ephemeral });
      activeChanges.delete(interaction.guildId);
      return;
    }

    const options = interaction.options;

    const result = await database.updateEntry(`RoleCategories`, {guildID: interaction.guildId, categoryName: options.get(`category`).value}, {categoryDescription: options.get(`description`).value});
    const newResult = await database.getEntry(`RoleCategories`, {guildID: interaction.guildId, categoryName: options.get(`category`).value});

    if (result && newResult) {
      await reactManager.updateCategoryData(client, newResult.guildID, newResult.ID, null, newResult.categoryDescription);
      replyHelper.interactionEdit(interaction, { content: `The category description was updated.`, flags: Discord.MessageFlags.Ephemeral });
    } else {
      replyHelper.interactionEdit(interaction, { content: `Failed to update that category, please try again.`, flags: Discord.MessageFlags.Ephemeral });
    }
  } catch {
    replyHelper.interactionEdit(interaction, { content: `There was an internal error, please try again.`, flags: Discord.MessageFlags.Ephemeral });
  }

  activeChanges.delete(interaction.guildId);
}


async function verifyReactRoles(interaction, client) {
  await interaction.deferReply();
  try {
    const guildSettings = await database.getEntry(`Guilds`, {guildID: interaction.guildId});

    if (!guildSettings || !guildSettings.rolesChannelID) {
      replyHelper.interactionEdit(interaction, { content: `This server doesn't have reaction roles set up.`, flags: Discord.MessageFlags.Ephemeral });
      activeChanges.delete(interaction.guildId);
      return;
    }

    const reactionCategories = await database.getAllEntries(`RoleCategories`, {guildID: interaction.guildId});
    if (!reactionCategories) {
      replyHelper.interactionEdit(interaction, { content: `This server doesn't have reaction roles set up.`, flags: Discord.MessageFlags.Ephemeral });
    }

    replyHelper.interactionEdit(interaction, { content: `Verifying reaction roles...`, flags: Discord.MessageFlags.Ephemeral });
    reactionCategories.forEach(async (category) => {
      const catRoles = await database.getAllEntries(`Roles`, {guildID: interaction.guildId, roleCategory: category.ID});
      catRoles.forEach(async (role) => {
        if (interaction.guild.roles.cache.get(role.roleID)) {
          return;
        }
        await database.removeEntry(`Roles`, {ID: role.ID});
        await reactManager.removeRoleData(client, interaction.guildId, category.ID, role.emojiID);
      });

      const rolesLeft = await database.getAllEntries(`Roles`, {guildID: interaction.guildId, roleCategory: category.ID});

      if (!rolesLeft || rolesLeft.length < 1) {
        await database.removeEntry(`RoleCategories`, {ID: category.ID});
        await reactManager.removeRoleData(client, interaction.guildId, category.ID);
      }
    });
    replyHelper.interactionEdit(interaction, { content: `Reaction roles have been verified.  Any missing roles have been removed.`, flags: Discord.MessageFlags.Ephemeral });
  } catch {
    replyHelper.interactionEdit(interaction, { content: `There was an internal error verifying the reaction roles.`, flags: Discord.MessageFlags.Ephemeral });
  }

  activeChanges.delete(interaction.guildId);
}

async function changeVerifiedRole(interaction) {
  const options = interaction.options;
  let result;

  if (options.get(`disable`) && options.get(`disable`).value) {
    result = await database.updateEntry(`Guilds`, {guildID: interaction.guildId}, {verifiedRoleID: null});
  } else if (options.get(`role`)) {
    result = await database.updateEntry(`Guilds`, {guildID: interaction.guildId}, {verifiedRoleID: options.get(`role`).role.id});
  } else {
    replyHelper.interactionReply(interaction, { content: `Please provide a role or set disable to true to disable the verified role.`, flags: Discord.MessageFlags.Ephemeral });
    activeChanges.delete(interaction.guildId);
    return;
  }

  if (result) {
    replyHelper.interactionReply(interaction, { content: `Verified role has been updated!`, flags: Discord.MessageFlags.Ephemeral });
  } else {
    replyHelper.interactionReply(interaction, { content: `There was an error updating the verified role.\nTell the bot developers if the issue persists.`, flags: Discord.MessageFlags.Ephemeral });
  }

  activeChanges.delete(interaction.guildId);
}

async function changeReportChannel(interaction) {
  const options = interaction.options;
  let result;

  if (options.get(`channel`) && (!interaction.options.get(`channel`).channel || options.get(`channel`).channel.type !== Discord.ChannelType.GuildText)) {
    replyHelper.interactionReply(interaction, { content: `That's not a valid text channel.`, flags: Discord.MessageFlags.Ephemeral });
    activeChanges.delete(interaction.guildId);
    return;
  }

  if (options.get(`disable`) && options.get(`disable`).value) {
    result = await database.updateEntry(`Guilds`, {guildID: interaction.guildId}, {reportChannelID: null});
  } else if (options.get(`channel`)) {
    result = await database.updateEntry(`Guilds`, {guildID: interaction.guildId}, {reportChannelID: options.get(`channel`).channel.id});
  } else {
    replyHelper.interactionReply(interaction, { content: `Please provide a channel or set disable to true to disable the report channel.`, flags: Discord.MessageFlags.Ephemeral });
    activeChanges.delete(interaction.guildId);
    return;
  }

  if (result) {
    replyHelper.interactionReply(interaction, { content: `Report channel has been updated!`, flags: Discord.MessageFlags.Ephemeral });
  } else {
    replyHelper.interactionReply(interaction, { content: `There was an error updating the report channel.\nTell the bot developers if the issue persists.`, flags: Discord.MessageFlags.Ephemeral });
  }

  activeChanges.delete(interaction.guildId);
}

async function changeReportRole(interaction) {
  const options = interaction.options;
  let result;

  if (options.get(`disable`) && options.get(`disable`).value) {
    result = await database.updateEntry(`Guilds`, {guildID: interaction.guildId}, {reportRoleID: null});
  } else if (options.get(`role`)) {
    result = await database.updateEntry(`Guilds`, {guildID: interaction.guildId}, {reportRoleID: options.get(`role`).role.id});
  } else {
    replyHelper.interactionReply(interaction, { content: `Please provide a role or set disable to true to disable the report role.`, flags: Discord.MessageFlags.Ephemeral });
    activeChanges.delete(interaction.guildId);
    return;
  }

  if (result) {
    replyHelper.interactionReply(interaction, { content: `Report role has been updated!`, flags: Discord.MessageFlags.Ephemeral });
  } else {
    replyHelper.interactionReply(interaction, { content: `There was an error updating the report role.\nTell the bot developers if the issue persists.`, flags: Discord.MessageFlags.Ephemeral });
  }

  activeChanges.delete(interaction.guildId);
}

async function changeTimeoutRole(interaction) {
  const options = interaction.options;
  let result;

  if (options.get(`disable`) && options.get(`disable`).value) {
    result = await database.updateEntry(`Guilds`, {guildID: interaction.guildId}, {timeoutRoleID: null});
  } else if (options.get(`role`)) {
    result = await database.updateEntry(`Guilds`, {guildID: interaction.guildId}, {timeoutRoleID: options.get(`role`).role.id});
  } else {
    replyHelper.interactionReply(interaction, { content: `Please provide a role or set disable to true to disable the timeout role.`, flags: Discord.MessageFlags.Ephemeral });
    activeChanges.delete(interaction.guildId);
    return;
  }

  if (result) {
    replyHelper.interactionReply(interaction, { content: `Timeout role has been updated!`, flags: Discord.MessageFlags.Ephemeral });
  } else {
    replyHelper.interactionReply(interaction, { content: `There was an error updating the timeout role.\nTell the bot developers if the issue persists.`, flags: Discord.MessageFlags.Ephemeral });
  }

  activeChanges.delete(interaction.guildId);
}
