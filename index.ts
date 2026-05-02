import { textSearchGrid } from "./places";
import { findListings } from "./crawler";
import { exportToListings } from "./export";

const LAT = parseFloat(process.env.LAT || "0");
const LNG = parseFloat(process.env.LNG || "0");


async function run()  {
    const keywords = [
        "Softwareunternehmen", 
        "IT-Unternehmen", 
        "Tech Unternehmen", 
        "Softwareentwicklung", 
        "IT-Beratung",
        "Tech Unternehmen",
        "Softwarefirma",
        "IT-Firma",
    ];
    // Keep maxRequests low for testing as per instructions (around 10)
    const places = await textSearchGrid(LAT, LNG, keywords, 5, 15, 40);
    
    console.log(`\nFound ${places.length} unique companies. Starting webcrawler...`);
    
    const listings = await findListings(places);
    
    console.log(`\nFound ${listings.length} relevant job pages:`);
    listings.forEach(l => {
        console.log(`- [${l.type.toUpperCase()}] ${l.companyName}: ${l.listingUrl}`);
    });

    if (listings.length > 0) {
        console.log("\nExporting to Google Sheets...");
        await exportToListings(listings);
    }

    console.log("\nProcess complete!");
}

run();
