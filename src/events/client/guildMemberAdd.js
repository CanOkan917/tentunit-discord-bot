module.exports = {
    name: 'guildMemberAdd',
    once: true,
    async execute(member, client) {
        member.roles.add(client.config.memberRoleId);
    }
};