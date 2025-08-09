import { WebClient } from "@slack/web-api";
import "dotenv/config";

import type ProcessedMessage from "./interface/Slack/Message/ProcessedMessage.interface.js";
import type SlackHistoryResponse from "./interface/Slack/History/SlackHistoryResponse.interface.js";
import type SlackMessageBlock from "./interface/Slack/Message/SlackMessageBlock.interface.js";
import type UserInfo from "./interface/Slack/User/UserInfo.interface.js";
import type SlackUserResponse from "./interface/Slack/User/SlackUserResponse.interface.js";
import type SlackConversationsResopnse from "./interface/Slack/Channel/SlackConversationsResponse.interface.js";
import type SlackUser from "./interface/Slack/User/SlackUser.interface.js";

import type { SlackPollResponse } from "./types/SlackPollResponse.type.js";
import type { SlackUserResponseDictionary } from "./types/SlackUserResponseDictionary.type.js";

const TOKEN: string = process.env["SLACK_BOT_TOKEN"] || "";
const SLACK_CHANNEL_NAME: string = process.env["SLACK_CHANNEL_NAME"] || "";
const SEARCH_PATTERN: string = process.env["SEARCH_PATTERN"] || "";
const DAYS_BACK: number = Number(process.env["DAYS_BACK"]);
const EMAIL_SUFIX: string = process.env["EMAIL_SUFIX"] || "";

const web = new WebClient(TOKEN);

const GetChannelId = async (channelName: string): Promise<string | null> => {
	try {
		channelName = channelName.replace(/^#/, "");

		const response: SlackConversationsResopnse =
			(await web.conversations.list({
				types: "public_channel,private_channel",
				limit: 100,
				exclude_archived: true,
			})) as SlackConversationsResopnse;

		const channel =
			response.channels.find((ch) => ch.name === channelName) ||
			undefined;

		if (!channel) throw new Error(`Channel ${channelName} was not found`);

		return channel.id;
	} catch (error) {
		console.log(`Error getting Channel: `, error);
		return null;
	}
};

const FetchMessages = async (
	channelId: string,
	oldestTimestamp: number
): Promise<ProcessedMessage[]> => {
	const messages: ProcessedMessage[] = [];
	let cursor: string | undefined = "";

	try {
		do {
			const response: SlackHistoryResponse =
				(await web.conversations.history({
					channel: channelId,
					oldest: oldestTimestamp.toString(),
					limit: 5,
					cursor,
				})) as SlackHistoryResponse;

			for (const message of response.messages) {
				if (!message.text) continue;
				if (!message.blocks) continue;
				if (
					SEARCH_PATTERN &&
					!message.text
						.toLowerCase()
						.includes(SEARCH_PATTERN.toLowerCase())
				)
					continue;

				const simplePollResponse: string = await GetSimplePollResponses(
					message.blocks
				);

				messages.push({
					timestamp: message.ts,
					user: message.user || "Unknown",
					text: message.text,
					channel: channelId,
					blocks: simplePollResponse,
				});
			}

			cursor = response.response_metadata?.next_cursor;
		} while (cursor);
	} catch (error) {
		console.log(`Error fetching messages: ${error}`);
	}

	return messages;
};

const GetSimplePollResponses = async (
	messageBlocks: SlackMessageBlock[]
): Promise<string> => {
	let finalString: string;

	try {
		if (messageBlocks.length === 0 && !messageBlocks)
			throw new Error("No Slack Message block passed");
		if (!messageBlocks[0]?.text?.text || !messageBlocks[2]?.text?.text)
			throw new Error(
				"Required text fields are missing in the message block."
			);

		const MESSAGE: string = messageBlocks[0]?.text?.text;
		const RESULTS: string = messageBlocks[2]?.text?.text;

		finalString = `${MESSAGE} --- ${RESULTS}`;
	} catch (error) {
		finalString = `ERROR: ${error}`;
	}
	return finalString;
};

const ParseSimplePollResponse = async (
	block: string
): Promise<SlackPollResponse> => {
	let pollResponse: SlackPollResponse = {};

	const regex: RegExp =
		/\*(\d)\*(?: \(.*?\))?\s*`\d`\n+([^]*?)?(?=\n\*(\d)\*|---|$)/gs;

	for (const match of block.matchAll(regex)) {
		const key: number = Number(match[1]);
		const userStrings: string = match[2]?.trim() || "";

		const users: string[] = userStrings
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

const GetUserInfo = async (userId: string): Promise<UserInfo> => {
	let generatedUserInfo: UserInfo;

	try {
		const response: SlackUserResponse = (await web.users.info({
			user: userId,
		})) as SlackUserResponse;

		const user: SlackUser = response.user;

		if (!user.name || !user.real_name) throw new Error("Name not found");

		generatedUserInfo = {
			name: user.real_name,
			email: `${user.name}@${EMAIL_SUFIX}.com`,
		};
	} catch (error) {
		generatedUserInfo = {
			name: "Unknown",
			email: "",
		};
	}

	return generatedUserInfo;
};

const TransformSlackIdsToObjects = async (
	data: SlackPollResponse
): Promise<SlackUserResponseDictionary> => {
	const detailedResults: SlackUserResponseDictionary = {};

	for (const [keyAsString, userIds] of Object.entries(data)) {
		const key: number = Number(keyAsString);
		const usersInfo: UserInfo[] = [];

		const promises: Promise<UserInfo>[] = userIds.map((userId) =>
			GetUserInfo(userId.slice(2, -1))
		);
		const results: UserInfo[] = await Promise.all(promises);

		usersInfo.push(...results.filter((info) => info));
		detailedResults[key] = usersInfo;
	}
	return detailedResults;
};

const run = async (): Promise<void> => {
	try {
		console.log(`Starting bandwidth message updater ...`);

		const endTime: Date = new Date();
		const startTime: Date = new Date(
			endTime.getTime() - DAYS_BACK * 24 * 60 * 60 * 1000
		);
		const oldestTimestampe: number = Math.floor(startTime.getTime() / 1000);

		console.log(
			`Searching for messages from ${startTime.toISOString()} to ${endTime.toISOString()}`
		);
		console.log(`Channel: #${SLACK_CHANNEL_NAME}`);
		console.log(`Search Pattern: '${SEARCH_PATTERN}'`);

		const channelId: string | null = await GetChannelId(SLACK_CHANNEL_NAME);
		if (!channelId)
			throw new Error(`Could not find channel: ${SLACK_CHANNEL_NAME}`);

		const messages: ProcessedMessage[] = await FetchMessages(
			channelId,
			oldestTimestampe
		);
		console.log(`Found ${messages.length} matching messages`);

		if (messages.length === 0) {
			console.log("No messages found matching criteria");
			return;
		}
		if (!messages[0]?.blocks)
			throw new Error("blocks were not accounted for");

		const data: SlackPollResponse = await ParseSimplePollResponse(
			messages[0]?.blocks
		);

		const detailedResults: SlackUserResponseDictionary =
			await TransformSlackIdsToObjects(data);

		console.log(detailedResults);
	} catch (error) {
		console.log("Script failed", error);
		process.exit(1);
	}
};

run();
