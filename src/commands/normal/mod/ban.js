const { PermissionsBitField, EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'ban',
    aliases: ['yasakla'],
    async execute(client, message, args) {
        // Komutu yazan mesajı hemen sil
        if (message.deletable) await message.delete().catch(() => {});

        // Yetki kontrolü
        if (!message.member.permissions.has(PermissionsBitField.Flags.BanMembers)) {
            return message.channel.send({
                content: '❌ Bu komutu kullanmak için **Üyeleri Yasakla** iznine sahip olmalısın.'
            });
        }

        // Etiket ve sebep kontrolü
        const user = message.mentions.members.first();
        const reason = args.slice(1).join(' ') || 'Sebep belirtilmedi';

        if (!user) {
            return message.channel.send('`⚠️ Lütfen yasaklanacak kullanıcıyı etiketle.`');
        }

        // Güvenlik kontrolleri
        if (user.id === message.author.id)
            return message.channel.send('`❌ Kendini yasaklayamazsın.`');
        if (user.id === client.user.id)
            return message.channel.send('`❌ Beni yasaklayamazsın 😅`');
        if (user.id === message.guild.ownerId)
            return message.channel.send('`❌ Sunucu sahibini yasaklayamazsın.`');
        if (!user.bannable)
            return message.channel.send('`⚠️ Bu kullanıcıyı yasaklayamıyorum (rolü benden yüksek olabilir).`');

        // DM mesajı hazırlama
        const dmEmbed = new EmbedBuilder()
            .setTitle(`🚫 ${message.guild.name} sunucusundan yasaklandın!`)
            .addFields(
                { name: 'Sebep', value: reason },
                { name: 'Yasaklayan Yetkili', value: `${message.author.tag}` }
            )
            .setColor('Red')
            .setTimestamp();

        // Log embed
        const logEmbed = new EmbedBuilder()
            .setTitle('🚨 Kullanıcı Yasaklandı')
            .addFields(
                { name: 'Kullanıcı', value: `${user.user.tag} (${user.id})` },
                { name: 'Sebep', value: reason },
                { name: 'Yetkili', value: `${message.author.tag}` }
            )
            .setColor('Red')
            .setTimestamp();

        try {
            // Kullanıcıya DM gönder
            await user.send({ embeds: [dmEmbed] }).catch(() => {});

            // Kullanıcıyı banla
            await message.guild.members.ban(user, {
                reason: `${reason} | Yasaklayan: ${message.author.tag}`,
            });

            // Başarı mesajı (geçici)
            const successEmbed = new EmbedBuilder()
                .setDescription(`✅ **${user.user.tag}** başarıyla yasaklandı.\n**Sebep:** ${reason}`)
                .setColor('Green');

            const successMsg = await message.channel.send({ embeds: [successEmbed] });
            setTimeout(() => successMsg.delete().catch(() => {}), 7000);

            // Log kanalına gönder
            const logChannel = client.channels.cache.get(client.config.punishmentLogChannelId);
            if (logChannel) await logChannel.send({ embeds: [logEmbed] });

        } catch (err) {
            console.error('❌ Ban hatası:', err);
            message.channel.send('❌ Kullanıcı yasaklanırken bir hata oluştu.');
        }
    },
};
