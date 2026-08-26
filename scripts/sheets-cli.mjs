// One-off CLI for reading/writing the Products tab via the Sheets API
// directly, bypassing browser automation entirely. Uses the same service
// account credentials the live site reads with (see src/lib/sheets/client.ts)
// but with write scope since GOOGLE_SERVICE_ACCOUNT_KEY already carries the
// spreadsheets (not spreadsheets.readonly) scope.
//
// Usage:
//   node scripts/sheets-cli.mjs read <TabName>            -> prints tab as JSON rows
//   node scripts/sheets-cli.mjs update <TabName> <A1Range> <valuesJsonFile>
//       values file: JSON 2D array, e.g. [["url1"],["url2"]]

import { google } from "googleapis";
import { readFileSync } from "fs";

// Minimal .env.local loader (avoids adding a dotenv dependency for this
// one-off script). Only handles simple KEY=VALUE lines, which is all
// .env.local uses.
for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/);
  if (m && !process.env[m[1]]) {
    let v = m[2];
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    process.env[m[1]] = v;
  }
}

const SHEET_ID = process.env.GOOGLE_SHEETS_ID;
const CLIENT_EMAIL = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
const PRIVATE_KEY = process.env.GOOGLE_SERVICE_ACCOUNT_KEY?.replace(/\\n/g, "\n");

if (!SHEET_ID || !CLIENT_EMAIL || !PRIVATE_KEY) {
  console.error("Missing sheets credentials in .env.local");
  process.exit(1);
}

const auth = new google.auth.JWT({
  email: CLIENT_EMAIL,
  key: PRIVATE_KEY,
  scopes: ["https://www.googleapis.com/auth/spreadsheets"],
});
const sheets = google.sheets({ version: "v4", auth });

const [, , cmd, ...args] = process.argv;

async function main() {
  if (cmd === "read") {
    const tab = args[0];
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: `${tab}!A1:Z10000`,
    });
    console.log(JSON.stringify(res.data.values ?? []));
  } else if (cmd === "update") {
    const [tab, range, valuesFile] = args;
    const values = JSON.parse(readFileSync(valuesFile, "utf8"));
    const res = await sheets.spreadsheets.values.update({
      spreadsheetId: SHEET_ID,
      range: `${tab}!${range}`,
      valueInputOption: "USER_ENTERED",
      requestBody: { values },
    });
    console.log(JSON.stringify({ updatedCells: res.data.updatedCells, updatedRange: res.data.updatedRange }));
  } else if (cmd === "batchUpdate") {
    const [dataFile] = args;
    const data = JSON.parse(readFileSync(dataFile, "utf8")); // [{range, values}]
    const res = await sheets.spreadsheets.values.batchUpdate({
      spreadsheetId: SHEET_ID,
      requestBody: { valueInputOption: "USER_ENTERED", data },
    });
    console.log(JSON.stringify({ totalUpdatedCells: res.data.totalUpdatedCells }));
  } else {
    console.error("Unknown command:", cmd);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
