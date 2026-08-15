import { sheetsConfigured } from "./sheets/client";
import { jsonRepo } from "./repo-json";
import { sheetsRepo } from "./repo-sheets";

// Single entry point used by the whole app. Swaps transparently between the
// local JSON demo store and live Google Sheets based on environment
// configuration -- see README "Backend setup".
export const repo = sheetsConfigured ? sheetsRepo : jsonRepo;
export const usingLiveSheets = sheetsConfigured;
