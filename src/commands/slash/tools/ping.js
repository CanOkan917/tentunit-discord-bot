const { SlashCommandBuilder } = require('@discordjs/builders');
const { Client, CommandInteraction } = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder().setName('ping').setDescription(`BOT'un gecikmesini ölçer!`),
    /**
     * 
     * @param {CommandInteraction} interaction 
     * @param {Client} client 
     */
    async execute(interaction, client) {
        const message = await interaction.deferReply({
            withResponse: true
        });

        const newMessage = `API Gecikmesi: ${client.ws.ping}`;
        await interaction.editReply({
            content: newMessage
        });
    }
}