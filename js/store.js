// SAVING REPORTS ON THIS DEVICE
// Reports and photos are kept in IndexedDB, a small database inside the browser.
// Nothing is sent to the internet. Clearing the browser's data erases the reports.

function openStore() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("fisher-rangers", 2);
    req.onupgradeneeded = () => {
      const db = req.result;
      // "waiting" was used by an older version of the app
      if (db.objectStoreNames.contains("waiting")) db.deleteObjectStore("waiting");
      if (!db.objectStoreNames.contains("reports")) db.createObjectStore("reports", { keyPath: "id" });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// Runs one action on the saved reports
async function storeDo(mode, action) {
  const db = await openStore();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("reports", mode);
    const req = action(tx.objectStore("reports"));
    tx.oncomplete = () => { db.close(); resolve(req.result); };
    tx.onerror = tx.onabort = () => { db.close(); reject(tx.error); };
  });
}

const saveReport   = report => storeDo("readwrite", store => store.put(report));
const getReports   = ()     => storeDo("readonly",  store => store.getAll());
const removeReport = id     => storeDo("readwrite", store => store.delete(id));
