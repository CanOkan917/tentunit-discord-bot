const { PermissionsBitField, EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'clear',
    aliases: ['temizle', 'sil'],
    async execute(client, message, args) {
        // Yetki kontrolü
        if (!message.member.permissions.has(PermissionsBitField.Flags.ManageMessages)) {
            await message.reply({ content: '❌ Bu komutu kullanmak için **Mesajları Yönet** iznine sahip olmalısın.' });
            return;
        }

        // Sayı kontrolü
        const amount = parseInt(args[0]);
        if (!amount) return message.reply('⚠️ Lütfen silinecek mesaj sayısını belirt.');
        if (isNaN(amount)) return message.reply('❌ Geçerli bir sayı gir.');
        if (amount > 100) return message.reply('⚠️ En fazla **100** mesaj silebilirim.');
        if (amount < 1) return message.reply('⚠️ En az **1** mesaj silebilirim.');

        try {
            // Mesajları sil
            const fetched = await message.channel.messages.fetch({ limit: amount });
            const deleted = await message.channel.bulkDelete(fetched, true);

            // Başarı mesajı
            const embed = new EmbedBuilder()
                .setColor('Green')
                .setDescription(`🧹 **${deleted.size}** mesaj başarıyla silindi!`);

            const confirmMsg = await message.channel.send({ embeds: [embed] });

            // Onay mesajını 5 saniye sonra kaldır
            setTimeout(() => confirmMsg.delete().catch(() => {}), 5000);

        } catch (error) {
            console.error(error);

            // Hata mesajı (örneğin eski mesajlar)
            message.reply({
                content: '❌ Sadece **son 14 gün içinde** gönderilmiş mesajlar silinebilir.',
            });
        }
    }
};