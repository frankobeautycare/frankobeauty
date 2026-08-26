import { google } from "googleapis";

const SHEET_ID = process.env.GOOGLE_SHEETS_ID;
const CLIENT_EMAIL = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
const PRIVATE_KEY = process.env.GOOGLE_SERVICE_ACCOUNT_KEY?.replace(/\\n/g, "\n");

export const sheetsConfigured = Boolean(SHEET_ID && CLIENT_EMAIL && PRIVATE_KEY);

// The JWT client (and the access token it fetches on first use) is cached at
// module scope. Server runtimes reuse the module between requests, so
// without this every single Sheets read/write was paying for a fresh OAuth
// token exchange (a few hundred ms) on top of the actual API call.
let cachedAuth: InstanceType<typeof google.auth.JWT> | null = null;
function getAuth() {
  if (!cachedAuth) {
    cachedAuth = new google.auth.JWT({
      email: CLIENT_EMAIL,
      key: PRIVATE_KEY,
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });
  }
  return cachedAuth;
}

let cachedClient: ReturnType<typeof google.sheets> | null = null;
export function getSheetsClient() {
  if (!sheetsConfigured) {
    throw new Error("Google Sheets is not configured. Set GOOGLE_SHEETS_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL and GOOGLE_SERVICE_ACCOUNT_KEY.");
  }
  if (!cachedClient) {
    cachedClient = google.sheets({ version: "v4", auth: getAuth() });
  }
  return cachedClient;
}

// Tab title -> numeric sheetId (gid), cached -- needed for row deletes, which
// address sheets by numeric ID, not title. Rarely changes, so caching avoids
// an extra metadata round-trip on every delete.
const sheetIdCache = new Map<string, number>();
async function getNumericSheetId(tab: string): Promise<number> {
  if (sheetIdCache.has(tab)) return sheetIdCache.get(tab) as number;
  const sheets = getSheetsClient();
  const meta = await sheets.spreadsheets.get({ spreadsheetId: SHEET_ID });
  for (const s of meta.data.sheets ?? []) {
    if (s.properties?.title && s.properties.sheetId !== undefined && s.properties.sheetId !== null) {
      sheetIdCache.set(s.properties.title, s.properties.sheetId);
    }
  }
  const id = sheetIdCache.get(tab);
  if (id === undefined) throw new Error(`Tab not found in spreadsheet: ${tab}`);
  return id;
}

export interface SheetRow {
  /** 1-based row number in the actual sheet, including the header row. */
  row: number;
  record: Record<string, string>;
}

function isMissingTabError(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err);
  return message.includes("Unable to parse range");
}

/** Like readTab, but keeps each record's real row number so a single row can
 * be targeted for update/delete without rewriting the whole tab.
 *
 * Returns an empty list (instead of throwing) if the tab doesn't exist yet --
 * a missing tab is a setup/config problem, not something that should take
 * down the whole page. This matters most for SiteMedia, which every public
 * page reads: forgetting to add that tab used to 500 the entire site instead
 * of just falling back to placeholder graphics. */
export async function readTabRows(tab: string): Promise<SheetRow[]> {
  const sheets = getSheetsClient();
  let res;
  try {
    res = await sheets.spreadsheets.values.get({
      spreadsheetId: SHEET_ID,
      range: `${tab}!A1:Z10000`,
    });
  } catch (err) {
    if (isMissingTabError(err)) {
      console.warn(`[sheets] Tab "${tab}" not found in the spreadsheet -- returning empty. Add this tab to fix (see README "Backend setup").`);
      return [];
    }
    throw err;
  }
  const rows = res.data.values ?? [];
  if (rows.length === 0) return [];
  const [header, ...body] = rows;
  const trimmedHeader = header.map((h) => String(h).trim());
  return body
    .map((row, i) => ({ row: i + 2, row_values: row })) // +2: 1-based, plus header row
    .filter(({ row_values }) => row_values.some((cell) => cell !== undefined && cell !== ""))
    .map(({ row, row_values }) => {
      const record: Record<string, string> = {};
      trimmedHeader.forEach((key, i) => {
        record[key] = String(row_values[i] ?? "").trim();
      });
      return { row, record };
    });
}

export async function readTab(tab: string): Promise<Record<string, string>[]> {
  return (await readTabRows(tab)).map((r) => r.record);
}

export async function appendRow(tab: string, header: string[], record: Record<string, string>): Promise<void> {
  const sheets = getSheetsClient();
  const row = header.map((key) => record[key] ?? "");
  await sheets.spreadsheets.values.append({
    spreadsheetId: SHEET_ID,
    range: `${tab}!A1`,
    valueInputOption: "USER_ENTERED",
    insertDataOption: "INSERT_ROWS",
    requestBody: { values: [row] },
  });
}

function columnLetter(index: number): string {
  // 0-based column index -> spreadsheet column letters (A, B, ... Z, AA, ...)
  let n = index + 1;
  let letters = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    letters = String.fromCharCode(65 + rem) + letters;
    n = Math.floor((n - 1) / 26);
  }
  return letters;
}

/** Overwrites exactly one existing row (fast) -- used when editing a record
 * that's already on the sheet. */
export async function updateRow(tab: string, rowNumber: number, header: string[], record: Record<string, string>): Promise<void> {
  const sheets = getSheetsClient();
  const row = header.map((key) => record[key] ?? "");
  const lastCol = columnLetter(header.length - 1);
  await sheets.spreadsheets.values.update({
    spreadsheetId: SHEET_ID,
    range: `${tab}!A${rowNumber}:${lastCol}${rowNumber}`,
    valueInputOption: "USER_ENTERED",
    requestBody: { values: [row] },
  });
}

/** Deletes exactly one row (fast) -- used instead of rewriting the whole tab. */
export async function deleteRowAt(tab: string, rowNumber: number): Promise<void> {
  const sheets = getSheetsClient();
  const sheetId = await getNumericSheetId(tab);
  await sheets.spreadsheets.batchUpdate({
    spreadsheetId: SHEET_ID,
    requestBody: {
      requests: [
        {
          deleteDimension: {
            range: { sheetId, dimension: "ROWS", startIndex: rowNumber - 1, endIndex: rowNumber },
          },
        },
      ],
    },
  });
}

export async function overwriteTab(tab: string, header: string[], records: Record<string, string>[]): Promise<void> {
  const sheets = getSheetsClient();
  const rows = [header, ...records.map((record) => header.map((key) => record[key] ?? ""))];
  await sheets.spreadsheets.values.clear({ spreadsheetId: SHEET_ID, range: `${tab}!A1:Z10000` });
  await sheets.spreadsheets.values.update({
    spreadsheetId: SHEET_ID,
    range: `${tab}!A1`,
    valueInputOption: "USER_ENTERED",
    requestBody: { values: rows },
  });
}
