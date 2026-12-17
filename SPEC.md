# FISHER RANGERS: Project Spec

Student: Deniel Joy Cuerdo Cruzada

Approved on 17 December 2026. Items marked **(suggested)** were added while planning.

## 1. Purpose

**(suggested)** A web app where fishers and community members report fish they
caught, saw, or found dead. Each report has a photo, species, place and date.
The project owner reviews the reports to see which fish are found, where, and when.

## 2. Users

| User | Can do |
|---|---|
| Public (no account) | Submit a report. Nothing else. |
| Project owner | Read, review, edit, delete and export reports in the Supabase website. |

Changed on 17 December 2026: the student asked to remove the login, so the app has
no admin page. The dashboard, report map, charts, duplicate check and Excel export
were removed with it.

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

## 5. Level 3: QR code, offline and privacy

- QR code that opens the reporting form.
- With no internet, reports are saved on the phone and sent when back online.
- Short privacy notice based on the Data Privacy Act of 2012 (RA 10173).

## 6. Security and data rules

- Only the public anon key is in the code, never the service_role key.
- Row Level Security: the public can only add reports. Nobody can read, edit
  or delete them through the app.
- Photos are in private storage that only the project owner can open.
- No fake or sample reports in the database.

## 7. Technology

HTML, CSS and JavaScript on GitHub Pages; Supabase; Leaflet with OpenStreetMap. Ocean blue, white and green, mobile-first.
