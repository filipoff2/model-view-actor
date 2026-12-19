---
name: static-pwa
description: Build, explain or troubleshoot offline-first PWAs for static HTML sites, including subfolder deployments, service worker updates and offline navigation tests.
---

# Offline-first static pages

Inspect the target site's entry points, deployment base path, existing workers and build process. Preserve the requested offline boundary. If the worker is generated, edit its source or generator and rebuild.

For a new demo, use [the sample](../../../index.html) and its [English guide](../../../OFFLINE-FIRST.md). For an existing site adapt only the needed parts of ../../../app. The checklist and report queue are optional examples. Keep existing content, styling and language unless requested otherwise.

- Locate sw.js at the intended scope root. Resolve registration relative to offline.js and cache URLs relative to registration.scope. Check manifest start_url, scope, icons and links from nested entry pages.
- Inventory required HTML, CSS, JS, fonts, media and data, including shared files outside the folder. For small sites use an explicit precache list. Preserve existing packaging and integrity checks for larger sites.
- Use a unique release cache per scope. Complete installation before switching versions. Remove only obsolete caches owned by that app. Keep an existing release usable after failed downloads.
- Use cache-first for public static files. Map directory URLs to the appropriate cached index pages. Ignore queries only for invariant content. Keep APIs, writes and private responses out of the precache. Limit fallback HTML to failed in-scope navigations and check recovery links from nested URLs.
- Distinguish network status from offline readiness. Preserve local data across releases. Explain storage limits and whether any synchronization actually exists.

## Verify

Serve over localhost or HTTPS. In a fresh browser profile, visit one entry page and wait for worker control. Stop the test server or block worker network access. Open an unvisited precached page, reload, check local edits and try an unknown route. Check the actual deployment subpath. For update changes, test successful and broken releases in an isolated copy. Report observed results, untested behavior and how to run the example.
