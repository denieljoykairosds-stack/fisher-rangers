# FISHER RANGERS: Project Spec

Student: Deniel Joy Cuerdo Cruzada

Approved on 17 December 2026. Items marked **(suggested)** were added while planning.

## 1. Purpose

**(suggested)** A web app where fishers and community members report fish they
caught, saw, or found dead. Each report has a photo, species, place and date.
The reports show which fish are found, where, and when.

## 2. How reports are stored

Changed on 17 December 2026 to keep the app simple: no online database and no login.
Reports are saved on the device that makes them. The person using that device can read,
review, edit, delete and export them on the My reports page.

## 3. Level 1: Reporting form

| Field | Required? |
|---|---|
| What happened: Caught / Seen alive / Found dead **(suggested)** | Yes |
| Fish species (searchable), or OTHER / UNIDENTIFIED | Yes |
| Description, if OTHER / UNIDENTIFIED **(suggested)** | Yes, in that case |
| How many fish **(suggested)** | Yes |
| Date and time **(suggested)** | Yes |
| Location: GPS, or a pin placed by hand on a map | Yes |
| Municipality and province **(suggested)** | Yes |
| Photo, made smaller before sending | Yes **(suggested)** |
| Notes **(suggested)** | No |
| Reporter's name and contact number **(suggested)** | No |
| Agreement to the privacy notice | Yes |

## 4. Level 2: Species database

- Common Philippine fish with local, English and scientific names.
- Search works with any of those names.

## 5. Level 3: My reports page

- Totals: all reports, new, verified, rejected, and this month **(suggested)**.
- Table with search, and filters for status, species, place and date.
- Photo review: mark a report as New, Verified or Rejected **(suggested)**.
- Edit and delete, with a confirmation before deleting.
- Duplicate check: flags reports with the same species, within 500 metres and
  24 hours of each other **(suggested)**. The user decides what to do.
- Export to Excel and CSV.

## 6. Level 4: Map and charts

Map: a pin for each report, with its details and photo when opened.

Charts **(all suggested)**:

1. Reports per month
2. Most reported species
3. Reports per municipality
4. Caught / seen alive / found dead
5. New / verified / rejected

## 7. Level 5: QR code, offline and privacy

- QR code that opens the reporting form.
- The app opens and saves reports without internet.
- Short privacy notice based on the Data Privacy Act of 2012 (RA 10173).

## 8. Data rules

- Reports and photos stay on the device. They are not sent anywhere.
- No fake or sample reports.

## 9. Technology

HTML, CSS and JavaScript on GitHub Pages; IndexedDB; Leaflet with OpenStreetMap;
Chart.js. Ocean blue, white and green, mobile-first.
