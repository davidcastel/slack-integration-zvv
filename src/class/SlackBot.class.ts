import "dotenv/config";

import web from "@middleware/SlackApi.js";
import type { WebClient } from "@slack/web-api";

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

	private GetSlackClient = () => this.slackClient;
	private GetChannelName = () => this.channelName;
	private GetSearchPattern = () => this.searchPattern;
	private GetDaysBack = () => this.daysBack;
	private GetEmailSufix = () => this.emailSufix;
}
