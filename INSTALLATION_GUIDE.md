# CTAS SMS Desktop Installation Guide

## Files Needed

Desktop installer:

```text
dist\CTAS SMS Desktop-1.0.0-x64-Setup.exe
```

Optional portable desktop app:

```text
dist\CTAS SMS Desktop-1.0.0-x64-Portable.exe
```

Android Gateway V2 APK:

```text
android_gateway_v2\app\build\intermediates\apk\debug\app-debug.apk
```

## 1. Install the Desktop App

1. Run:

   ```text
   CTAS SMS Desktop-1.0.0-x64-Setup.exe
   ```

2. Follow the installer prompts.
3. Launch **CTAS SMS Desktop** from the desktop shortcut or Start Menu.

If you do not want to install, run the portable file instead:

```text
CTAS SMS Desktop-1.0.0-x64-Portable.exe
```

## 2. Install Android Gateway V2 on the Phone

1. Copy this APK to the Android phone:

   ```text
   android_gateway_v2\app\build\intermediates\apk\debug\app-debug.apk
   ```

2. Install the APK.
3. Allow required permissions:
   - Send SMS
   - Receive SMS
   - Read SMS
4. Open **TEWS SMS Gateway V2**.
5. Tap **Start Gateway V2**.

Only one gateway app should run at a time. If using Gateway V2, stop the old/legacy gateway app.

## 3. Enable USB Debugging

On the Android phone:

1. Open **Settings**.
2. Go to **About phone**.
3. Tap **Build number** seven times to enable Developer Options.
4. Go to **Developer Options**.
5. Enable **USB debugging**.
6. Connect the phone to the PC using USB.
7. When prompted on the phone, tap **Allow USB debugging**.

## 4. Configure CTAS SMS Desktop

1. Open **CTAS SMS Desktop**.
2. Go to **Settings**.
3. Set **Gateway Type**:
   - `Gateway V2 with Inbox` if using Gateway V2
   - `Legacy Gateway` if using the old APK
4. Confirm:

   ```text
   Desktop Port: 8787
   Android Port: 8080
   Gateway Host: 127.0.0.1
   ```

5. Set the **Security Token** to match the Android gateway token.
6. Click **Save Settings**.
7. Click **Start Port Forwarding**.
8. Click **Test SMS Gateway**.

Expected result:

```text
Android gateway is reachable.
```

## 5. Verify the System

Open **Diagnostics** and confirm:

- ADB: Ready
- Gateway: Ready
- Inbox count is visible
- Outbox count is visible
- Gateway Type is correct

Open **Dashboard** and confirm:

- Phone: Connected
- SIM/Gateway: Ready
- Battery shows the phone battery
- Recent SMS Logs are visible

## 6. Sending SMS

1. Go to **Activate CTAS**.
2. Search saved station or province.
3. Click **Add Recipient**.
4. Select a message template.
5. Review the message.
6. Click **Send**.

Sent messages go to:

- **SMS Logs** if successfully accepted by gateway
- **Outbox** if failed or pending

## 7. Receiving Replies

1. Make sure Gateway Type is **Gateway V2 with Inbox**.
2. Make sure Gateway V2 is running on the phone.
3. Open **Inbox**.
4. Click **Sync Inbox**.

Replies from saved station numbers will be matched to station names when possible.

## Troubleshooting

### ADB not detected

Check:

- USB cable is connected.
- USB debugging is enabled.
- Phone authorization prompt was accepted.
- Try another USB port or cable.

Then click:

```text
Settings > Test ADB Connection
```

### Gateway not reachable

Check:

- Android Gateway app is open.
- Gateway is started.
- Only one gateway app is running.
- Ports are correct:

```text
Desktop Port: 8787
Android Port: 8080
```

Then click:

```text
Settings > Start Port Forwarding
Settings > Test SMS Gateway
```

### Inbox does not receive replies

Check:

- Gateway Type is `Gateway V2 with Inbox`.
- Android Gateway V2 has SMS permissions.
- Gateway V2 is running.
- Click **Sync Inbox**.

### Messages stay in Outbox

Check:

- Gateway is reachable.
- SIM has signal/load.
- Recipient number is valid.
- Retry from **Outbox**.

## Data Location

The desktop database is stored here:

```text
%APPDATA%\tews-sms-desktop\sms_desktop.db
```

Backups are stored here:

```text
%APPDATA%\tews-sms-desktop\backups
```

Use **Settings > Backup Database** before major changes or station imports.
