const { REST } = require('@discordjs/rest');
const { Routes } = require('discord-api-types/v9');
const fs = require('fs');
const chalk = require('chalk');
const { Client } = require('discord.js');

/**
 * 
 * @param {Client} client 
 */
module.exports = (client) => {
    client.commandHandler = async () => {
        const normalCommandFolders = fs.readdirSync('./src/commands/normal');
        for (const folder of normalCommandFolders) {
            const commandFiles = fs.readdirSync(`./src/commands/normal/${folder}`).filter(file => file.endsWith('.js'));
            for (const file of commandFiles) {
                const command = require(`../../commands/normal/${folder}/${file}`);
                client.commands.set(command.name, command);
                console.log('INFO » ' + chalk.yellow(`Loaded ! command ${command.name}`));
            }
        }
        client.on("messageCreate", async (message) => {
            if (message.author.bot || !message.content.startsWith(client.config.prefix)) return;

            const args = message.content.slice(client.config.prefix.lenght).trim().split(' ');
            const cmd = args.shift().toLocaleLowerCase().split(client.config.prefix)[1];
            const command = client.commands.get(cmd) || client.commands.find(a => a.aliases && a.aliases.includes(cmd));
            if (!command) return;

            try {
                command.execute(client, message, args);
            } catch (error) {
                console.log(' ERR » ' + chalk.red(error));
                message.delete();
                message.reply({ content: "`❌ Küçük bir hatayla karşılaştım!`", ephemeral: true });
            }
        });

        const commandFolders = fs.readdirSync('./src/commands/slash');
        for (const folder of commandFolders) {
            const commandFiles = fs.readdirSync(`./src/commands/slash/${folder}`).filter(file => file.endsWith('.js'));
            for (const file of commandFiles) {
                const command = require(`../../commands/slash/${folder}/${file}`);
                client.shlashCommands.set(command.data.name, command);
                client.shlashCommandArray.push(command.data.toJSON());
                console.log('INFO » ' + chalk.yellow(`Loaded slash command ${command.data.name}`));
            }
        }

        const clientId = '1443700203273195670';
        const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);
        try {
            console.log('INFO » ' + chalk.yellow(`Started refreshing application (/) commands.`));

            await rest.put(Routes.applicationCommands(clientId), {
                body: client.shlashCommandArray,
            });

            console.log('INFO » ' + chalk.green(`Successfully reloaded application (/) commands`));
        } catch (error) {
            console.error(error);
        }
    };
};