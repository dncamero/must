# CTAS SMS Desktop Deployment Guide

## Desktop Build

Run these from the `sms_desktop` folder:

```powershell
npm install
npm run check
npm run dist
```

Build outputs are created in:

```text
dist\
```

Expected Windows outputs:

- `CTAS SMS Desktop-1.0.0-x64-Setup.exe`
- `CTAS SMS Desktop-1.0.0-x64-Portable.exe`

## First Run Checklist

1. Install Android platform tools are bundled with the desktop app.
2. Connect the Android gateway phone by USB.
3. Enable USB debugging and authorize the PC.
4. Start the Android Gateway app on the phone.
5. Open desktop app.
6. Go to **Settings**.
7. Select Gateway Type:
   - `Legacy Gateway` for the original APK
   - `Gateway V2 with Inbox` for Gateway V2
8. Change the default security token before operational deployment.
9. Click **Save Settings**.
10. Click **Start Port Forwarding**.
11. Click **Test SMS Gateway**.
12. Open **Diagnostics** and confirm ADB, Gateway, Inbox, and Outbox status.

## Android Gateway V2

Debug APK location after Android Studio/Gradle build:

```text
android_gateway_v2\app\build\intermediates\apk\debug\app-debug.apk
```

Current debug APK has been generated in that folder. For clean command-line builds, make sure `JAVA_HOME` points to a JDK installation.

For deployment, build a signed release APK in Android Studio:

```text
Build > Generate Signed App Bundle / APK
```

Gateway V2 supports:

- `GET /health`
- `POST /send-sms`
- `GET /sms-status`
- `GET /received-sms`
- `POST /received-sms/mark-read`

## Production Notes

- Keep only one gateway app running on Android port `8080`.
- Use Gateway V2 if Inbox/reply monitoring is required.
- Create a database backup before station/template imports.
- Store the installer, Gateway APK, and the selected security token in the deployment handover package.
- The app database is stored under `%APPDATA%\tews-sms-desktop\sms_desktop.db`.
