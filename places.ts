import { loadEnvFile } from "process";
import type { Listing, Place, ListingType } from "./types";
import { EXCLUDED_URL_PATTERNS, CAREER_KEYWORDS, JOB_KEYWORDS } from "./types";

// Ensure env variables are available
const API_KEY = process.env.GOOGLE_PLACES_API_KEY;




// Helper to calculate lat/lng offsets
function addKmToCoordinate(lat: number, lng: number, kmX: number, kmY: number) {
    const latOffset = kmY / 111.0;
    const lngOffset = kmX / (111.0 * Math.cos((lat * Math.PI) / 180));
    return {
        lat: lat + latOffset,
        lng: lng + lngOffset
    };
}

export async function textSearchGrid(
    centerLat: number, 
    centerLng: number, 
    keywords: string[], 
    gridRadiusKm: number = 5, 
    maxRadiusKm: number = 15,
    maxRequests: number = 20
): Promise<Place[]> {
    const foundPlaces: Map<string, Place> = new Map();
    let requestsMade = 0;

    const points: { dx: number, dy: number, dist: number }[] = [];
    for (let d = 0; d <= maxRadiusKm; d += gridRadiusKm) {
        if (d === 0) {
            points.push({ dx: 0, dy: 0, dist: 0 });
        } else {
            points.push({ dx: d, dy: 0, dist: d });
            points.push({ dx: -d, dy: 0, dist: d });
            points.push({ dx: 0, dy: d, dist: d });
            points.push({ dx: 0, dy: -d, dist: d });
        }
    }

    console.log(`Starting grid search with New Places API (v1)...`);

    for (const keyword of keywords) {
        for (const point of points) {
            if (requestsMade >= maxRequests) break;

            const { lat, lng } = addKmToCoordinate(centerLat, centerLng, point.dx, point.dy);
            
            console.log(`[Request ${requestsMade + 1}] Searching "${keyword}" at ${point.dist}km...`);
            
            // New Places API (v1) Search Text
            const url = `https://places.googleapis.com/v1/places:searchText`;
            
            try {
                const response = await fetch(url, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Goog-Api-Key': API_KEY!,
                        // Field mask is mandatory in v1. We request name, id, and websiteUri.
                        'X-Goog-FieldMask': 'places.displayName,places.id,places.websiteUri'
                    },
                    body: JSON.stringify({
                        textQuery: keyword,
                        locationBias: {
                            circle: {
                                center: { latitude: lat, longitude: lng },
                                radius: gridRadiusKm * 1000
                            }
                        }
                    })
                });

                const data: any = await response.json();
                requestsMade++;

                if (data.places) {
                    for (const result of data.places) {
                        const url = result.websiteUri || "No website found";
                        const isUnserious = EXCLUDED_URL_PATTERNS.some(pattern => url.toLowerCase().includes(pattern));

                        if (!isUnserious && !foundPlaces.has(result.id)) {
                            foundPlaces.set(result.id, {
                                name: result.displayName.text,
                                url: url,
                                distance: point.dist,
                                place_id: result.id
                            });
                        }
                    }
                }
            } catch (error) {
                console.error(`Fetch failed:`, error);
            }
        }
        if (requestsMade >= maxRequests) break;
    }

    return Array.from(foundPlaces.values());
}




