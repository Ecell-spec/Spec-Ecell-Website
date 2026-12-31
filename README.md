# SPEC E-Cell

Static public website and staff tools for the entrepreneurship cell at St. Peter’s Engineering College. The deployable document root is `site/`. There is no compilation step.

## Run locally

From a full checkout:

```powershell
py -m http.server 8080 --bind 127.0.0.1 --directory site
```

Open http://127.0.0.1:8080/ for the public site, /admin.html for staff sign-in, and /scanner.html for QR attendance. Camera access requires localhost or HTTPS and browser permission. The configured Firebase project is live. Use an authorized test project for write workflows.

## Architecture

The public entry is a hash-routed HTML/CSS/JavaScript application. Admin and scanner are separate HTML entries that load Firebase browser modules. Shared static assets live under css/, js/, images/ and videos/. Offline navigation uses sw.js and offline.html after registration. The integration steps and asset sizes are in [CODEX_NOTES.md](CODEX_NOTES.md).

## Firestore model

| Collection | Purpose |
|---|---|
| site_content | Named documents for settings, homepage content, About and achievements |
| events | Event listings, dates, venues and registration configuration |
| registrations | Participant and event details, confirmation code, approval status and attendance |
| team_members | Profiles, roles, photos and optional external links |
| gallery | Ordered images and related event references |
| blogs | Article content, covers and publication metadata |
| contacts | Ideas and enquiries submitted through the public site |
| audit_logs | Staff activity, ordered by timestamp |

The scanner looks up a registration by confirmation code or document ID, re-reads its status, then marks attendance. Firebase Authentication handles staff sign-in. Firestore rules govern access. Use the deployed authorization setup when provisioning staff.

### Preview without contacting production APIs

Run python preview.py from a full checkout and use http://127.0.0.1:8091/. On Windows, py preview.py works too. This port is separate from the older server on 8080. The server blocks cross-origin API requests, external form submissions and service workers in preview documents. Live data and sign-in are unavailable in this mode. Use a separate test backend and organizer-owned test sheet for registration and scanner integration tests. Source edits deploy only through an explicit deployment.
