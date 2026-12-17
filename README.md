# FISHER RANGERS

A mobile-first web app for recording fish that people caught, saw alive, or found dead.
Each report has a photo, species, place and date. Reports are saved on the device that
makes them, so the app needs no account and works without internet.

**Student:** Deniel Joy Cuerdo Cruzada

| | Link |
|---|---|
| Live app | https://denieljoykairosds-stack.github.io/fisher-rangers/ |
| Reporting form | https://denieljoykairosds-stack.github.io/fisher-rangers/report.html |
| My reports | https://denieljoykairosds-stack.github.io/fisher-rangers/reports.html |
| GitHub | https://github.com/denieljoykairosds-stack/fisher-rangers |

Scan to open the reporting form:

<img src="images/qr-report.png" width="220" alt="QR code for the reporting form">

## Features

**Reporting form**

- 57 common Philippine fish, searchable by local, English or scientific name
- OTHER / UNIDENTIFIED option with a description
- Location from GPS, a map pin, or typed numbers
- Photos are made smaller (about 300 KB or less)
- Privacy notice based on the Data Privacy Act of 2012

**My reports page**

- Totals for all, new, verified, rejected and this month's reports
- Table with search and filters for status, fish, place and date
- Photo review, edit and delete
- Possible duplicate check: same fish, within 500 metres and 24 hours
- Export to Excel and CSV
- Interactive map
- 5 charts: reports per month, top species, reports per municipality, what happened to the
  fish, and review status

## How to use it

1. Open the reporting form or scan the QR code.
2. Choose what happened, the kind of fish and how many.
3. Add a photo, the date and the location.
4. Agree to the privacy notice and tap **Save report**.
5. Open **My reports** to see the table, map and charts, or to export.

To use the app without internet, open it once while online first.

## Technology

- HTML, CSS and JavaScript, hosted on GitHub Pages
- IndexedDB, the browser's own database, for reports and photos
- Leaflet with OpenStreetMap for maps, Chart.js for charts, SheetJS for Excel files

## Known limits

- Reports stay on one device and browser. Reports made on different phones are not combined.
- Clearing the browser's data erases the reports. Export often to keep a copy. Exports do
  not include the photos.
- There is no login. Anyone who can use the device and browser can open its reports.
- Map pictures need internet. Offline, use GPS or type the numbers.

The app has no sample reports.

## Files

| File | What it does |
|---|---|
| `index.html` | Homepage |
| `report.html`, `js/report.js` | Reporting form |
| `reports.html`, `js/reports.js`, `js/charts.js` | My reports page, map and charts |
| `js/store.js` | Saves reports on the device |
| `js/species.js` | Fish species list |
| `sw.js` | Lets the app open without internet |
| `privacy.html`, `qr.html` | Privacy notice and QR code page |

The plan is in [SPEC.md](SPEC.md). An earlier version with an online database and admin
login is kept under the tag `supabase-version`.
