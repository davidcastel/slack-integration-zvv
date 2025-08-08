export default interface SlackMessage {
	type: string;
	user: string;
	text: string;
	ts: string;
	blocks?: {
		type: string;
		block_id: string;
		text?: any;
	}[];
}
