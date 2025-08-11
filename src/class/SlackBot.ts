import "dotenv/config";

import type { WebClient } from "@slack/web-api";
import process from "node:process";
import console from "node:console";

import web from "@middleware/SlackApi.js";

import type SlackConversationsResopnse from "@interface/Slack/Channel/SlackConversationsResponse.interface.js";
import type SlackChannel from "@interface/Slack/Channel/SlackChannel.interface.js";
import type ProcessedMessage from "@interface/Slack/Message/ProcessedMessage.interface.js";
import type SlackHistoryResponse from "@interface/Slack/History/SlackHistoryResponse.interface.js";
import type SlackMessageBlock from "@interface/Slack/Message/SlackMessageBlock.interface.js";
import type UserInfo from "@interface/Slack/User/UserInfo.interface.js";
import type SlackUserResponse from "@interface/Slack/User/SlackUserResponse.interface.js";
import type SlackUser from "@interface/Slack/User/SlackUser.interface.js";

import type { SlackPollResponse } from "@type/SlackPollResponse.type.js";
import type { SlackUserResponseDictionary } from "@type/SlackUserResponseDictionary.type.js";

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
		this.channelName = (process.env["SLACK_CHANNEL_NAME"] ?? "").replace(
			/^#/,
			""
		);
		this.searchPattern = process.env["SEARCH_PATTERN"] ?? "";
		this.emailSufix = process.env["EMAIL_SUFIX"] ?? "";
		this.daysBack = Number(process.env["DAYS_BACK"]);
	}

	public run = async (): Promise<void> => {
		try {
			const endTime: Date = new Date();
			const startTime: Date = new Date(
				endTime.getTime() - this.daysBack * 24 * 60 * 60 * 1000
			);

			const oldestTimestamp: number = Math.floor(
				startTime.getTime() / 1000
			);

			const channelId: string | null = await this.GetChannelId();

			if (!channelId)
				throw new Error(`Could not find channel: #${this.channelName}`);

			const messages: ProcessedMessage[] = await this.FetchMessage(
				channelId,
				oldestTimestamp
			);

			if (messages.length === 0 || !messages[0]?.blocks)
				throw new Error("No messages found that match the criteria");

			const pollResponses: SlackPollResponse =
				this.ParseSimplePollResponse(messages[0].blocks);

			const detailedResults: SlackUserResponseDictionary =
				await this.TransformSlackIdsToObjects(pollResponses);

			console.log(detailedResults);
		} catch (err) {
			console.log(err);
			process.exit(1);
		}
	};

	protected GetChannelId = async (): Promise<string | null> => {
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
			console.error(err);
			return null;
		}
	};

	protected FetchMessage = async (
		channelId: string,
		oldestTimestamp: number
	): Promise<ProcessedMessage[]> => {
		const messages: ProcessedMessage[] = [];
		let cursor: string | undefined = "";

		try {
			do {
				const response: SlackHistoryResponse =
					(await this.slackClient.conversations.history({
						channel: channelId,
						oldest: oldestTimestamp.toString(),
						limit: 5,
						cursor,
					})) as SlackHistoryResponse;

				for (const message of response.messages) {
					if (!message.text) continue;
					if (!message.blocks) continue;
					if (
						this.searchPattern &&
						!message.text
							.toLowerCase()
							.includes(this.searchPattern.toLowerCase())
					)
						continue;

					const POLL_RESPONSE: string = this.GetSimplePollResponse(
						message.blocks
					);

					messages.push({
						timestamp: message.ts,
						user: message.user || "Unknown",
						text: message.text,
						channel: channelId,
						blocks: POLL_RESPONSE,
					});
				}

				cursor = response.response_metadata?.next_cursor;
			} while (cursor);
		} catch (err) {
			console.error("Error fetching messages: ", err);
		}

		return messages;
	};

	protected GetSimplePollResponse = (
		messageBlocks: SlackMessageBlock[]
	): string => {
		let finalString: string;

		try {
			if (messageBlocks.length === 0 && !messageBlocks)
				throw new Error("No Slack message block passed");
			if (!messageBlocks[0]?.text?.text || !messageBlocks[2]?.text?.text)
				throw new Error(
					"Required text fields are missing in the message block"
				);

			const MESSAGE: string = messageBlocks[0]?.text?.text;
			const RESULTS: string = messageBlocks[2]?.text?.text;

			finalString = `${MESSAGE} --- ${RESULTS}`;
		} catch (err) {
			console.error(err);
			finalString = `ERROR`;
		}

		return finalString;
	};

	protected ParseSimplePollResponse = (block: string): SlackPollResponse => {
		const pollResponse: SlackPollResponse = {};

		const regex: RegExp =
			/\*(\d)\*(?: \(.*?\))?\s*`\d`\n+([^]*?)?(?=\n\*(\d)\*|---|$)/gs;

		for (const match of block.matchAll(regex)) {
			const key: number = Number(match[1]);
			const usersString: string = match[2]?.trim() ?? "";

			const users: string[] = usersString
				?.split(",")
				.map((s) => s.trim())
				.filter((s) => s.startsWith("<@") && s.endsWith(">"));

			pollResponse[key] = users;
		}

		const lastOptionRegex: RegExp = /\*5\*(?: \(.*?\))?\s*`\d`/g;
		if (lastOptionRegex.test(block) && !pollResponse[5]) {
			pollResponse[5] = [];
		}

		return pollResponse;
	};

	protected GetUserInfo = async (userId: string): Promise<UserInfo> => {
		let generatedUserInfo: UserInfo;

		try {
			const response: SlackUserResponse =
				(await this.slackClient.users.info({
					user: userId,
				})) as SlackUserResponse;

			const user: SlackUser = response.user;

			if (!user.name || !user.real_name)
				throw new Error("Name not found");

			generatedUserInfo = {
				name: user.real_name,
				email: `${user.name}@${this.emailSufix}.com`,
			};
		} catch (err) {
			console.error(err);
			generatedUserInfo = {
				name: "Unknown",
				email: "",
			};
		}

		return generatedUserInfo;
	};

	protected TransformSlackIdsToObjects = async (
		data: SlackPollResponse
	): Promise<SlackUserResponseDictionary> => {
		const detailedResults: SlackUserResponseDictionary = {};

		for (const [keyAsString, userIds] of Object.entries(data)) {
			const key: number = Number(keyAsString);
			const usersInfo: UserInfo[] = [];

			const promises: Promise<UserInfo>[] = userIds.map((userId) =>
				this.GetUserInfo(userId.slice(2, -1))
			);

			const results: UserInfo[] = await Promise.all(promises);

			usersInfo.push(...results.filter((info) => info));
			detailedResults[key] = usersInfo;
		}

		return detailedResults;
	};
}

export default SlackBot;
