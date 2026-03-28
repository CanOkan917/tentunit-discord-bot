const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'rank',
    aliases: ['rank', 'level', 'xp', 'seviye'],
    async execute(client, message, args) {
        // User (if mentioned, use that; otherwise the message author)
        const user = message.mentions.users.first() || message.author;

        // Fetch data from QuickDB asynchronously
        const currentLevel = (await client.level.get(`level-${user.id}`)) || 1;
        const currentXP = (await client.level.get(`puan-${user.id}`)) || 0;

        // Dynamic XP requirement (from config)
        const baseXP = client.config.baseXpToLevelUp || client.config.minPointsToLevelUp;
        const multiplier = client.config.difficultyMultiplier || 1.2;
        const requiredXP = Math.floor(baseXP * currentLevel * multiplier);

        // Percentage calculation
        const progressPercent = Math.min((currentXP / requiredXP) * 100, 100);
        const barLength = 20; // total bar units
        const filledBars = Math.round((progressPercent / 100) * barLength);
        const progressBar = '🟩'.repeat(filledBars) + '⬛'.repeat(barLength - filledBars);

        // Create embed
        const embed = new EmbedBuilder()
            .setAuthor({
                name: `${user.username} • Level Information`,
                iconURL: user.displayAvatarURL({ dynamic: true })
            })
            .setColor('#00ffb3')
            .setDescription(
                `**Level:** ${currentLevel}\n` +
                `**Experience (XP):** ${currentXP.toLocaleString()} / ${requiredXP.toLocaleString()} (${progressPercent.toFixed(1)}%)\n\n` +
                `${progressBar}\n\n` +
                `🆙 You need **${(requiredXP - currentXP).toLocaleString()} XP** to reach the next level.`
            )
            .setFooter({ text: `XP & Level System • ${client.user.username}` })
            .setTimestamp();

        message.reply({ embeds: [embed] });
    }
};
