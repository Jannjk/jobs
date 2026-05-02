# JF - Job Finder for Software Engineers

A specialized job search automation tool designed to help me find internship and software engineering roles. It combines the Google Places API with a custom web crawler to identify local tech companies and extract direct job listings, exporting them to Google Sheets for easy tracking.

## Strategy & Algorithm

The tool follows a multi-step process to find hidden opportunities:

1.  **Company Discovery**: Uses the **Google Places API (v1)** to find software and IT companies within a specific radius of a hardcoded location.
2.  **Website Analysis**: Extracts official website URLs from the found places.
3.  **Career Page Crawling**: 
    - Analyzes the homepage for links like `/karriere`, `/jobs`, or `/career`.
    - Navigates to these sub-pages to look for active listings.
4.  **Keyword Matching**: Searches for specific German internship keywords like:
    - `Praktikum`
    - `Praxissemester`
    - `Softwareentwicklung`
    - `Initiativbewerbung` (to catch proactive application opportunities).
5.  **Data Export**: Filters out duplicates and saves new listings to a **Google Sheet**, including distance, company name, and application state ("nicht beworben").

