/**
 * Franko Beauty — Image Upload Bridge
 * ------------------------------------------------------------------
 * A Google Apps Script Web App that:
 *   1. Serves a simple upload form (doGet).
 *   2. Saves uploaded images into Google Drive, organized into
 *      category-based folders (uploadImage).
 *   3. Writes the resulting image URL straight into the matching row
 *      of the target Google Sheet tab (Products / Certificates /
 *      Events / SiteMedia) so the live website picks it up on its
 *      next cache refresh — no manual copy-paste needed.
 *
 * SETUP (one time):
 *   1. Open your Google Sheet (the same one the website reads from).
 *   2. Extensions > Apps Script.
 *   3. Delete the default Code.gs contents, paste this file's contents in.
 *   4. Add a new file: File > New > HTML, name it "Index" (exactly),
 *      paste Index.html's contents in.
 *   5. Click Deploy > New deployment > select type "Web app".
 *      - Execute as: Me
 *      - Who has access: Anyone with the link (or "Anyone" if you want
 *        it usable without being signed into any Google account —
 *        note this makes the upload URL effectively public; anyone
 *        with the link can add images. Anyone-with-a-Google-account
 *        is a reasonable middle ground if that matters to you.)
 *   6. Deploy, copy the Web App URL, bookmark it. That URL is the
 *      whole tool — visiting it shows the upload form.
 *
 * Because this script is bound to the Sheet (created via Extensions >
 * Apps Script from inside it), SpreadsheetApp.getActiveSpreadsheet()
 * always refers to the right file — no ID to configure.
 */

// Name of the root Drive folder everything gets organized under. Change
// if you'd rather it live somewhere specific — the script creates it
// automatically on first use if it doesn't exist yet.
const ROOT_FOLDER_NAME = "Franko Beauty Images";

// The 17 fixed SiteMedia slot IDs the website looks for (hero images,
// manufacturing page photos). Keep this in sync with
// src/lib/site-media-slots.ts in the website's codebase if that ever
// changes.
const SITE_MEDIA_SLOTS = [
  { id: "hero-1", label: "Hero — large image" },
  { id: "hero-2", label: "Hero — top right" },
  { id: "hero-3", label: "Hero — middle right" },
  { id: "hero-4", label: "Hero — bottom left" },
  { id: "hero-5", label: "Hero — bottom right" },
  { id: "home-manufacturing-1", label: "Homepage manufacturing teaser — image 1" },
  { id: "home-manufacturing-2", label: "Homepage manufacturing teaser — image 2" },
  { id: "manufacturing-facility-1", label: "Manufacturing page — Our Facility — image 1" },
  { id: "manufacturing-facility-2", label: "Manufacturing page — Our Facility — image 2" },
  { id: "manufacturing-process-1", label: "Manufacturing page — Production Process — image 1" },
  { id: "manufacturing-process-2", label: "Manufacturing page — Production Process — image 2" },
  { id: "manufacturing-quality-1", label: "Manufacturing page — Quality Control — image 1" },
  { id: "manufacturing-quality-2", label: "Manufacturing page — Quality Control — image 2" },
  { id: "manufacturing-packaging-1", label: "Manufacturing page — Packaging — image 1" },
  { id: "manufacturing-packaging-2", label: "Manufacturing page — Packaging — image 2" },
  { id: "manufacturing-export-1", label: "Manufacturing page — Export Process — image 1" },
  { id: "manufacturing-export-2", label: "Manufacturing page — Export Process — image 2" },
];

/** Serves the upload form. */
function doGet() {
  return HtmlService.createHtmlOutputFromFile("Index")
    .setTitle("Franko Beauty — Image Upload")
    .addMetaTag("viewport", "width=device-width, initial-scale=1");
}

/** Returns the list of SiteMedia slots for the form's dropdown. */
function getSiteMediaSlots() {
  return SITE_MEDIA_SLOTS;
}

/**
 * Looks up a Product / Certificate / Event by its identifier and returns
 * enough info for the form to show "Matched: <name>" before upload, so a
 * typo doesn't silently write to the wrong row (or fail without saying why).
 *
 * @param {string} targetType "product" | "certificate" | "event"
 * @param {string} identifier SKU (products) or ID (certificates/events)
 */
function lookupTarget(targetType, identifier) {
  identifier = String(identifier || "").trim();
  if (!identifier) return { found: false };

  const ss = SpreadsheetApp.getActiveSpreadsheet();

  if (targetType === "product") {
    const sheet = ss.getSheetByName("Products");
    const row = findRow_(sheet, ["Code", "Slug", "ID"], identifier);
    if (!row) return { found: false };
    return {
      found: true,
      name: row.record.Name,
      category: row.record.Category,
      hasMainImage: !!row.record.MainImage,
    };
  }

  if (targetType === "certificate") {
    const sheet = ss.getSheetByName("Certificates");
    const row = findRow_(sheet, ["ID"], identifier);
    if (!row) return { found: false };
    return { found: true, name: row.record.Name };
  }

  if (targetType === "event") {
    const sheet = ss.getSheetByName("Events");
    const row = findRow_(sheet, ["ID"], identifier);
    if (!row) return { found: false };
    return { found: true, name: row.record.Title };
  }

  return { found: false };
}

/**
 * Main entry point called from the upload form (via google.script.run).
 * Saves the file to the right Drive folder, then writes its URL into the
 * matching Sheet row.
 *
 * @param {Object} params
 * @param {string} params.targetType "product" | "certificate" | "event" | "sitemedia"
 * @param {string} params.identifier SKU / ID / slot ID depending on targetType
 * @param {boolean} params.setAsMain For products/events: true = replace the
 *        main/first image; false = append to the gallery.
 * @param {string} params.base64Data Data URL or raw base64 image data
 * @param {string} params.fileName
 * @param {string} params.mimeType
 * @returns {{ok: boolean, url?: string, error?: string}}
 */
function uploadImage(params) {
  try {
    const targetType = params.targetType;
    const identifier = String(params.identifier || "").trim();
    if (!identifier) return { ok: false, error: "Missing identifier." };

    const blob = base64ToBlob_(params.base64Data, params.mimeType, params.fileName);
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    if (targetType === "product") {
      const sheet = ss.getSheetByName("Products");
      const row = findRow_(sheet, ["Code", "Slug", "ID"], identifier);
      if (!row) return { ok: false, error: 'No product found with SKU/slug "' + identifier + '".' };

      const folder = getOrCreateFolderPath_([ROOT_FOLDER_NAME, "Products", row.record.Category || "Uncategorized"]);
      const url = saveAndPublish_(folder, blob);

      const mainCol = row.headerIndex.MainImage;
      const galleryCol = row.headerIndex.GalleryImages;
      const currentMain = row.record.MainImage;

      if (params.setAsMain || !currentMain) {
        sheet.getRange(row.rowNumber, mainCol + 1).setValue(url);
      } else {
        appendToCommaList_(sheet, row.rowNumber, galleryCol, url);
      }
      return { ok: true, url: url, matched: row.record.Name };
    }

    if (targetType === "certificate") {
      const sheet = ss.getSheetByName("Certificates");
      const row = findRow_(sheet, ["ID"], identifier);
      if (!row) return { ok: false, error: 'No certificate found with ID "' + identifier + '".' };

      const folder = getOrCreateFolderPath_([ROOT_FOLDER_NAME, "Certificates"]);
      const url = saveAndPublish_(folder, blob);
      sheet.getRange(row.rowNumber, row.headerIndex.Thumbnail + 1).setValue(url);
      return { ok: true, url: url, matched: row.record.Name };
    }

    if (targetType === "event") {
      const sheet = ss.getSheetByName("Events");
      const row = findRow_(sheet, ["ID"], identifier);
      if (!row) return { ok: false, error: 'No event found with ID "' + identifier + '".' };

      const folder = getOrCreateFolderPath_([ROOT_FOLDER_NAME, "Events", row.record.Title || identifier]);
      const url = saveAndPublish_(folder, blob);
      const imagesCol = row.headerIndex.Images;
      const current = row.record.Images;

      if (params.setAsMain || !current) {
        sheet.getRange(row.rowNumber, imagesCol + 1).setValue(url);
      } else {
        appendToCommaList_(sheet, row.rowNumber, imagesCol, url);
      }
      return { ok: true, url: url, matched: row.record.Title };
    }

    if (targetType === "sitemedia") {
      const sheet = ss.getSheetByName("SiteMedia");
      const folder = getOrCreateFolderPath_([ROOT_FOLDER_NAME, "SiteMedia"]);
      const url = saveAndPublish_(folder, blob);

      const row = findRow_(sheet, ["ID"], identifier);
      if (row) {
        sheet.getRange(row.rowNumber, row.headerIndex.URL + 1).setValue(url);
      } else {
        // Slot doesn't have a row yet -- add one, matching how the site's
        // own repo-sheets.ts behaves when a SiteMedia slot is first set.
        sheet.appendRow([identifier, url]);
      }
      return { ok: true, url: url, matched: identifier };
    }

    return { ok: false, error: "Unknown target type." };
  } catch (err) {
    return { ok: false, error: String(err && err.message ? err.message : err) };
  }
}

// ---------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------

/** Decodes a base64 (or data: URL) string into a Drive-ready Blob. */
function base64ToBlob_(base64Data, mimeType, fileName) {
  const commaIndex = base64Data.indexOf(",");
  const raw = commaIndex !== -1 && base64Data.slice(0, commaIndex).indexOf("base64") !== -1
    ? base64Data.slice(commaIndex + 1)
    : base64Data;
  const bytes = Utilities.base64Decode(raw);
  return Utilities.newBlob(bytes, mimeType || "image/jpeg", fileName || "upload.jpg");
}

/** Gets (or creates) a nested folder path under My Drive, e.g. ["A","B","C"]. */
function getOrCreateFolderPath_(pathParts) {
  let folder = DriveApp.getRootFolder();
  pathParts.forEach(function (name) {
    name = sanitizeFolderName_(name);
    const existing = folder.getFoldersByName(name);
    folder = existing.hasNext() ? existing.next() : folder.createFolder(name);
  });
  return folder;
}

function sanitizeFolderName_(name) {
  return String(name || "Uncategorized").replace(/[\/\\:*?"<>|]/g, "-").trim() || "Uncategorized";
}

/**
 * Saves a blob into a folder, makes it link-viewable, and returns a
 * hotlinkable URL.
 *
 * Heads up: Google Drive has no officially supported "serve this as a
 * plain public image URL" API. The lh3.googleusercontent.com pattern used
 * below is the one most commonly reported as reliable for hotlinking
 * (Drive/Photos' own thumbnail CDN), but it's unofficial and Google could
 * change its behavior without notice. If images ever start failing to
 * load on the live site, re-run the affected row through this tool to
 * regenerate the link, or move to a dedicated image host / CDN
 * (Cloudinary, Cloudflare Images, etc.) and paste those URLs into the
 * sheet instead -- every column that stores an image URL accepts any
 * hosted URL, not just Drive's.
 */
function saveAndPublish_(folder, blob) {
  const file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return "https://lh3.googleusercontent.com/d/" + file.getId();
}

/**
 * Finds a row in `sheet` where any of `idColumns` (tried in order) matches
 * `value` (case-insensitive). Returns { rowNumber, record, headerIndex }
 * or null. headerIndex maps header name -> 0-based column index (so
 * sheet.getRange(rowNumber, headerIndex.X + 1) targets that column).
 */
function findRow_(sheet, idColumns, value) {
  if (!sheet) return null;
  const data = sheet.getDataRange().getValues();
  if (data.length < 2) return null;

  const headers = data[0];
  const headerIndex = {};
  headers.forEach(function (h, i) {
    headerIndex[h] = i;
  });

  const candidateCols = idColumns
    .filter(function (c) { return headerIndex[c] !== undefined; })
    .map(function (c) { return headerIndex[c]; });

  const target = String(value).trim().toLowerCase();

  for (let r = 1; r < data.length; r++) {
    const matched = candidateCols.some(function (colIndex) {
      return String(data[r][colIndex] || "").trim().toLowerCase() === target;
    });
    if (matched) {
      const record = {};
      headers.forEach(function (h, i) {
        record[h] = data[r][i];
      });
      return { rowNumber: r + 1, record: record, headerIndex: headerIndex };
    }
  }
  return null;
}

/** Appends a URL to a comma-separated list cell (e.g. GalleryImages, Images). */
function appendToCommaList_(sheet, rowNumber, colIndex, url) {
  const cell = sheet.getRange(rowNumber, colIndex + 1);
  const current = String(cell.getValue() || "").trim();
  cell.setValue(current ? current + ", " + url : url);
}
