const { EmbedBuilder, ChannelType, PermissionsBitField, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = (client) => {
    client.createRoom = async (interaction) => {
        try {
            // Does the user already have an open support ticket?
            const hasTicket = await client.db.has(`ticket-${interaction.guildId}-${interaction.user.id}`);

            if (!hasTicket) {
                // Permissions for staff roles
                const perms = client.config.permittedTicketRoles.map((id) => ({
                    id,
                    allow: [
                        PermissionsBitField.Flags.ViewChannel,
                        PermissionsBitField.Flags.ManageMessages
                    ]
                }));

                // Create channel
                const channel = await interaction.guild.channels.create({
                    name: `ticket-${interaction.user.username}`,
                    type: ChannelType.GuildText,
                    parent: client.config.ticketCategoryId,
                    permissionOverwrites: [
                        {
                            id: interaction.guildId,
                            deny: [PermissionsBitField.Flags.ViewChannel]
                        },
                        {
                            id: interaction.user.id,
                            allow: [PermissionsBitField.Flags.ViewChannel]
                        },
                        ...perms
                    ]
                });

                // Informational embed
                const embed = new EmbedBuilder()
                    .setTitle('🎫 Welcome!')
                    .setDescription(
                        'Thank you for contacting us! 🙌\n\n' +
                        'You can click the **🔒 button** below to close this ticket.'
                    )
                    .setColor('#00F3FF')
                    .setFooter({ text: 'Tentunit • Support System' })
                    .setTimestamp();

                // Close button
                const buttons = new ActionRowBuilder().addComponents(
                    new ButtonBuilder()
                        .setCustomId(`closeticket-${interaction.user.id}`)
                        .setLabel('🔒 Close Ticket')
                        .setStyle(ButtonStyle.Danger)
                );

                // Channel message
                await channel.send({
                    content: `Support ticket opened for <@${interaction.user.id}>`,
                    embeds: [embed],
                    components: [buttons]
                });

                // Save to database (QuickDB → await set)
                await client.db.set(`ticket-${interaction.guildId}-${interaction.user.id}`, channel.id);

                // Info message to user
                await interaction.reply({
                    content: `🎉 Your support ticket has been created: <#${channel.id}>`,
                    ephemeral: true
                });

                // Log entry
                if (client.logger)
                    client.logger.info(`New support ticket: ${interaction.user.username}#${interaction.user.discriminator}`);
                else
                    console.log(`[INFO] New support ticket: ${interaction.user.username}#${interaction.user.discriminator}`);

            } else {
                // If the user already has an open ticket
                const existingChannelId = await client.db.get(`ticket-${interaction.guildId}-${interaction.user.id}`);

                const embed = new EmbedBuilder()
                    .setDescription(`📩 You already have an open support ticket: <#${existingChannelId}>`)
                    .setColor('Red');

                await interaction.reply({ embeds: [embed], ephemeral: true });
            }
        } catch (err) {
            console.error('❌ Error while creating support room:', err);
            await interaction.reply({
                content: '❌ An error occurred while creating the support room.',
                ephemeral: true
            });
        }
    };
};
