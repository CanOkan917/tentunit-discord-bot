module.exports = {
    name: 'ticketCreate',
    async execute(interaction, client) {
        if (!interaction.isButton()) return;

        switch (interaction.customId) {
            case "createTicket":
                console.log('create!');
                client.createRoom(interaction);
                break;

            default:
                break;
        }
    }
};