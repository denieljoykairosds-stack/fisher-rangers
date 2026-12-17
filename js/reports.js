// MY REPORTS PAGE
// Shows, edits, deletes and exports the reports saved on this device (see store.js).

const $ = id => document.getElementById(id);
const EVENTS = { caught: "Caught", alive: "Seen alive", dead: "Found dead" };
const STATUSES = { new: "New", verified: "Verified", rejected: "Rejected" };

let reports = [];           // every report
let shown = [];             // reports that match the filters
let duplicates = new Map(); // report id -> list of similar reports
let view = "table";
let tableLimit = 50;
let current = null;         // the report that is open in the dialog

// Makes an HTML element. Text is added safely, so a report can never run code.
function el(tag, props, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}
const showDate = text => new Date(text).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" });
const placeOf = r => r.municipality + ", " + r.province;

/* ---------- 1. GET THE REPORTS ---------- */
async function loadReports() {
  try {
    reports = await getReports();
  } catch (error) {
    console.error(error);
    $("message").textContent = "The saved reports could not be opened. Turn off private browsing, then reload the page.";
    return;
  }
  sortReports();
  refreshAll();
}

// Newest first
function sortReports() {
  reports.sort((a, b) => new Date(b.observed_at) - new Date(a.observed_at));
}

function refreshAll() {
  findDuplicates();
  showStats();
  fillFilterLists();
  applyFilters();
}

function showStats() {
  const count = status => reports.filter(r => r.status === status).length;
  const now = new Date();
  $("statAll").textContent = reports.length;
  $("statNew").textContent = count("new");
  $("statVerified").textContent = count("verified");
  $("statRejected").textContent = count("rejected");
  $("statMonth").textContent = reports.filter(r => {
    const d = new Date(r.created_at);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;
}

/* ---------- 2. DUPLICATE CHECK ---------- */
// Same fish + within 24 hours + within 500 metres = possible duplicate.
// Rejected reports are skipped, so rejecting the copy clears the warning.
function metresApart(a, b) {
  const rad = Math.PI / 180;
  const h = Math.sin((b.latitude - a.latitude) * rad / 2) ** 2 +
    Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) *
    Math.sin((b.longitude - a.longitude) * rad / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
}

function findDuplicates() {
  duplicates = new Map();
  const list = reports.filter(r => r.status !== "rejected")
    .sort((a, b) => new Date(a.observed_at) - new Date(b.observed_at));
  const add = (a, b) => duplicates.set(a.id, [...(duplicates.get(a.id) || []), b]);
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      const hours = (new Date(list[j].observed_at) - new Date(list[i].observed_at)) / 3600000;
      if (hours > 24) break;       // sorted by time, so the rest are even later
      if (list[i].species === list[j].species && metresApart(list[i], list[j]) <= 500) {
        add(list[i], list[j]);
        add(list[j], list[i]);
      }
    }
  }
}

/* ---------- 3. SEARCH AND FILTERS ---------- */
function fillFilterLists() {
  const fill = (id, values) => {
    const old = $(id).value;
    // "tabaco city" and "Tabaco City" become one choice
    const unique = new Map(values.map(v => [v.toLowerCase(), v]));
    const names = [...unique.values()].sort((a, b) => a.localeCompare(b));
    $(id).replaceChildren(new Option("All", ""), ...names.map(n => new Option(n, n)));
    $(id).value = names.includes(old) ? old : "";
  };
  fill("fSpecies", reports.map(r => r.species));
  fill("fPlace", reports.map(placeOf));
}

function applyFilters() {
  const text = $("fSearch").value.trim().toLowerCase();
  const from = $("fFrom").value ? new Date($("fFrom").value + "T00:00") : null;
  const to = $("fTo").value ? new Date($("fTo").value + "T23:59:59.999") : null;
  shown = reports.filter(r => {
    const date = new Date(r.observed_at);
    const words = [r.species, r.scientific_name, r.other_description, r.municipality,
      r.province, r.notes, r.reporter_name, r.reporter_contact].join(" ").toLowerCase();
    return words.includes(text) &&
      (!$("fStatus").value || r.status === $("fStatus").value) &&
      (!$("fSpecies").value || r.species === $("fSpecies").value) &&
      (!$("fPlace").value || placeOf(r).toLowerCase() === $("fPlace").value.toLowerCase()) &&
      (!from || date >= from) && (!to || date <= to) &&
      (!$("fDuplicates").checked || duplicates.has(r.id));
  });
  tableLimit = 50;
  render();
}
$("filters").oninput = applyFilters;
$("filters").onsubmit = e => e.preventDefault();
$("filters").onreset = () => setTimeout(applyFilters);   // wait until the boxes are empty

/* ---------- 4. SWITCH BETWEEN TABLE, MAP AND CHARTS ---------- */
const viewButtons = document.querySelectorAll("[data-view]");
viewButtons.forEach(button => button.onclick = () => {
  view = button.dataset.view;
  viewButtons.forEach(b => b.setAttribute("aria-pressed", b === button));
  render();
});

function render() {
  const none = shown.length === 0;
  $("countText").textContent = shown.length + (shown.length === 1 ? " report" : " reports");
  $("emptyText").hidden = !none;
  $("emptyText").textContent = reports.length
    ? "No reports match these filters."
    : "No reports yet. Press New report to make the first one.";
  $("exportExcel").disabled = $("exportCsv").disabled = none;
  for (const name of ["table", "map", "charts"]) $("view-" + name).hidden = none || view !== name;
  if (none) return;
  if (view === "table") showTable();
  if (view === "map") showMap();
  if (view === "charts") showCharts($("view-charts"), shown);
}

function statusBadge(status) {
  return el("span", { className: "badge " + status, textContent: STATUSES[status] });
}

function showTable() {
  $("rows").replaceChildren(...shown.slice(0, tableLimit).map(r => {
    const open = el("button", { type: "button", className: "button plain small", textContent: "Open" });
    open.setAttribute("aria-label", "Open report: " + r.species + ", " + placeOf(r));
    open.onclick = () => openReport(r);
    const cell = (label, ...content) => {
      const td = el("td", {}, ...content);
      td.dataset.label = label;
      return td;
    };
    const status = cell("Status", statusBadge(r.status));
    if (duplicates.has(r.id)) status.append(" ", el("span", { className: "badge duplicate", textContent: "Possible duplicate" }));
    return el("tr", {},
      cell("Date", showDate(r.observed_at)),
      cell("Fish", el("strong", { textContent: r.species })),
      cell("How many", r.quantity.toLocaleString("en-PH")),
      cell("What happened", EVENTS[r.event_type]),
      cell("Place", placeOf(r)),
      status,
      cell("", open));
  }));
  $("moreButton").hidden = shown.length <= tableLimit;
}
$("moreButton").onclick = () => { tableLimit += 50; showTable(); };

/* ---------- 5. MAP ---------- */
let map = null, pins = null;
function showMap() {
  if (!map) {
    map = L.map("reportsMap");
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    pins = L.featureGroup().addTo(map);
  }
  map.invalidateSize();
  pins.clearLayers();
  for (const r of shown) {
    const pin = L.marker([r.latitude, r.longitude], { title: r.species, alt: r.species + ", " + placeOf(r) });
    pin.bindPopup(() => {
      const photo = el("div", { className: "popup-photo" });
      showPhoto(photo, r);
      const open = el("button", { type: "button", className: "button small", textContent: "Open report" });
      open.onclick = () => openReport(r);
      return el("div", { className: "popup" },
        photo,
        el("strong", { textContent: r.species }),
        el("div", { textContent: r.quantity + " · " + EVENTS[r.event_type] + " · " + STATUSES[r.status] }),
        el("div", { textContent: placeOf(r) }),
        el("div", { textContent: showDate(r.observed_at) }),
        open);
    }, { minWidth: 200 });
    pins.addLayer(pin);
  }
  map.fitBounds(pins.getBounds(), { padding: [40, 40], maxZoom: 14 });
}

// Puts the saved photo in a box on the page
function showPhoto(box, report) {
  const url = URL.createObjectURL(report.photo);
  const img = el("img", { src: url, alt: "Photo of " + report.species });
  img.onload = () => URL.revokeObjectURL(url);      // frees memory
  img.onerror = () => { box.textContent = "The photo could not be opened."; };
  box.replaceChildren(img);
}

/* ---------- 6. ONE REPORT: REVIEW, EDIT, DELETE ---------- */
const EDIT_FIELDS = ["event_type", "quantity", "species", "other_description", "latitude", "longitude",
  "municipality", "province", "notes", "reporter_name", "reporter_contact"];

// Turns a saved date into the format the date box needs, in local time
function forDateBox(text) {
  const d = new Date(text);
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function openReport(r) {
  current = r;
  $("dTitle").textContent = r.species;
  $("dInfo").replaceChildren(statusBadge(r.status),
    " Saved " + showDate(r.created_at) + ". Location from " + (r.location_source === "gps" ? "GPS." : "the map or typed numbers."));
  showPhoto($("dPhoto"), r);

  const similar = duplicates.get(r.id) || [];
  $("dDuplicates").hidden = !similar.length;
  $("dDuplicates").replaceChildren(
    el("p", { textContent: "Possible duplicate: same fish, within 500 metres and 24 hours of:" }),
    ...similar.map(other => {
      const b = el("button", { type: "button", className: "link", textContent: showDate(other.observed_at) + ", " + placeOf(other) });
      b.onclick = () => openReport(other);
      return b;
    }));

  $("verifyButton").hidden = r.status === "verified";
  $("rejectButton").hidden = r.status === "rejected";
  $("renewButton").hidden = r.status === "new";
  for (const f of EDIT_FIELDS) $("e_" + f).value = r[f] ?? "";
  $("e_observed_at").value = forDateBox(r.observed_at);
  $("dError").textContent = "";
  if (!$("reportDialog").open) $("reportDialog").showModal();
  $("reportDialog").scrollTop = 0;
}
$("closeDialog").onclick = () => $("reportDialog").close();

// Saves changes to the open report. Returns true if it worked.
async function saveChanges(changes) {
  $("dError").textContent = "";
  const updated = { ...current, ...changes };
  try {
    await saveReport(updated);
  } catch (error) {
    console.error(error);
    $("dError").textContent = "The changes could not be saved. Free up some space on this device, then try again.";
    return false;
  }
  Object.assign(current, updated);
  sortReports();
  refreshAll();
  return true;
}

async function setStatus(status) {
  if (await saveChanges({ status })) openReport(current);
}
$("verifyButton").onclick = () => setStatus("verified");
$("rejectButton").onclick = () => setStatus("rejected");
$("renewButton").onclick = () => setStatus("new");

$("editForm").onsubmit = async e => {
  e.preventDefault();
  const changes = {};
  for (const f of EDIT_FIELDS) changes[f] = $("e_" + f).value.trim() || null;
  changes.quantity = Number(changes.quantity);
  changes.latitude = Number(changes.latitude);
  changes.longitude = Number(changes.longitude);
  // Only change the time if it was edited, because the box has no seconds
  if ($("e_observed_at").value !== forDateBox(current.observed_at))
    changes.observed_at = new Date($("e_observed_at").value).toISOString();
  if (changes.latitude !== current.latitude || changes.longitude !== current.longitude)
    changes.location_source = "manual";
  // Keep the scientific name matched to the fish
  const known = SPECIES.find(s => speciesLabel(s) === changes.species);
  if (changes.species !== current.species) changes.scientific_name = known ? known[2] : null;
  if (changes.species === OTHER_SPECIES && (changes.other_description || "").length < 3) {
    $("dError").textContent = "Describe the fish when it is OTHER / UNIDENTIFIED.";
    $("e_other_description").focus();
    return;
  }
  if (await saveChanges(changes)) {
    $("reportDialog").close();
    $("message").textContent = "Changes saved.";
  }
};

$("deleteButton").onclick = async () => {
  if (!confirm("Delete this report and its photo? This cannot be undone.")) return;
  const r = current;
  try {
    await removeReport(r.id);
  } catch (error) {
    console.error(error);
    $("dError").textContent = "The report could not be deleted. Please try again.";
    return;
  }
  reports = reports.filter(x => x.id !== r.id);
  refreshAll();
  $("reportDialog").close();
  $("message").textContent = "Report deleted.";
};

/* ---------- 7. EXPORT TO EXCEL AND CSV ---------- */
function exportRows() {
  return shown.map(r => ({
    "Report ID": r.id,
    "Status": STATUSES[r.status],
    "Date and time": showDate(r.observed_at),
    "What happened": EVENTS[r.event_type],
    "Fish": r.species,
    "Scientific name": r.scientific_name || "",
    "Description": r.other_description || "",
    "How many": r.quantity,
    "Municipality": r.municipality,
    "Province": r.province,
    "Latitude": r.latitude,
    "Longitude": r.longitude,
    "Location from": r.location_source === "gps" ? "GPS" : "Map or typed",
    "Notes": r.notes || "",
    "Reporter": r.reporter_name || "",
    "Contact": r.reporter_contact || "",
    "Saved": showDate(r.created_at),
    "Possible duplicate": duplicates.has(r.id) ? "Yes" : "No"
  }));
}
const fileName = ending => "fisher-rangers-" + forDateBox(Date.now()).slice(0, 10) + ending;

$("exportExcel").onclick = () => {
  const sheet = XLSX.utils.json_to_sheet(exportRows());
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "Reports");
  XLSX.writeFile(book, fileName(".xlsx"));
};

$("exportCsv").onclick = () => {
  const rows = exportRows();
  const cell = value => {
    // A text starting with = + - @ could run as a formula in Excel.
    // The ' in front makes Excel treat it as plain text.
    if (typeof value === "string" && /^[=+\-@\t\r]/.test(value)) value = "'" + value;
    return '"' + String(value).replaceAll('"', '""') + '"';
  };
  const lines = [Object.keys(rows[0]), ...rows.map(Object.values)].map(line => line.map(cell).join(","));
  // ﻿ helps Excel read letters like ñ
  const file = new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const link = el("a", { href: URL.createObjectURL(file), download: fileName(".csv") });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
};

/* ---------- START ---------- */
$("speciesOptions").replaceChildren(
  ...[OTHER_SPECIES, ...SPECIES.map(speciesLabel)].map(name => new Option(name, name)));
loadReports();
