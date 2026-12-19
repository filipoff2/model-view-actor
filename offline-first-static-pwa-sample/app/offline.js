// Load this script from any page in the app, including nested pages.
const workerURL = new URL('sw.js', document.currentScript.src);
const statusEl = document.querySelector('#offline-ready');
function showStatus(message) {
  if (statusEl) statusEl.textContent = message;
}

async function prepareOffline() {
  if (!('serviceWorker' in navigator)) {
    showStatus('Offline mode unavailable. Use HTTPS or localhost.');
    return;
  }
  showStatus('Saving pages for offline use...');
  const workers = navigator.serviceWorker;
  const registration = await workers.register(workerURL, { updateViaCache: 'none' });

  function refresh() {
    if (registration.waiting && registration.active) {
      showStatus('Update available. Close all app tabs and reopen.');
    } else if (workers.controller?.scriptURL === workerURL.href) {
      showStatus('Ready for offline use');
    } else if (!registration.installing && !registration.active && !registration.waiting) {
      showStatus('Offline setup failed. Reconnect and reload.');
    }
  }
  function watchInstall() {
    registration.installing?.addEventListener('statechange', refresh);
    refresh();
  }
  registration.addEventListener('updatefound', watchInstall);
  workers.addEventListener('controllerchange', refresh);
  watchInstall();
}

prepareOffline().catch(error => {
  console.error(error);
  showStatus('Offline setup failed. Check the console and reload.');
});
