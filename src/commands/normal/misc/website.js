const { Message, Client, hyperlink } = require('discord.js');

module.exports = {
    name: 'website',
    aliases: ['web', 'website', 'site'],
    /**
     * 
     * @param {Client} client 
     * @param {Message} message 
     * @param {string[]} args 
     */
    async execute(client, message, args) {
        const msg = hyperlink("www.tentunit.com", "https://www.tentunit.com");
        await message.reply({ content: `🔗 Tentunit: ${msg}` });
    }
}