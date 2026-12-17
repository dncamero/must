# CTAS SMS Web App

This is a separate web-based implementation folder for the CTAS SMS application.
It does not modify or replace the existing Electron desktop app.

## Project Goal

Convert the CTAS SMS Desktop workflow into a browser-accessible local web application.

- Phase 1: localhost-only web app
- Phase 2: LAN-accessible web app with additional security hardening

## Folder Structure

```text
sms_web_app/
  server.js                  Local Node.js web server and API
  package.json               Web app scripts
  start-web-localhost.bat    Phase 1 launcher
  start-web-lan.bat          Phase 2 LAN launcher
  config.json                Initial gateway settings
  contacts_provinces.xlsx    Station source workbook copy
  data/                      Web app local data and backups
  public/
    index.html               Web UI copy
    app.js                   UI logic copy
    web-api.js               Browser fetch adapter for window.tews
    styles.css               Web UI styles
    assets/                  Icons, map files, station seed
    vendor/leaflet/          Leaflet map library
  platform-tools/            Bundled adb.exe and Android platform tools
```

## Phase 1: Localhost Mode

Use this first. It only listens on the same PC.

```powershell
cd C:\Users\dandy\OneDrive\CTAS\sms_desktop\sms_web_app
npm start
```

or double-click:

```text
start-web-localhost.bat
```

Then open:

```text
http://127.0.0.1:3000
```

Default login accounts:

```text
Username: admin          Password: 1234
Username: watchstander   Password: 1234
Username: viewer         Password: 1234
```

Change the default passwords before operational use. New users can register from the login page.

## Phase 2: LAN Mode

Use this only after Phase 1 is stable.

```powershell
cd C:\Users\dandy\OneDrive\CTAS\sms_desktop\sms_web_app
npm run start:lan
```

or double-click:

```text
start-web-lan.bat
```

Then other PCs on the same network can access:

```text
http://SERVER-PC-IP:3000
```

Before operations use, Phase 2 should add or review:

- stronger role-based permissions
- CSRF protection for write actions
- LAN firewall allow rule for the selected port
- audit review for remote browser clients
- optional HTTPS reverse proxy

## Current Phase 1 Implementation

The web project includes a standalone Node.js API with local JSON-backed data:

- Dashboard status
- Gateway checks
- ADB forwarding
- Send SMS through Android gateway
- Stations loaded from bundled station seed
- Inbox sync through Gateway V2 `/received-sms`
- Outbox retry/cancel/delete
- SMS logs
- Templates
- User/PIN basics
- Settings
- Backup JSON database
- Username/password login session with Logout button
- Registration page backed by `data/web-db.json`

## Android Gateway Requirement

The Android phone gateway must still be connected to the server PC.

Recommended settings:

```text
Gateway Host: 127.0.0.1
Desktop Port: 8787
Android Port: 8080
Gateway Type: Gateway V2 with Inbox
```

The backend uses ADB port forwarding, same concept as the desktop app.

## Validation

Run:

```powershell
npm run check
```

## Important Notes

- This folder is intentionally separate from the working Electron desktop app.
- The first web version stores data in `data/web-db.json`.
- This is suitable for Phase 1 testing and Phase 2 planning.
- If `EADDRINUSE` appears, the web app is already running on the selected port. Open `http://127.0.0.1:3000` or stop the existing Node.js process before starting another copy.
- For production LAN use, review security settings before exposing it to other PCs.
