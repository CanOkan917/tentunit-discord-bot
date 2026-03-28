const chalk = require('chalk');
const { Client, ActivityType } = require('discord.js');

module.exports = {
    name: 'clientReady',
    once: true,
    /**
     * 
     * @param {Client} client 
     */
    async execute(client) {
        console.log(' BOT » ' + chalk.blue('This BOT is made by CanOkan.'));
        console.log('INFO » ' + chalk.green('BOT is online'));

        const activityList = [
            "www.tentunit.com",
            "help.tentunit.com"
        ];
        setInterval(() => {
            const activity = Math.floor(Math.random() * activityList.length);
            client.user.setActivity(activityList[activity], { type: ActivityType.Watching });
        }, 10000);
    }
};