import type SlackMessage from "../Message/SlackMessage.interface.js";

export default interface SlackHistoryResponse {
	messages: SlackMessage[];
	has_more?: boolean;
	pin_count?: Number;
	response_metadata?: {
		next_cursor?: string | undefined;
	};
}
