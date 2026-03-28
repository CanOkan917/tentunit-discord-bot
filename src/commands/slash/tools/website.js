const { SlashCommandBuilder } = require('@discordjs/builders');
const { Client, CommandInteraction, hyperlink } = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder().setName('website').setDescription(`bilko sözlük web sitesi linkini gösterir`),
    /**
     * 
     * @param {CommandInteraction} interaction 
     * @param {Client} client 
     */
    async execute(interaction, client) {
        const msg = hyperlink("www.tentunit.com", "https://www.tentunit.com");
        await interaction.reply({ content: `🔗 Tentunit: ${msg}` });
    }
}