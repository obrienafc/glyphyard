import { defineCloudflareConfig } from '@opennextjs/cloudflare';

// Glyphyard has no incremental static regeneration to store, so the default
// (no R2 bucket) is all it needs.
export default defineCloudflareConfig();
