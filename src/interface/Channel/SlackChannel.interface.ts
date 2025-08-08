export default interface SlackChannel {
	id: string;
	name: string;
	is_channel: boolean;
	is_im: boolean;
	created: Number;
	creator: string;
	is_archived: boolean;
	is_general: boolean;
	unlinked: Number;
	name_normalized: string;
	is_shared: boolean;
	is_ext_shared: boolean;
	pending_shared: string[];
	is_pending_ext_shared: boolean;
	is_member: boolean;
	is_private: boolean;
	is_mpim: boolean;
	updated: Number;
	topic: {
		value: string;
		creator: string;
		last_set: Number;
	};
	purpose: {
		value: string;
		creator: string;
		last_set: Number;
	};
	previous_names: string[];
	num_members: Number;
}
