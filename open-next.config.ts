import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Default config: no incremental cache (all dynamic pages are rendered per request).
// Add an R2 cache here later if you introduce ISR.
export default defineCloudflareConfig();
