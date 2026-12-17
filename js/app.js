// Turns on the service worker (sw.js) so the app also opens without internet
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(error => console.warn("Offline mode is off:", error));
}
