const { SlashCommandBuilder } = require('@discordjs/builders');
const { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, PermissionFlagsBits, CommandInteraction, Client } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder().setName('setup').setDescription('Bot\'un tiket açma mesajını gönderir.').setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    /**
     * 
     * @param {CommandInteraction} interaction 
     * @param {Client} client 
     */
    async execute(interaction, client) {
        const embed = new EmbedBuilder()
            .setTitle("Support")
            .setThumbnail("https://media.tentunit.com/logo-with-bg.png")
            .setDescription("Please submit only important questions and issues. Unnecessary support requests will be closed.")
            .setFooter({ text: "Click the ✉️ emoji below to confirm this and open a support ticket." });

        const createButton = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('createTicket')
                .setLabel("✉️ Create Support Ticket")
                .setStyle(ButtonStyle.Success),
        );

        client.channels.cache.find(channel => channel.id == interaction.channelId).send({ content: '', embeds: [embed], components: [createButton] });
        await interaction.reply({ content: "Bilet mesajı başarıyla gönderildi! ✅", ephemeral: true });
    }
}