export default interface SlackUserResponse {
	user: {
		real_name?: string;
		name?: string;
		profile?: {
			email?: string;
			display_name?: string;
		};
	};
}
