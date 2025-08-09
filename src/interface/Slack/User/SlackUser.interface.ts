import type SlackUserProfile from "./SlackUserProfile.interface.js";

export default interface SlackUser {
	real_name?: string;
	name?: string;
	profile?: SlackUserProfile;
}
