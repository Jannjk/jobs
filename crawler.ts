
import { loadEnvFile } from "process";
import * as cheerio from "cheerio";
import type { Listing, Place, ListingType } from "./types";
import { EXCLUDED_URL_PATTERNS, CAREER_KEYWORDS, JOB_KEYWORDS } from "./types";


export async function findListings(places: Place[]) : Promise<Listing[]> {
    const listings: Listing[] = [];

    for (const place of places) {
        if (!place.url || place.url === "No website found") continue;

        console.log(`Crawling ${place.name}: ${place.url} ...`);
        try {
            const response = await fetch(place.url, { signal: AbortSignal.timeout(5000) });
            const html = await response.text();
            const $ = cheerio.load(html);
            
            const potentialCareerLinks: string[] = [];
            
            $("a").each((_, el) => {
                const href = $(el).attr("href");
                const text = $(el).text().toLowerCase();
                
                if (href) {
                    const isCareerLink = CAREER_KEYWORDS.some(k => 
                        href.toLowerCase().includes(k) || text.includes(k)
                    );
                    
                    if (isCareerLink) {
                        try {
                            const absoluteUrl = new URL(href, place.url).href;
                            if (!potentialCareerLinks.includes(absoluteUrl)) {
                                potentialCareerLinks.push(absoluteUrl);
                            }
                        } catch (e) {
                            // Invalid URL
                        }
                    }
                }
            });

            let foundDirect = false;
            let foundInitiative = false;
            let careerUrl = "";

            // If no specific links found, we still check the homepage just in case it's a small site
            const searchLinks = potentialCareerLinks.length > 0 ? potentialCareerLinks.slice(0, 3) : [place.url];

            for (const link of searchLinks) {
                try {
                    console.log(`  Checking potential career page: ${link}`);
                    const res = await fetch(link, { signal: AbortSignal.timeout(5000) });
                    const pageHtml = await res.text();
                    const pageText = pageHtml.toLowerCase();
                    
                    const hasJobMatch = JOB_KEYWORDS.some(k => pageText.includes(k));
                    
                    if (hasJobMatch) {
                        foundDirect = true;
                        careerUrl = link;
                        break; 
                    } else if (potentialCareerLinks.includes(link)) {
                        // It was a career link but no specific job keywords
                        foundInitiative = true;
                        careerUrl = link;
                    }
                } catch (e) {
                    // console.error(`  Failed to fetch ${link}:`, (e as Error).message);
                }
            }

            if (foundDirect) {
                listings.push({ 
                    companyName: place.name, 
                    companyUrl: place.url,
                    listingUrl: careerUrl, 
                    distance: place.distance, 
                    placeId: place.place_id, 
                    type: "direct" 
                });
            } else if (foundInitiative) {
                listings.push({ 
                    companyName: place.name, 
                    companyUrl: place.url,
                    listingUrl: careerUrl, 
                    distance: place.distance, 
                    placeId: place.place_id, 
                    type: "initiative" 
                });
            }

        } catch (error) {
            console.error(`Failed to crawl ${place.url}:`, (error as Error).message);
        }
    }

    return listings;
}