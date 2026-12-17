// WAITING LIST FOR REPORTS
// Every report is saved on the phone FIRST, then sent.
// If there is no internet, it stays here and is sent later.
// We use IndexedDB, a small database inside the browser that can hold photos.

// True only after the Supabase settings are filled in (see config.js)
const QUEUE_READY = SUPABASE_URL !== "" && SUPABASE_ANON_KEY !== "";

function openQueue() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("fisher-rangers", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("waiting", { keyPath: "id" });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// Runs one action on the waiting list
async function queueDo(mode, action) {
  const db = await openQueue();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("waiting", mode);
    const req = action(tx.objectStore("waiting"));
    tx.oncomplete = () => { db.close(); resolve(req.result); };
    tx.onerror = tx.onabort = () => { db.close(); reject(tx.error); };
  });
}
const queueSave   = item => queueDo("readwrite", store => store.put(item));
const queueAll    = ()   => queueDo("readonly",  store => store.getAll());
const queueRemove = id   => queueDo("readwrite", store => store.delete(id));

// Sends one request to Supabase using only the public key
async function callSupabase(path, body, type, extraHeaders) {
  const res = await fetch(SUPABASE_URL + path, {
    method: "POST",
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: "Bearer " + SUPABASE_ANON_KEY,
      "Content-Type": type,
      ...extraHeaders
    },
    body,
    signal: AbortSignal.timeout(120000)   // give slow internet 2 minutes
  });
  if (res.ok) return;

  const text = await res.text();
  // "Already there" means an earlier try worked, so it counts as sent
  if (res.status === 409 || /duplicate|already exists/i.test(text)) return;

  const error = new Error(text);
  // The database checked the report and said no. Trying again will not help.
  error.refused = /row-level security|violates|mime type|exceeded the maximum/i.test(text);
  throw error;
}

// Sends one report: the photo first, then the details
async function sendReport(item) {
  await callSupabase("/storage/v1/object/" + PHOTO_BUCKET + "/" + item.report.photo_path,
    item.photo, "image/jpeg");
  await callSupabase("/rest/v1/reports", JSON.stringify(item.report),
    "application/json", { Prefer: "return=minimal" });
}

// Tries to send everything that is waiting
let sending = null;
function sendWaiting() {
  if (!QUEUE_READY) return Promise.resolve();
  // If it is already sending, wait for that instead of starting twice
  if (!sending) sending = sendAll().finally(() => { sending = null; });
  return sending;
}

async function sendAll() {
  for (const item of await queueAll()) {
    if (item.refused) continue;
    try {
      await sendReport(item);
      await queueRemove(item.id);
    } catch (error) {
      console.warn("Report not sent yet:", error.message);
      if (!error.refused) break;          // internet problem: stop and try later
      item.refused = true;
      await queueSave(item);
    }
  }
}
