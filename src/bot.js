require('dotenv').config();
const Discord = require('discord.js');
const fs = require('fs');
const path = require('path');
const chalk = require('chalk');
const { QuickDB } = require('quick.db');

const config = require('./config/data');
const language = require('./config/lang');

const client = new Discord.Client({
    intents: [
        Discord.GatewayIntentBits.Guilds,
        Discord.GatewayIntentBits.GuildMembers,
        Discord.GatewayIntentBits.GuildBans,
        Discord.GatewayIntentBits.GuildMessages,
        Discord.GatewayIntentBits.MessageContent,
        Discord.GatewayIntentBits.DirectMessages,
    ],
});

client.config = config;
client.language = language;

const dbDirInput = process.env.DB_DIR || 'src/database';
const dbDir = path.isAbsolute(dbDirInput) ? dbDirInput : path.resolve(process.cwd(), dbDirInput);
fs.mkdirSync(dbDir, { recursive: true });

client.db = new QuickDB({ filePath: path.join(dbDir, process.env.TICKET_DB_FILE || 'ticket.sqlite') });
client.privateDB = new QuickDB({ filePath: path.join(dbDir, process.env.PRIVATE_DB_FILE || 'private.sqlite') });
client.level = new QuickDB({ filePath: path.join(dbDir, process.env.LEVEL_DB_FILE || 'level.sqlite') });

client.commands = new Discord.Collection();
client.shlashCommands = new Discord.Collection();
client.menuInteractions = new Discord.Collection();
client.shlashCommandArray = [];
client.normalCommandArray = [];

const functionFolders = fs.readdirSync(`./src/functions`);
for (const folder of functionFolders) {
    const functionFiles = fs.readdirSync(`./src/functions/${folder}`).filter(file => file.endsWith('.js'));
    for (const file of functionFiles) {
        require(`./functions/${folder}/${file}`)(client);
        let fName = file.split('.')[0];
        console.log('INFO » ' + chalk.yellow(`Loaded function ${fName}`));
    }
}

client.commandHandler();
client.eventHandler();
client.interactionHandler();

client.login(config.token);
