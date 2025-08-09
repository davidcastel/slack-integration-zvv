import "dotenv/config";

import type { WebClient } from "@slack/web-api";

import web from "@middleware/SlackApi.js";

import type SlackConversationsResopnse from "@interface/Slack/Channel/SlackConversationsResponse.interface.js";
import type SlackChannel from "@interface/Slack/Channel/SlackChannel.interface.js";

class SlackBot {
	private slackClient: WebClient;
	private channelName: string;
	private searchPattern: string;
	private daysBack: number;
	private emailSufix: string;

	constructor() {
		const REQ_ENV_VAR = [
			"SLACK_BOT_TOKEN",
			"SLACK_CHANNEL_NAME",
			"SEARCH_PATTERN",
			"DAYS_BACK",
			"EMAIL_SUFIX",
		];

		for (const ENV_VAR of REQ_ENV_VAR) {
			if (!process.env[ENV_VAR])
				throw new Error(
					`Missing required environment variable: ${ENV_VAR}`
				);
		}

		this.slackClient = web;
		this.channelName = (process.env["SLACK_CHANNEL_NAME"] || "").replace(
			/^#/,
			""
		);
		this.searchPattern = process.env["SEARCH_PATTERN"] || "";
		this.emailSufix = process.env["EMAIL_SUFIX"] || "";
		this.daysBack = Number(process.env["DAYS_BACK"]);
	}

	private GetChannelId = async (): Promise<string | null> => {
		try {
			const response: SlackConversationsResopnse =
				(await this.slackClient.conversations.list({
					types: "private_channel",
					limit: 100,
					exclude_archived: true,
				})) as SlackConversationsResopnse;

			const channel: SlackChannel | undefined = response.channels.find(
				(ch) => ch.name === this.channelName
			);

			if (!channel)
				throw new Error(`Channel ${this.channelName} was not found`);

			return channel.id;
		} catch (err) {
			return null;
		}
	};
}
