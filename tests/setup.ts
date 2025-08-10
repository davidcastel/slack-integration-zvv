import dotenv from "dotenv";

dotenv.config({ path: ".env.test" });

const originalConsoleError = console.error;
const originalConsoleWarn = console.warn;

beforeAll(() => {
	if (!process.env.VERBOSE_TESTS) {
		jest.spyOn(console, "error").mockImplementation(() => {});
		jest.spyOn(console, "warn").mockImplementation(() => {});
	}
});

afterAll(() => {
	if (!process.env.VERBOSE_TESTS) jest.restoreAllMocks();
});

jest.setTimeout(30000);

process.env.SLACK_BOT_TOKEN = process.env.SLACK_BOT_TOKEN || "";
process.env.SLACK_CHANNEL_NAME = process.env.SLACK_CHANNEL_NAME || "";

export {};
