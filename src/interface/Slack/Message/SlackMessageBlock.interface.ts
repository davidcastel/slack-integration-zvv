export default interface SlackMessageBlock {
	type: string;
	block_id: string;
	text?: {
		type: string;
		text: string;
		verbatim: boolean;
	};
	elements?: any[];
}
