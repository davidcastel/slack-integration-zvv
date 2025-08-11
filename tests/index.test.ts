import SlackBot from "../src/class/SlackBot";
import { WebClient } from "@slack/web-api";

jest.mock("@slack/web-api");

const mockedWebClient = WebClient as jest.MockedClass<typeof WebClient>;

describe("SlackBot", () => {
	let bot: SlackBot;
	let mockSlackClient: jest.Mocked<WebClient>;

	beforeEach(() => {
		jest.clearAllMocks();

		mockSlackClient = {
			conversations: {
				list: jest.fn(),
				history: jest.fn(),
			},
			chat: {
				getPermalink: jest.fn(),
			},
			users: {
				info: jest.fn(),
			},
		} as any;

		mockedWebClient.mockImplementation(() => mockSlackClient);

		bot = new SlackBot();
	});

	describe("Constructor", () => {
		it("should create instance with valid environment variables", () => {
			expect(bot).toBeInstanceOf(SlackBot);
			expect(mockedWebClient).toHaveBeenCalledWith(
				process.env.SLACK_BOT_TOKEN,
				expect.any(Object)
			);
		});

		it("should throw error when missing required environment variables", () => {
			const originalToken = process.env.SLACK_BOT_TOKEN;
			delete process.env.SLACK_BOT_TOKEN;

			expect(() => new SlackBot()).toThrow(
				"Missing required environment variable: SLACK_BOT_TOKEN"
			);

			process.env.SLACK_BOT_TOKEN = originalToken;
		});
	});
});
