const chalk = require('chalk');

module.exports = {
    name: 'messageCreate',
    once: false,
    async execute(message, client) {
        if (message.author.bot) return;
        const minLength = client.config.minPointsMessageLength;
        const baseXP = client.config.baseXpToLevelUp;
        const multiplier = client.config.difficultyMultiplier || 1.2;
        const logChannelId = client.config.levelLogChannelId;
        const cooldown = client.config.xpCooldownMs ?? 60 * 1000;
        const randomXpEnabled = client.config.randomXpEnabled ?? true;

        if (!client.cooldowns) client.cooldowns = new Map();

        const lastData = client.cooldowns.get(message.author.id) || { time: 0, lastMsg: "" };
        const now = Date.now();

        // Spam / cooldown kontrolü
        if (
            now - lastData.time < cooldown ||
            message.content.trim().toLowerCase() === lastData.lastMsg.trim().toLowerCase()
        ) {
            client.cooldowns.set(message.author.id, { time: now, lastMsg: message.content });
            return;
        }

        client.cooldowns.set(message.author.id, { time: now, lastMsg: message.content });

        // --- XP kazanımı ---
        if (message.content.length > minLength) {
            const basePoints = Math.floor(message.content.length / minLength);
            if (basePoints > 0) {
                let gained = randomXpEnabled
                    ? Math.floor(Math.random() * basePoints) + 1
                    : basePoints;

                if (client.config.xpMinPerGain)
                    gained = Math.max(gained, client.config.xpMinPerGain);
                if (client.config.xpMaxPerGain)
                    gained = Math.min(gained, client.config.xpMaxPerGain);

                // XP ekleme (QuickDB asenkron)
                await client.level.add(`puan-${message.author.id}`, gained);
            }
        }

        // XP ve seviye bilgilerini asenkron al
        const [currentXP, currentLevel] = await Promise.all([
            client.level.get(`puan-${message.author.id}`) || 0,
            client.level.get(`level-${message.author.id}`) || 1
        ]);

        // Gereken XP
        const requiredXP = Math.floor(baseXP * currentLevel * multiplier);

        // Seviye atlama kontrolü
        if (currentXP >= requiredXP) {
            const channel = client.channels.cache.get(logChannelId) || message.channel;

            // Seviye artır
            await client.level.add(`level-${message.author.id}`, 1);
            await client.level.set(`puan-${message.author.id}`, currentXP - requiredXP);

            const newLevel = await client.level.get(`level-${message.author.id}`);

            try {
                await channel.send(
                    `🎉 <@${message.author.id}> **${currentLevel}** seviyesinden **${newLevel}** seviyesine yükseldi!`
                );
            } catch (err) {
                console.log(chalk.red('Seviye mesajı gönderilemedi:'), err.message);
            }

            // Rol verme
            for (const rank of client.config.levelRoles) {
                const [reqLevel, roleId] = rank.split('-');
                if (newLevel >= parseInt(reqLevel)) {
                    try {
                        await message.member.roles.add(roleId);
                    } catch (err) {
                        console.log(chalk.yellow(`Rol verilemedi (${roleId}): ${err.message}`));
                    }
                }
            }
        }
    }
};