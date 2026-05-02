import { google } from "googleapis";
import type { Listing } from "./types";

/**

 * 8. Add GOOGLE_SERVICE_ACCOUNT_KEY_PATH=./service-account.json to your .env file.
 * 9. Create a new Google Sheet and copy its ID from the URL.
 * 10. Add GOOGLE_SHEETS_SPREADSHEET_ID=your_spreadsheet_id to your .env file.
 * 11. Share your Google Sheet with the service account email (found in the JSON key).
 */

export async function exportToListings(listings: Listing[]) {
  const SPREADSHEET_ID = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
  const KEY_FILE = process.env.GOOGLE_SERVICE_ACCOUNT_KEY_PATH;

  if (!SPREADSHEET_ID || !KEY_FILE) {
    console.error("Missing Google Sheets configuration in .env (GOOGLE_SHEETS_SPREADSHEET_ID or GOOGLE_SERVICE_ACCOUNT_KEY_PATH)");
    return;
  }

  try {
    const auth = new google.auth.GoogleAuth({
      keyFile: KEY_FILE,
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });

    const sheets = google.sheets({ version: "v4", auth });

    // 1. Get existing data to check for duplicates
    let existingUrls: Set<string> = new Set();
    try {
      const response = await sheets.spreadsheets.values.get({
        spreadsheetId: SPREADSHEET_ID,
        range: "A:G", // Use A:G directly to find the first sheet's data
      });

      const rows = response.data.values;
      if (rows && rows.length > 0) {
        // Assume column C (index 2) is listingUrl
        existingUrls = new Set(rows.map(row => row[2]));
      } else {
        await initializeSheet(sheets, SPREADSHEET_ID);
      }
    } catch (e: any) {
      if (e.message.includes("range")) {
         await initializeSheet(sheets, SPREADSHEET_ID);
      } else {
        throw e;
      }
    }

    // 3. Filter out duplicates
    const newListings = listings.filter(l => !existingUrls.has(l.listingUrl));

    if (newListings.length === 0) {
      console.log("No new listings to export.");
      return;
    }

    // 4. Prepare data for export
    // Attributes: companyName, companyUrl, listingUrl, distance, placeId, type, state
    const values = newListings.map(l => [
      l.companyName,
      l.companyUrl || "",
      l.listingUrl,
      l.distance,
      l.placeId || "",
      l.type,
      "nicht beworben" // Initial state
    ]);

    // 5. Append new data
    await sheets.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID,
      range: "A2",
      valueInputOption: "RAW",
      requestBody: { values },
    });

    console.log(`Successfully exported ${newListings.length} new listings to Google Sheets.`);

  } catch (error) {
    console.error("Error during Google Sheets export:", (error as Error).message);
  }
}

async function initializeSheet(sheets: any, spreadsheetId: string) {
  const headers = ["Company Name", "Company URL", "Listing URL", "Distance", "Place ID", "Type", "State"];
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: "A1",
    valueInputOption: "RAW",
    requestBody: { values: [headers] },
  });
}
