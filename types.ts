export type ListingType = "direct" | "initiative";

export type Place = {
    name: string;
    url: string;
    distance: number; 
    place_id?: string;
};

export type Listing = {
    companyName: string;
    companyUrl?: string;
    listingUrl: string;
    distance: number;
    placeId?: string;
    type: ListingType;
}

export const CAREER_KEYWORDS = ["jobs", "karriere", "career", "stellenangebote", "vakanzen", "career", "working at", "jobs at", "careers"];
export const JOB_KEYWORDS = ["software", "entwickler", "developer", "informatik", "computer science", "engineer", "praktikum", "intern", "werkstudent", "praktikant"];

export const EXCLUDED_URL_PATTERNS = [
    "facebook.com",
    "instagram.com",
    "linkedin.com",
    "twitter.com",
    "x.com",
    "youtube.com",
    "wixsite.com",
    "jimdosite.com",
    "jimdo.com",
    "wordpress.com",
    "site123.me",
    "weebly.com",
    "tumblr.com",
    "google.com"
];