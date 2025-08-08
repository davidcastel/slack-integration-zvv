export default interface ProcessedMessage {
	timestamp: string;
	user: string;
	text: string;
	channel: string;
	permalink: string;
	blocks?: string;
}
