# Sheets Bridge — Setup

Two things live in this folder:

1. **`gemini-sheets-prompt.txt`** — paste into Gemini in Google Sheets to build the 7-tab spreadsheet structure the website reads from.
2. **`Code.gs` + `Index.html`** — an Apps Script Web App that uploads images into categorized Google Drive folders and writes the resulting URL into the right row of the sheet. This replaces the old admin panel's image upload.

## 1. Build the sheet

Open your spreadsheet, go to **Tools > Gemini**, paste the contents of `gemini-sheets-prompt.txt`, and run it. Check the result against the file for exact tab names and headers — the website matches these by exact string, so typos or renamed columns will break reads.

## 2. Deploy the upload tool

1. In that same spreadsheet: **Extensions > Apps Script**.
2. Delete the placeholder code in `Code.gs`, paste in this folder's `Code.gs`.
3. **File > New > HTML**, name it exactly `Index` (no `.html` extension — Apps Script adds it), paste in this folder's `Index.html`.
4. **Deploy > New deployment**, type **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone with the link** (or restrict to your Google account only if you want it locked down — anyone you don't explicitly grant access to won't be able to open it)
5. Click **Deploy**, authorize the permissions it asks for (Drive + Sheets access), copy the Web App URL.

That URL is the whole tool. Bookmark it — opening it shows the upload form: pick what you're adding an image to, type its SKU/ID (or pick a Site Media slot), choose a file, upload. It looks up the matching row first and shows "Matched: <name>" before you upload, so a typo doesn't silently fail or hit the wrong item.

Uploads land in Drive under a new **Franko Beauty Images** folder, split into subfolders automatically: `Products/<category>/`, `Certificates/`, `Events/<event name>/`, `SiteMedia/`.

## One thing worth knowing: Drive as an image host

Google Drive doesn't have an official, supported way to serve a file as a plain public image URL — there's no CDN endpoint Google guarantees to keep working. This tool uses `https://lh3.googleusercontent.com/d/<file-id>`, which is the pattern people most commonly report as reliable for hotlinking, but it's unofficial. Google could change how it behaves without notice.

In practice this is usually fine for a low-traffic B2B catalogue site. If an image ever stops loading on the live site, re-upload it through this tool to get a fresh link. If that becomes a recurring annoyance, the fix is to point at a real image host (Cloudinary, Cloudflare Images, etc.) instead — every image column in the sheet just stores a URL, so nothing else about the site needs to change, you'd just paste a different kind of link.

## Notes

- The script is bound to the sheet (`SpreadsheetApp.getActiveSpreadsheet()`), so it always talks to whichever spreadsheet it's attached to — no ID to configure.
- Product uploads read the matched product's own `Category` cell to pick the Drive subfolder — no separate category selection needed.
- First upload for a Product/Event sets the main image; later ones append to the gallery (comma-separated), unless you choose "Replace main image."
- Site Media uploads write straight to the `SiteMedia` tab by slot ID, adding a new row if that slot doesn't have one yet.
