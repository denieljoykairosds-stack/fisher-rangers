// REPORTING FORM
const $ = id => document.getElementById(id);
const form = $("reportForm");

/* ---------- 1. FISH SPECIES SEARCH ---------- */
let chosen = null;   // the fish the person picked: { species, scientific }

function showSpecies() {
  const list = $("speciesList");
  list.replaceChildren();
  const matches = searchSpecies($("speciesSearch").value);
  for (const s of matches) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = speciesLabel(s);
    const small = document.createElement("i");
    small.textContent = s[2];
    button.append(small);
    button.onclick = () => pickSpecies(speciesLabel(s), s[2]);
    list.append(button);
  }
  if (!matches.length) {
    const p = document.createElement("p");
    p.textContent = "No match. Try another name, or pick OTHER / UNIDENTIFIED.";
    list.append(p);
  }
}

function pickSpecies(species, scientific) {
  chosen = { species, scientific };
  $("speciesChosen").textContent = species;
  $("speciesPicked").hidden = false;
  $("speciesPicker").hidden = true;
  $("otherBox").hidden = species !== OTHER_SPECIES;
  $("changeSpecies").focus();
}

function clearSpecies() {
  chosen = null;
  $("speciesPicked").hidden = true;
  $("speciesPicker").hidden = false;
  $("otherBox").hidden = true;
  $("speciesSearch").value = "";
  showSpecies();
}

$("speciesSearch").oninput = showSpecies;
// Pressing Enter in the search box should not send the form
$("speciesSearch").onkeydown = e => { if (e.key === "Enter") e.preventDefault(); };
$("pickOther").onclick = () => pickSpecies(OTHER_SPECIES, null);
$("changeSpecies").onclick = () => { clearSpecies(); $("speciesSearch").focus(); };

/* ---------- 2. LOCATION: GPS, MAP PIN OR TYPED NUMBERS ---------- */
let locationSource = "manual";
let pin = null;
const map = L.map("map").setView([12.5, 122.5], 5);   // the whole Philippines
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

const inPhilippines = (lat, lng) => lat >= 4 && lat <= 22 && lng >= 112 && lng <= 128;

function setLocation(lat, lng, source, zoom) {
  locationSource = source;
  $("latitude").value = lat.toFixed(6);
  $("longitude").value = lng.toFixed(6);
  movePin(lat, lng, zoom);
}

function movePin(lat, lng, zoom) {
  if (!pin) {
    pin = L.marker([lat, lng], { draggable: true, alt: "Fish location" }).addTo(map);
    pin.on("dragend", () => {
      const p = pin.getLatLng();
      setLocation(p.lat, p.lng, "manual");
      $("gpsStatus").textContent = "Pin moved.";
    });
  }
  pin.setLatLng([lat, lng]);
  if (zoom) map.setView([lat, lng], zoom);
}

map.on("click", e => {
  setLocation(e.latlng.lat, e.latlng.lng, "manual");
  $("gpsStatus").textContent = "Pin placed. Drag it to adjust.";
});

// When numbers are typed by hand, move the pin too
for (const id of ["latitude", "longitude"]) {
  $(id).oninput = () => {
    locationSource = "manual";
    const lat = $("latitude").valueAsNumber, lng = $("longitude").valueAsNumber;
    if (inPhilippines(lat, lng)) movePin(lat, lng, 13);
  };
}

$("gpsButton").onclick = () => {
  if (!navigator.geolocation) {
    $("gpsStatus").textContent = "This browser has no GPS. Tap the map instead.";
    return;
  }
  $("gpsStatus").textContent = "Finding your location…";
  navigator.geolocation.getCurrentPosition(
    p => {
      setLocation(p.coords.latitude, p.coords.longitude, "gps", 15);
      $("gpsStatus").textContent = "Location found, accurate to about " + Math.round(p.coords.accuracy) + " metres.";
    },
    err => {
      $("gpsStatus").textContent = err.code === 1
        ? "Location permission is off. Allow it in your browser, or tap the map."
        : "Could not find your location. Tap the map or type the numbers.";
    },
    { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
  );
};

/* ---------- 3. PHOTO: MAKE IT SMALL FOR SLOW INTERNET ---------- */
let photo = null;         // the small photo, ready to send
let photoWork = null;     // the shrinking job, so Send can wait for it

async function shrinkPhoto(file) {
  // Draw the picture on a smaller canvas. This also removes hidden
  // information, such as GPS data stored inside the original photo.
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    let side = 1280, quality = 0.75, blob;
    // Try again with a smaller size until it is under 300 KB
    for (let i = 0; i < 6; i++) {
      const scale = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      blob = await new Promise(done => canvas.toBlob(done, "image/jpeg", quality));
      if (blob && blob.size <= 300 * 1024) break;
      side *= 0.8;
      quality = Math.max(0.5, quality - 0.08);
    }
    if (!blob) throw new Error("Could not make the photo smaller");
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}

$("photo").onchange = () => {
  const file = $("photo").files[0];
  photo = null;
  photoWork = null;
  $("photoPreview").hidden = true;
  $("photoStatus").textContent = "";
  if (!file) return;
  $("photoStatus").textContent = "Making the photo smaller…";
  const work = shrinkPhoto(file).then(blob => {
    if (work !== photoWork) return;       // a newer photo was chosen
    photo = blob;
    URL.revokeObjectURL($("photoPreview").src);
    $("photoPreview").src = URL.createObjectURL(blob);
    $("photoPreview").hidden = false;
    $("photoStatus").textContent = "Photo ready: " + Math.ceil(blob.size / 1024) + " KB.";
  }).catch(() => {
    if (work === photoWork) {
      $("photoStatus").textContent = "This file could not be opened. Please choose a JPG or PNG photo.";
    }
  });
  photoWork = work;
};

/* ---------- 4. DATE AND TIME ---------- */
// Gives the phone's local time in the format the date box needs
function localNow() {
  const d = new Date();
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

/* ---------- 5. CHECK AND SEND ---------- */
// Returns the first problem as [message, box to go to], or null if all is good
function findProblem() {
  const v = id => $(id).value.trim();
  const qty = $("quantity").valueAsNumber;
  const lat = $("latitude").valueAsNumber, lng = $("longitude").valueAsNumber;

  if (!form.elements.event_type.value) return ["Choose what happened.", "eventCaught"];
  if (!chosen) return ["Choose the kind of fish, or OTHER / UNIDENTIFIED.", "speciesSearch"];
  if (chosen.species === OTHER_SPECIES && v("otherDescription").length < 3)
    return ["Describe the fish you could not identify.", "otherDescription"];
  if (!Number.isInteger(qty) || qty < 1 || qty > 1000000)
    return ["Type how many fish, 1 or more.", "quantity"];
  if (!photo) return ["Add a photo of the fish.", "photo"];
  if (!v("observedAt")) return ["Add the date and time.", "observedAt"];
  if (new Date(v("observedAt")) > new Date(Date.now() + 60000))
    return ["The date and time cannot be in the future.", "observedAt"];
  if (isNaN(lat) || isNaN(lng)) return ["Add the location with GPS, the map, or numbers.", "gpsButton"];
  if (!inPhilippines(lat, lng)) return ["The location must be in the Philippines.", "latitude"];
  if (v("municipality").length < 2) return ["Type the municipality or city.", "municipality"];
  if (v("province").length < 2) return ["Type the province.", "province"];
  if (!$("consent").checked) return ["Please read and agree to the privacy notice.", "consent"];
  return null;
}

// Makes an ID that no other report has
function newId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));   // for older phones
  b[6] = (b[6] & 15) | 64;
  b[8] = (b[8] & 63) | 128;
  return [...b].map(x => x.toString(16).padStart(2, "0")).join("")
    .replace(/(.{8})(.{4})(.{4})(.{4})(.{12})/, "$1-$2-$3-$4-$5");
}

form.onsubmit = async e => {
  e.preventDefault();
  const button = $("sendButton");
  if (button.disabled) return;
  button.disabled = true;
  button.textContent = "Sending…";
  $("formError").textContent = "";
  try {
    await photoWork;
    const problem = findProblem();
    if (problem) {
      $("formError").textContent = problem[0];
      $(problem[1]).focus();
      return;
    }
    const v = id => $(id).value.trim();
    const id = newId();
    const report = {
      id,
      event_type: form.elements.event_type.value,
      species: chosen.species,
      scientific_name: chosen.scientific,
      other_description: chosen.species === OTHER_SPECIES ? v("otherDescription") : null,
      quantity: $("quantity").valueAsNumber,
      observed_at: new Date(v("observedAt")).toISOString(),
      latitude: $("latitude").valueAsNumber,
      longitude: $("longitude").valueAsNumber,
      location_source: locationSource,
      municipality: v("municipality"),
      province: v("province"),
      photo_path: id + ".jpg",
      notes: v("notes") || null,
      reporter_name: v("reporterName") || null,
      reporter_contact: v("reporterContact") || null,
      consent: true
    };
    await queueSave({ id, report, photo });   // saved on the phone first
    await sendWaiting();
    // If an older send was already running, this report may still be waiting
    if ((await queueAll()).some(x => x.id === id && !x.refused)) await sendWaiting();
    showResult((await queueAll()).find(x => x.id === id));
    resetForm();
  } catch (error) {
    console.error(error);
    $("formError").textContent = "The report could not be saved on this phone. Free up some space, or turn off private browsing, then try again.";
  } finally {
    button.disabled = !QUEUE_READY;
    button.textContent = "Send report";
    showWaiting();
  }
};

// "left" is the report if it is still on the phone, or nothing if it was sent
function showResult(left) {
  let title = "Report sent. Thank you!";
  let text = "The project owner will review it.";
  if (left && left.refused) {
    title = "The report was not accepted.";
    text = "Please check the details and make a new report.";
  } else if (left) {
    title = "Saved on this phone.";
    text = "It could not be sent right now. Open this page again when you have internet, and it will send by itself.";
  }
  $("resultTitle").textContent = title;
  $("resultText").textContent = text;
  $("result").classList.toggle("waiting", !!left);
  $("result").hidden = false;
  form.hidden = true;
  $("result").focus();
}

function resetForm() {
  form.reset();
  clearSpecies();
  photo = photoWork = null;
  $("photoPreview").hidden = true;
  $("photoStatus").textContent = "";
  $("gpsStatus").textContent = "";
  if (pin) { pin.remove(); pin = null; }
  map.setView([12.5, 122.5], 5);
  locationSource = "manual";
  $("observedAt").value = localNow();
}

$("anotherButton").onclick = () => {
  $("result").hidden = true;
  form.hidden = false;
  map.invalidateSize();
  scrollTo(0, 0);
};

/* ---------- 6. REPORTS WAITING ON THIS PHONE ---------- */
async function showWaiting() {
  const items = await queueAll().catch(() => []);
  $("waitingBox").hidden = items.length === 0;
  $("sendNow").hidden = !items.some(item => !item.refused);   // nothing left to try
  $("waitingList").replaceChildren(...items.map(item => {
    const li = document.createElement("li");
    const span = document.createElement("span");
    span.textContent = item.report.species + ", " + item.report.municipality +
      (item.refused ? ": not accepted" : ": waiting to send");
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "link";
    remove.textContent = "Remove";
    remove.onclick = async () => {
      if (confirm("Remove this report from your phone? It has not been sent.")) {
        await queueRemove(item.id);
        showWaiting();
      }
    };
    li.append(span, remove);
    return li;
  }));
}

async function trySending() {
  try { await sendWaiting(); } catch (error) { console.warn(error); }
  showWaiting();
}
$("sendNow").onclick = async () => {
  $("sendNow").disabled = true;
  await trySending();
  $("sendNow").disabled = false;
};
addEventListener("online", trySending);                                        // internet came back
setInterval(() => { if (!$("waitingBox").hidden) trySending(); }, 60000);      // and every minute

/* ---------- START ---------- */
showSpecies();
$("observedAt").value = localNow();
$("provinces").replaceChildren(...PROVINCES.map(p => new Option(p, p)));
$("closedNotice").hidden = QUEUE_READY;
$("sendButton").disabled = !QUEUE_READY;
trySending();
