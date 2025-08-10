import SlackBot from "@class/SlackBot.js";

const main = async (): Promise<void> => {
	const bot: SlackBot = new SlackBot();
	bot.run();
};

main();
