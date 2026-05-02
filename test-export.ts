import { exportToListings } from "./export";
import type { Listing } from "./types";

const dummyListings: Listing[] = [
  {
    companyName: "Test Company",
    companyUrl: "https://example.com",
    listingUrl: "https://example.com/jobs/test-job-" + Date.now(),
    distance: 0,
    placeId: "test-id-123",
    type: "direct"
  }
];

console.log("Starting dummy export test...");
exportToListings(dummyListings)
  .then(() => console.log("Test execution finished."))
  .catch((err) => console.error("Test failed:", err));
