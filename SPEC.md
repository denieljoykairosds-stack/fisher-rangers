# FISHER RANGERS: Project Spec (DRAFT)

Student: Deniel Joy Cuerdo Cruzada

Items marked **(suggested)** were not in the original request. They are proposals
and can be changed.

## 1. Purpose

**(suggested)** A web app where fishers and community members report fish they
caught, saw, or found dead. Each report has a photo, species, place and date.
Project admins review the reports to see which fish are found, where, and when.

## 2. Users

| User | Can do |
|---|---|
| Public (no account) | Submit a report. Nothing else. |
| Admin (logged in) | Read, review, edit, delete and export reports. See the map and charts. |

Because the public can only submit, the map and charts are on the admin page.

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

## 5. Level 3: Admin login and dashboard

- Email and password login. No public sign-up.
- Totals: all reports, new, verified, rejected, and this month **(suggested)**.
- Table with search, and filters for status, species, place and date.
- Photo review: mark a report as New, Verified or Rejected **(suggested)**.
- Edit and delete, with a confirmation before deleting.
- Duplicate check: flags reports with the same species, within 500 metres and
  24 hours of each other **(suggested)**. The admin decides what to do.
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
- With no internet, reports are saved on the phone and sent when back online.
- Short privacy notice based on the Data Privacy Act of 2012 (RA 10173).

## 8. Security and data rules

- Only the public anon key is in the code, never the service_role key.
- Row Level Security: the public can only add reports. Only admins can read,
  edit, delete or export.
- Photos are in private storage that only admins can open.
- No fake or sample reports in the database.

## 9. Technology

HTML, CSS and JavaScript on GitHub Pages; Supabase; Leaflet with OpenStreetMap;
Chart.js. Ocean blue, white and green, mobile-first.
