import SlackBot from "@class/SlackBot.js";

const main = async (): Promise<void> => {
	const bot: SlackBot = new SlackBot();
	bot.run();
};

if (require.main === module) main();
