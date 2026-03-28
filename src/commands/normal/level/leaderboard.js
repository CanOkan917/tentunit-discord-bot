const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'liderlik',
    aliases: ['top', 'leaderboard', 'siralama'],
    async execute(client, message, args) {
        try {
            // Get all data from QuickDB
            const allData = await client.level.all();

            // Filter only level keys
            const levelData = await Promise.all(
                allData
                    .filter(i => i.id.startsWith('level-')) // in quick.db, ID comes as lowercase (id)
                    .map(async i => {
                        const userID = i.id.split('level-')[1];
                        const xp = (await client.level.get(`puan-${userID}`)) || 0;
                        return {
                            userID,
                            level: i.value, // quick.db -> i.value
                            xp
                        };
                    })
            );

            // Sorting
            const sorted = levelData
                .sort((a, b) => (b.level === a.level ? b.xp - a.xp : b.level - a.level))
                .slice(0, 10);

            if (sorted.length === 0)
                return message.reply('⚠️ No one has gained any levels yet.');

            // Prepare embed
            const embed = new EmbedBuilder()
                .setTitle('🏆 Server Leaderboard')
                .setColor('#ffd700')
                .setDescription(
                    sorted
                        .map((u, index) => {
                            const user = client.users.cache.get(u.userID);
                            const name = user ? user.username : 'Unknown';
                            const medal =
                                index === 0 ? '🥇' :
                                index === 1 ? '🥈' :
                                index === 2 ? '🥉' : '🔹';
                            return `${medal} **${index + 1}.** <@${u.userID}> — **Level ${u.level}** (${u.xp} XP)`;
                        })
                        .join('\n')
                )
                .setFooter({ text: `XP & Level System • ${client.user.username}` })
                .setTimestamp();

            message.reply({ embeds: [embed] });
        } catch (err) {
            console.error('Error in leaderboard command:', err);
            message.reply('❌ An error occurred, please try again later.');
        }
    }
};
