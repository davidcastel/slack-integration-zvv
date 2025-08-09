import "dotenv/config";
import { WebClient } from "@slack/web-api";
import process from "node:process";

const TOKEN: string = process.env["SLACK_BOT_TOKEN"] ?? "";

const web: WebClient = new WebClient(TOKEN);

export default web;
