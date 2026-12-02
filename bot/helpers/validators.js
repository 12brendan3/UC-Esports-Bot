const uniEmojiRegexReq = require(`emoji-regex`);

const uniEmojiRegex = uniEmojiRegexReq();

// Exports
module.exports = {validateEmoji};

async function validateEmoji(client, emoji) {
  if (uniEmojiRegex.test(emoji)) {
    return true;
  }

  if (client.emojis.cache.has(emoji)) {
    return true;
  }

  try {
    const foundEmoji = await client.application.emojis.fetch(emoji);
    if (foundEmoji && foundEmoji.size > 0) {
      return true;
    }
  } catch {}

  return false;
}
