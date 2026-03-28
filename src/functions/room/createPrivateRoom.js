const { PermissionsBitField, ChannelType, EmbedBuilder } = require('discord.js');

module.exports = (client) => {
    client.room = {
        private: async (interaction) => {
            try {
                const user = interaction.options.getUser('kullanıcı') || interaction.options.getUser('user');

                // Kanal oluştur
                const channel = await interaction.guild.channels.create({
                    name: `private-${interaction.user.username}`,
                    type: ChannelType.GuildText,
                    parent: client.config.privateRoomsCategoryId,
                    permissionOverwrites: [
                        {
                            id: interaction.guildId,
                            deny: [PermissionsBitField.Flags.ViewChannel]
                        },
                        {
                            id: interaction.user.id,
                            allow: [PermissionsBitField.Flags.ViewChannel]
                        },
                        {
                            id: user.id,
                            allow: [PermissionsBitField.Flags.ViewChannel]
                        }
                    ]
                });

                // Bilgilendirme Embed'i
                const embed = new EmbedBuilder()
                    .setTitle('👋 Merhaba!')
                    .setDescription(
                        `Bu oda <@${interaction.user.id}> tarafından oluşturuldu! 🎉\n\n` +
                        `Bu odaya özel komutlar:\n\n` +
                        `• **/add <kullanıcı>** → Kullanıcıyı bu kanala ekler.\n` +
                        `• **/remove <kullanıcı>** → Kullanıcıyı bu kanaldan çıkarır.\n` +
                        `• **/close** → Bu kanalı kapatır.`
                    )
                    .setColor('#00ffb3')
                    .setFooter({ text: 'bilko Sözlük • Özel Oda Sistemi' })
                    .setTimestamp();

                await channel.send({ embeds: [embed] });

                // QuickDB ile kayıt (asenkron)
                await client.privateDB.set(`private-${interaction.user.id}`, channel.id);

                // Kullanıcıya bilgi
                await interaction.reply({
                    content: `🎉 Yeni özel oda başarıyla oluşturuldu: <#${channel.id}>`,
                    ephemeral: true
                });

            } catch (err) {
                console.error('Özel oda oluşturulurken hata oluştu:', err);
                await interaction.reply({
                    content: '❌ Oda oluşturulurken bir hata meydana geldi.',
                    ephemeral: true
                });
            }
        }
    };
};
