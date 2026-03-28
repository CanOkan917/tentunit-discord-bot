const { PermissionsBitField, EmbedBuilder } = require('discord.js');
const ms = require('ms');

module.exports = {
    name: 'mute',
    aliases: ['sustur', 'tempmute'],
    async execute(client, message, args) {
        if (message.deletable) await message.delete().catch(() => {});

        if (!message.member.permissions.has(PermissionsBitField.Flags.ManageMessages)) {
            return message.channel.send('❌ Bu komutu kullanmak için **Mesajları Yönet** iznine sahip olmalısın.');
        }

        const user = message.mentions.members.first();
        const süreArg = args[1];
        const reason = args.slice(2).join(' ') || 'Sebep belirtilmedi.';

        if (!user || !süreArg) {
            const usage = new EmbedBuilder()
                .setDescription('📘 Kullanım: `!mute [kullanıcı] [süre (sn/dk/sa/g)] [sebep]`')
                .setColor('Red');
            return message.channel.send({ embeds: [usage] });
        }

        if (user.id === message.author.id)
            return message.channel.send('`❌ Kendini susturamazsın.`');
        if (user.id === client.user.id)
            return message.channel.send('`❌ Beni susturamazsın 😅`');
        if (user.id === message.guild.ownerId)
            return message.channel.send('`❌ Sunucu sahibini susturamazsın.`');

        let muteRol = message.guild.roles.cache.find(role => role.name === client.config.mutedRoleName);
        if (!muteRol) {
            try {
                muteRol = await message.guild.roles.create({
                    name: client.config.mutedRoleName,
                    colors: '#2f3136',
                    permissions: [],
                    reason: 'Susturma rolü oluşturuldu.'
                });

                for (const [_, channel] of message.guild.channels.cache) {
                    await channel.permissionOverwrites.edit(muteRol, {
                        SendMessages: false,
                        Speak: false,
                        AddReactions: false
                    }).catch(() => {});
                }
            } catch (err) {
                console.error('Mute rolü oluşturulamadı:', err);
                return message.channel.send('`❌ Susturma rolü oluşturulamadı.`');
            }
        }

        const süre = süreArg
            .replace('sn', 's')
            .replace('dk', 'm')
            .replace('sa', 'h')
            .replace('g', 'd');

        const süreMs = ms(süre);
        if (!süreMs) {
            return message.channel.send('`⚠️ Geçerli bir süre belirtmelisin (örnek: 10dk, 2sa, 1g).`');
        }

        if (user.roles.cache.has(muteRol.id)) {
            return message.channel.send('`⚠️ Bu kullanıcı zaten susturulmuş.`');
        }

        try {
            await user.roles.add(muteRol.id, reason);

            const muteEmbed = new EmbedBuilder()
                .setDescription(`🔇 <@${user.id}> kullanıcısı **${args[1]}** süreyle susturuldu.`)
                .addFields(
                    { name: 'Sebep', value: reason },
                    { name: 'Yetkili', value: `<@${message.author.id}>` }
                )
                .setColor('Yellow');

            const msg = await message.channel.send({ embeds: [muteEmbed] });
            setTimeout(() => msg.delete().catch(() => {}), 8000);

            const logChannel = client.channels.cache.get(client.config.punishmentLogChannelId);
            if (logChannel) {
                const log = new EmbedBuilder()
                    .setTitle('🔇 Kullanıcı Susturuldu')
                    .addFields(
                        { name: 'Kullanıcı', value: `<@${user.id}>` },
                        { name: 'Süre', value: args[1] },
                        { name: 'Sebep', value: reason },
                        { name: 'Yetkili', value: `<@${message.author.id}>` }
                    )
                    .setColor('Orange')
                    .setTimestamp();
                logChannel.send({ embeds: [log] });
            }

            setTimeout(async () => {
                await user.roles.remove(muteRol.id).catch(() => {});
                const unmuteEmbed = new EmbedBuilder()
                    .setTitle('🔈 Susturma Kaldırıldı')
                    .addFields(
                        { name: 'Kullanıcı', value: `<@${user.id}>` },
                        { name: 'Sebep', value: reason },
                        { name: 'Süre', value: args[1] },
                        { name: 'Kaldıran', value: `<@${client.user.id}>` }
                    )
                    .setColor('Green')
                    .setTimestamp();
                if (logChannel) logChannel.send({ embeds: [unmuteEmbed] });
            }, süreMs);

        } catch (err) {
            console.error('Mute hatası:', err);
            message.channel.send('`❌ Kullanıcı susturulurken bir hata oluştu.`');
        }
    }
};