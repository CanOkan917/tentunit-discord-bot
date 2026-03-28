const { PermissionsBitField } = require('discord.js');

module.exports = {
    name: 'closeTicket',
    async execute(interaction, client) {
        if (interaction.isButton() && interaction.customId.startsWith('closeticket')) {
            const ticketOwner = interaction.customId.split('-')[1];

            const ticketKey = `ticket-${interaction.guildId}-${ticketOwner}`;
            const hasTicket = await client.db.has(ticketKey);
            const storedChannel = await client.db.get(ticketKey);

            // If there is no stored ticket or the channel ID does not match
            if (!hasTicket || storedChannel !== interaction.channelId) {
                return interaction.reply({
                    content: '⚠️ This support ticket has already been closed!',
                    ephemeral: true,
                });
            }

            const channel = client.channels.cache.get(interaction.channelId);
            if (!channel) {
                return interaction.reply({
                    content: '❌ Channel not found.',
                    ephemeral: true,
                });
            }

            await interaction.reply({ content: '🔒 Closing support ticket...' });

            setTimeout(async () => {
                try {
                    // Hide the channel
                    await channel.permissionOverwrites.set([
                        {
                            id: interaction.guildId,
                            deny: [PermissionsBitField.Flags.ViewChannel],
                        },
                    ]);

                    // Move to closed tickets category
                    if (client.config.closedTicketCategoryId) {
                        await channel.setParent(client.config.closedTicketCategoryId).catch(() => {});
                    }

                    // Delete the database record
                    await client.db.delete(ticketKey);

                    // Information message
                    await channel.send(`🎟️ Ticket has been closed by <@${interaction.user.id}>!`);

                    // Logging
                    if (client.logger) {
                        client.logger.info(
                            `Support ticket closed: ${interaction.user.username}#${interaction.user.discriminator} (${interaction.channel.id})`
                        );
                    } else {
                        console.log(
                            `[INFO] Ticket closed: ${interaction.user.username}#${interaction.user.discriminator}`
                        );
                    }
                } catch (err) {
                    console.error('❌ Ticket closing error:', err);
                    await interaction.followUp({
                        content: '❌ An error occurred while closing the ticket.',
                        ephemeral: true,
                    });
                }
            }, 2000);
        }
    },
};