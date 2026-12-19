# Add offline support to a static website

Use the [demo](README.md) to test the workflow first. The reusable parts are the manifest, registration script, service worker, icons and fallback page. The checklist and report queue are optional.

## 1. Decide which URLs should work offline

For an offline section, place [sw.js](app/sw.js) in that section's directory. Here it controls pages under `app/`. A controlled page can still load a cached stylesheet from `../css/site.css`. Caching that stylesheet does not give the worker control over the parent site.

For a whole-site PWA, move the worker and registration script to the site root, check for existing worker registrations, and adjust paths in HTML and the file list. Keep relative URLs when deploying under a project subdirectory.

## 2. Connect every entry page

Add these elements to the head of pages beside the worker. For a page one folder deeper, prefix both paths with `../`.

```html
<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#1a4d8f">
<script defer src="offline.js"></script>
```

Add an optional status message in the body.

```html
<span id="offline-ready" role="status"></span>
```

[offline.js](app/offline.js) locates the worker relative to its own script URL. Keep them together. Edit the [manifest](app/manifest.webmanifest) to set the name, icons, colors and launch URL. The manifest controls the installed experience. The worker provides offline access even in a normal tab.

## 3. Precache a complete set of files

List every required public asset in `FILES` in [sw.js](app/sw.js). Include fonts, images, data files and dependencies loaded after a click. For example, add these entries for a help page and its diagram.

```js
'help/index.html',
'help/diagram.svg',
```

Link to `help/index.html` explicitly. The sample maps only the app root to its index file. Check that each URL serves the correct content without redirects or catch-all HTML rewrites. A failed download rejects the install batch.

The worker checks the release cache first, then tries the network. A failed in-scope navigation gets [offline.html](app/offline.html). HTTP errors pass through. If you add nested routes, verify that fallback links and styles resolve from those URLs.

Listed files share a cache entry across query strings. Exclude personalized responses and endpoints where query parameters change the content.

## 4. Keep user data separate

[app.js](app/app.js) writes changes to localStorage before attempting delivery. Use application-specific keys if several apps share an origin. For larger datasets or concurrent writes, consider IndexedDB transactions.

To enable report delivery, configure `API_URL` with a JSON POST endpoint. The report page retries when opened, when a report is saved and when the browser comes back online. Deduplicate by report ID on the server. Closing the page stops those retries.

## 5. Deploy and verify a release

1. Serve over HTTPS in production. Keep the worker URL stable and serve it as JavaScript with revalidation enabled.
2. Change a visible heading and increment `VERSION` in the worker. Publish dependencies first and the worker last.
3. Visit online and let the new worker install. Close all app tabs and installed windows, then reopen. Verify the new heading and existing saved data.
4. Repeat the [offline test](README.md#prove-it-works-offline) under the actual deployment path.
5. In a disposable copy, test a broken update by listing a missing file in another version. Verify the previous release still works offline. Restore the list and use a fresh version.

If setup stalls, inspect the registration, scope and Cache Storage in browser developer tools. Check network responses for every listed URL. Avoid clearing site data when investigating a user's saved reports.
