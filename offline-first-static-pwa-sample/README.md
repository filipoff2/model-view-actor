# Offline-first PWA for static pages

Open the checklist once, stop the server, then open the report form for the first time. Both pages work because the service worker downloads them together during installation.

The demo uses plain HTML, CSS and JavaScript. No build step, account or backend is required.

## Run locally

From the directory containing this README, use an existing static server or choose one of these commands.

| Runtime | Command |
| --- | --- |
| Node.js with npm | `npx --yes http-server . -a 127.0.0.1 -p 8000 -c-1` |
| Python 3 | `python -m http.server 8000 --bind 127.0.0.1` |

The Node.js command may download the server package on first use. Open [the checklist](http://127.0.0.1:8000/app/) in a browser. A direct `file://` URL cannot register the worker.

## Prove it works offline

1. Start with a fresh browser profile. Wait for **Ready for offline use** and tick a box.
2. Stop the server with Ctrl+C. The device may still show **Online** because it has a network connection.
3. Open **Report**, save a report and reload normally. The report should still be there.
4. Return to the checklist and verify the checked item. Visit [an unknown page](http://127.0.0.1:8000/app/missing.html) to see the offline fallback.
5. Restart the server and reload the unknown page. A static server should now return its ordinary 404.

## What stays on the device?

| Content | Storage | Behavior |
| --- | --- | --- |
| App pages and dependencies | Cache Storage | Available after worker installation, including pages never visited |
| Checklist and reports | localStorage | Remain across reloads on the same origin and browser profile |
| Home, About and documentation | Ordinary browser cache | No offline guarantee |

The sample leaves `API_URL` empty. Reports stay on this device. Clearing site data can remove both files and saved work.

Read the [implementation guide](OFFLINE-FIRST.md) to adapt the sample, or open the [HTML guide](README.html) in a browser.
