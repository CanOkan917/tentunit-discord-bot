const chalk = require('chalk');

module.exports = {
    name: 'guildMemberRemove',
    once: false,
    async execute(client) {
        const guild = client.guilds.cache.get('1010579019772735678');
        client.channels.cache.find(channel => channel.id == client.config.totalUsers).setName("Total Users: " + guild.memberCount);
    }
};