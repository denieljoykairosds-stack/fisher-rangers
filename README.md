# FISHER RANGERS

A mobile-first web app for reporting fish that people caught, saw alive, or found dead.
Each report has a photo, species, place and date. The project owner reviews the reports in
Supabase, the online database.

**Student:** Deniel Joy Cuerdo Cruzada

| | Link |
|---|---|
| Live app | https://denieljoykairosds-stack.github.io/fisher-rangers/ |
| Reporting form | https://denieljoykairosds-stack.github.io/fisher-rangers/report.html |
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

**For the project owner (in the Supabase website)**

- Read, search, filter, edit and delete reports
- Mark each report as new, verified or rejected
- Open the private photos
- Export reports to CSV

## How to use it

**Send a report**

1. Open the reporting form or scan the QR code.
2. Choose what happened, the kind of fish and how many.
3. Add a photo, the date and the location.
4. Agree to the privacy notice and tap **Send report**.

To use the form without internet, open it once while online first. Reports saved on the
phone are sent when the form is open and the internet is back.

**Review reports (project owner)**

1. Sign in at https://supabase.com and open the project.
2. Open **Table Editor**, then **reports**.
3. To review a report, change its `status` to `verified` or `rejected`.
4. To see a photo, open **Storage**, then **report-photos**. The file name is in `photo_path`.
5. To export, use the export option in the Table Editor and choose CSV.

## Technology

- HTML, CSS and JavaScript, hosted on GitHub Pages
- Supabase for the database and private photo storage
- Leaflet with OpenStreetMap for the map in the form

## Security and privacy

- The public can only add reports. They cannot read, edit or delete any.
- The app has no login. Only the project owner can open reports, in the Supabase website.
- These rules are in the database (Row Level Security), not only on the web page. See
  [supabase/setup.sql](supabase/setup.sql).
- Photos are private.
- The code has only the public Supabase key. The secret service_role key is never used.
- The database has no sample reports.

## Known limits

- Anyone can send a report without an account, so the owner needs to check for false ones.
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
| `js/config.js` | Supabase address and public key |
| `supabase/setup.sql` | Database tables and security rules |
| `privacy.html`, `qr.html` | Privacy notice and QR code page |

The full plan is in [SPEC.md](SPEC.md).
