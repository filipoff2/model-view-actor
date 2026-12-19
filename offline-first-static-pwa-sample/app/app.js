// Script of the offline part. Used by index.html and report.html in this folder.

// Address of a backend that accepts reports as JSON by POST.
// The sample has no backend, so this is empty and reports stay on the device.
const API_URL = '';

// ---------- Connection indicator ----------

const connectionEl = document.querySelector('#connection');

function showConnection() {
  connectionEl.textContent = navigator.onLine ? 'Online' : 'Offline';
  connectionEl.className = navigator.onLine ? 'online' : 'offline';
}

window.addEventListener('online', showConnection);
window.addEventListener('offline', showConnection);
showConnection();

// ---------- Checklist (index.html) ----------

const boxes = document.querySelectorAll('.checklist input[type=checkbox]');

if (boxes.length) {
  const saved = JSON.parse(localStorage.getItem('checklist') ?? '{}');

  boxes.forEach(box => {
    box.checked = saved[box.dataset.key] === true;
    box.addEventListener('change', () => {
      saved[box.dataset.key] = box.checked;
      localStorage.setItem('checklist', JSON.stringify(saved));
    });
  });

  document.querySelector('#clear').addEventListener('click', () => {
    boxes.forEach(box => {
      box.checked = false;
      saved[box.dataset.key] = false;
    });
    localStorage.setItem('checklist', JSON.stringify(saved));
  });
}

// ---------- Reports (report.html) ----------

const form = document.querySelector('#report');

function readQueue() {
  return JSON.parse(localStorage.getItem('reports') ?? '[]');
}

function writeQueue(queue) {
  localStorage.setItem('reports', JSON.stringify(queue));
}

function showQueue() {
  const queue = readQueue();
  const list = document.querySelector('#queue');
  list.replaceChildren();

  for (const entry of queue) {
    const item = document.createElement('li');
    const place = document.createElement('strong');
    place.textContent = entry.place;
    const text = document.createTextNode(': ' + entry.text + ' ');
    const time = document.createElement('small');
    time.textContent = new Date(entry.createdAt).toLocaleString();
    item.append(place, text, time);
    list.append(item);
  }

  const status = document.querySelector('#queue-status');
  if (queue.length === 0) {
    status.textContent = 'No reports waiting.';
  } else if (API_URL) {
    status.textContent = queue.length + ' waiting to be sent.';
  } else {
    status.textContent = queue.length + ' saved on this device. No backend is configured, so they are not sent.';
  }
}

async function sendQueue() {
  if (!API_URL) return;

  const left = [];
  for (const entry of readQueue()) {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry)       // entry.id lets the server recognize a repeated entry
      });
      if (!response.ok) left.push(entry);
    } catch {
      left.push(entry);                   // no connection: keep it for the next attempt
    }
  }
  writeQueue(left);
  showQueue();
}

if (form) {
  form.addEventListener('submit', async event => {
    event.preventDefault();

    const data = new FormData(form);
    const queue = readQueue();
    queue.push({
      id: crypto.randomUUID(),
      place: data.get('place'),
      text: data.get('text'),
      createdAt: new Date().toISOString()
    });
    writeQueue(queue);                    // save first
    form.reset();
    showQueue();

    await sendQueue();                    // then try to send
  });

  window.addEventListener('online', sendQueue);
  showQueue();
  sendQueue();
}
