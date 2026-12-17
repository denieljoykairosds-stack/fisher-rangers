# FISHER RANGERS

A mobile-first web app for reporting fish that people caught, saw alive, or found dead.
Each report has a photo, species, place and date. Project admins review the reports on a
private dashboard.

**Student:** Deniel Joy Cuerdo Cruzada

| | Link |
|---|---|
| Live app | https://denieljoykairosds-stack.github.io/fisher-rangers/ |
| Reporting form | https://denieljoykairosds-stack.github.io/fisher-rangers/report.html |
| Admin page | https://denieljoykairosds-stack.github.io/fisher-rangers/admin.html |
| GitHub | https://github.com/denieljoykairosds-stack/fisher-rangers |

Scan to open the reporting form:

<img src="images/qr-report.png" width="220" alt="QR code for the reporting form">

## Features

**For the public (no account needed)**

- Reporting form made for phones
- 57 common Philippine fish, searchable by local, English or scientific name
- OTHER / UNIDENTIFIED option with a description
- Location from GPS, a map pin, or typed numbers
- Photos are made smaller (about 300 KB or less) before sending
- With no internet, reports are saved on the phone and sent later
- Privacy notice based on the Data Privacy Act of 2012

**For admins (login needed)**

- Totals for all, new, verified, rejected and this month's reports
- Table with search and filters for status, fish, place and date
- Photo review, edit and delete
- Possible duplicate check: same fish, within 500 metres and 24 hours
- Export to Excel and CSV
- Interactive map
- 5 charts: reports per month, top species, reports per municipality, what happened to the
  fish, and review status

## How to use it

**Send a report**

1. Open the reporting form or scan the QR code.
2. Choose what happened, the kind of fish and how many.
3. Add a photo, the date and the location.
4. Agree to the privacy notice and tap **Send report**.

To use the form without internet, open it once while online first. Reports saved on the
phone are sent when the form is open and the internet is back.

**Review reports (admin)**

1. Open the admin page and log in.
2. Use the filters to find reports. They also change the map, the charts and the export.
3. Press **Open** to see the photo, then verify, reject, edit or delete the report.

## Technology

- HTML, CSS and JavaScript, hosted on GitHub Pages
- Supabase for the database, admin login and private photo storage
- Leaflet with OpenStreetMap for maps, Chart.js for charts, SheetJS for Excel files

## Security and privacy

- The public can only add reports. They cannot read, edit or delete any.
- Only accounts on the admin list can read, edit, delete or export. Having an account is
  not enough.
- These rules are in the database (Row Level Security), not only on the web page. See
  [supabase/setup.sql](supabase/setup.sql).
- Photos are private. Admins see them through links that stop working after 10 minutes.
- The code has only the public Supabase key. The secret service_role key is never used.
- The database has no sample reports.

## Known limits

- Anyone can send a report without an account, so admins need to check for false ones.
- Map pictures need internet. Offline, use GPS or type the numbers.
- Free Supabase projects can pause after about a week without use. Open the Supabase
  dashboard to start the project again.

## Files

| File | What it does |
|---|---|
| `index.html` | Homepage |
| `report.html`, `js/report.js` | Reporting form |
| `js/species.js` | Fish species list |
| `js/queue.js`, `sw.js` | Offline saving and sending |
| `admin.html`, `js/admin.js`, `js/charts.js` | Admin dashboard, map and charts |
| `js/config.js` | Supabase address and public key |
| `supabase/setup.sql` | Database tables and security rules |
| `privacy.html`, `qr.html` | Privacy notice and QR code page |

The full plan is in [SPEC.md](SPEC.md).
