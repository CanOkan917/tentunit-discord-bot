module.exports = {
    name: 'interactionCreate',
    async execute(interaction, client) {
        if (interaction.isChatInputCommand()) {
            const command = client.shlashCommands.get(interaction.commandName);
            if (!command) return;

            try {
                // if (message.guild.id == "0") return message.reply("`❌ Uzun bir görev sonuna gelmiş bulunuyorum. Bu yüzden artık hizmette bulunamıyorum. Üzgünüm.`").then(message => message.delete({ timeout: 1500 }));
                await command.execute(interaction, client);
            } catch(error) {
                console.log(error);
                await interaction.reply({
                    content: "`❌ Küçük bir hatayla karşılaştım!`",
                    ephemeral: true // sadece gönderen görebilecek!
                });
            }
        }
    }
};