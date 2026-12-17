# TEWS SMS Gateway V2

Android gateway compatible with the existing SMS desktop app.

## Compatibility

- `GET /health`
- `POST /send-sms`
- `GET /received-sms`
- `POST /received-sms/mark-read`
- Default port: `8080`
- Default token: `TEWS_SECRET_123`

The desktop app still supports the old gateway. Use **Settings > Gateway Type**:

- `Legacy Gateway` for the current APK
- `Gateway V2 with Inbox` for this gateway

Only one gateway app should be running on port `8080` at a time.
