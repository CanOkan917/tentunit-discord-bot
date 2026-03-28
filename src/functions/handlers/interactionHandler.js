const fs = require('fs');
const chalk = require('chalk');

module.exports = (client) => {
    client.interactionHandler = async () => {
        const eventFolders = fs.readdirSync('./src/interactions');
        for (const folder of eventFolders) {
            const eventFiles = fs.readdirSync(`./src/interactions/${folder}`).filter(file => file.endsWith('.js'));
            switch (folder) {
                case "select":
                    for (const file of eventFiles) {
                        const event = require(`../../interactions/${folder}/${file}`);
                        client.on("interactionCreate", (...args) => event.execute(...args, client));
                        console.log('INFO » ' + chalk.yellow(`Loaded select menu interaction ${event.name}`));
                    }
                    break;
                    
                case "button":
                    for (const file of eventFiles) {
                        const event = require(`../../interactions/${folder}/${file}`);
                        client.on("interactionCreate", (...args) => event.execute(...args, client));
                        console.log('INFO » ' + chalk.yellow(`Loaded button interaction ${event.name}`));
                    }
                    break;
                
                case "modal":
                    for (const file of eventFiles) {
                        const event = require(`../../interactions/${folder}/${file}`);
                        client.on("interactionCreate", (...args) => event.execute(...args, client));
                        console.log('INFO » ' + chalk.yellow(`Loaded modal interaction ${event.name}`));
                    }
                    break;

                default:
                    break;
            }
        }
    }
};