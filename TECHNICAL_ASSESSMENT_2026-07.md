# CTAS SMS Application Technical Assessment

**Assessment date:** 16 July 2026  
**Scope:** Electron desktop application, local/LAN web application, Android Gateway V2, SQLite/JSON persistence, deployment assets, and documentation.  
**Assessment method:** Static code review, configuration/schema review, syntax validation, and SQLite integrity check. This is not a penetration test, load test, or formal security certification.

## Executive Summary

The CTAS SMS application is a capable functional prototype with meaningful operational features: station management, queued SMS sending, outbox retry, inbox synchronization, audit events, backups, mapping, and a dedicated Android SMS gateway. The Electron desktop application is the stronger implementation because it has SQLite storage, prepared SQL statements, WAL mode, basic delivery-state polling, and a context-isolated renderer.

It is **not ready for government operational deployment or commercial production in its present form**. The most urgent problem is that the system can issue safety-critical CTAS activation commands while relying on shared default credentials, a compiled/default gateway token, plaintext desktop PINs, and incomplete authorization. The LAN web implementation is especially unsuitable for live operations: any registered authenticated user can call command-sending, configuration, ADB, station, template, and user-management API routes because server-side role enforcement is absent.

### Readiness Scores

| Measure | Score | Assessment |
| --- | ---: | --- |
| Commercial readiness | **42 / 100** | Strong prototype UX and workflow, but insufficient security, testing, supportability, and multi-user architecture. |
| Government deployment readiness | **30 / 100** | Not appropriate for production CTAS activation until the Critical and High findings are resolved and independently validated. |
| Production readiness | **45 / 100** | Suitable only for supervised pilot/testing on a controlled workstation and isolated test gateway. |

The Electron desktop variant can become a secure single-workstation operational product with focused hardening. A multi-user/LAN or nationwide product requires a server-side redesign rather than incremental JSON-file changes.

## Evidence Collected

- `npm run check` passed for the Electron project.
- `npm run check` passed for `sms_web_app`.
- The active desktop SQLite database passed `PRAGMA integrity_check` with `ok`.
- No automated unit, integration, UI, load, or gateway simulation test suite was found.
- The active SQLite schema could not be read with the external CLI because the running application holds an active database lock. The source schema was reviewed instead.

## Critical Findings

### C-01: Shared default credentials and gateway token can authorize CTAS operations

**Risk:** Critical  
**Affected:** Desktop, web application, Android gateway, source/configuration/deployment material.

The gateway token is embedded as a default value in the desktop main process, web server, Android server constructor, root configuration, and web configuration. Default accounts and the default password/PIN are also present in source, documentation, and live user stores. Anyone with the installer/source/configuration or a known default account may be able to authenticate to the gateway or application.

Evidence includes [electron/main.js](/C:/Users/dandy/OneDrive/CTAS/sms_desktop/electron/main.js:65), [sms_web_app/server.js](/C:/Users/dandy/OneDrive/CTAS/sms_desktop/sms_web_app/server.js:29), [SmsGatewayServer.kt](/C:/Users/dandy/OneDrive/CTAS/sms_desktop/android_gateway_v2/app/src/main/java/com/tews/smsgateway/v2/SmsGatewayServer.kt:15), and [users.json](/C:/Users/dandy/OneDrive/CTAS/sms_desktop/sms_web_app/php_auth/users.json:1).

**Required action before any live operational use:**

1. Rotate every existing gateway token and all default user passwords immediately.
2. Remove secrets/default credentials from source, APK defaults, examples, and documentation.
3. Generate a unique 32-byte secret during provisioning, store it with OS-backed encryption, and require explicit device pairing.
4. Block first operational use until the default administrator password and gateway secret have been changed.
5. Use separate secrets per desktop, web server, Android gateway, and environment.

### C-02: The LAN web API has authentication but no server-side authorization

**Risk:** Critical  
**Affected:** `sms_web_app`.

All non-authentication endpoints require a session, but no route checks whether that session has the Admin or User role. Therefore an authenticated low-privilege user can call `POST /api/send-sms`, `POST /api/config`, ADB forwarding, station/template editing, backup, and user-management routes directly. The UI can hide controls, but this does not secure an HTTP API.

The route map begins at [server.js](/C:/Users/dandy/OneDrive/CTAS/sms_desktop/sms_web_app/server.js:877) and contains direct command/configuration/user routes without a role guard. Public registration is also available through `POST /api/auth/register`.

**Required action:** Stop LAN operational use until a centralized authorization middleware is in place. Define permissions such as `sms.activate`, `sms.send`, `stations.manage`, `templates.manage`, `gateway.manage`, `users.manage`, and `audit.view`. Enforce each permission on the server, derive the actor only from the server session, and remove `operator`/`actor` trust from client request bodies.

### C-03: Desktop activation authorization is not a secure identity system

**Risk:** Critical  
**Affected:** Electron desktop application.

Desktop users are stored with a plaintext `pin_code`, seeded with `1234`. The IPC request supplies the actor name and authorization looks up that supplied name. This provides workflow friction but is not a security boundary against a local user, database edit, renderer compromise, or a modified client.

Evidence: desktop schema and default PIN in [electron/main.js](/C:/Users/dandy/OneDrive/CTAS/sms_desktop/electron/main.js:578), actor extraction in [electron/main.js](/C:/Users/dandy/OneDrive/CTAS/sms_desktop/electron/main.js:2083), and PIN comparison in [electron/main.js](/C:/Users/dandy/OneDrive/CTAS/sms_desktop/electron/main.js:2258).

**Required action:** Replace PIN storage with Argon2id password hashes (or OS-integrated Windows/Active Directory sign-in). Keep an authenticated main-process session bound to the actual signed-in user. Enforce role/permission checks in every IPC handler from that session, not a renderer-provided name. For activation, add a short-lived reauthentication token and an optional two-person approval workflow.

### C-04: The web data store is not safe for concurrent or audited operational use

**Risk:** Critical for LAN/multi-user; High for a single-user test setup.

The web app stores stations, messages, audit events, and users in JSON files. It synchronously rewrites whole files without transactional atomic replacement, locking, integrity checks, foreign keys, or conflict control. User information is duplicated between `data/web-db.json` and `php_auth/users.json`; the Node server and PHP authentication implementation can diverge.

Evidence: [server.js](/C:/Users/dandy/OneDrive/CTAS/sms_desktop/sms_web_app/server.js:122), [server.js](/C:/Users/dandy/OneDrive/CTAS/sms_desktop/sms_web_app/server.js:176), and [server.js](/C:/Users/dandy/OneDrive/CTAS/sms_desktop/sms_web_app/server.js:246).

**Required action:** Do not scale the web version through JSON files. Move Phase 2 to PostgreSQL (recommended for multi-user/LAN) or SQLite with a single service and proper migrations for a single-site pilot. Keep one user table only. Make writes transactional, use optimistic concurrency/version fields where needed, and retain append-only audit events.

## High Findings

### H-01: Gateway communication uses HTTP bearer authentication with a long-lived shared secret

ADB forwarding reduces network exposure for the desktop flow, but the Android HTTP service itself has no transport encryption, mutual authentication, device certificate, pairing lifecycle, token rotation, or request replay protection. If later exposed beyond USB forwarding, it is unsafe for operational commands.

**Recommendation:** Keep the Android service reachable only through ADB/USB for the current model. For LAN/Wi-Fi gateways, use TLS, a device certificate or mutually authenticated pairing key, request timestamps/nonces, token rotation, and an explicit gateway allowlist.

### H-02: Android Gateway V2 is not a durable managed service

The gateway runs only while `MainActivity` is alive and calls `stop()` in `onDestroy`. Android may kill it under memory pressure, screen lock, or battery management. It has no foreground-service notification, boot recovery, watchdog, persistent health state, selected-SIM strategy, or telemetry upload.

Evidence: [MainActivity.kt](/C:/Users/dandy/OneDrive/CTAS/sms_desktop/android_gateway_v2/app/src/main/java/com/tews/smsgateway/v2/MainActivity.kt:14).

**Recommendation:** Use a foreground service with a persistent notification, controlled auto-start after boot, battery optimization guidance, a health heartbeat, per-SIM selection, and a diagnostic export. Do not claim final delivery from `RESULT_OK`; it confirms Android accepted the send request, not that the station handset received the SMS.

### H-03: SQLite schema lacks relational integrity and critical indexes

The desktop schema has no foreign keys between messages/users/stations, no unique rule for `sms_inbox.gateway_message_id`, no unique station-phone constraint, and no indexes for dominant lookups and paginated logs. Most relationships are stored as text snapshots. Application-level de-duplication helps, but it cannot enforce integrity under all failure paths.

Evidence: [electron/main.js](/C:/Users/dandy/OneDrive/CTAS/sms_desktop/electron/main.js:497).

**Recommendation:** add schema migrations for explicit constraints and indexes. At minimum:

```sql
CREATE UNIQUE INDEX IF NOT EXISTS uq_stations_phone
  ON stations(phone) WHERE phone <> '';
CREATE UNIQUE INDEX IF NOT EXISTS uq_sms_inbox_gateway_message
  ON sms_inbox(gateway_message_id) WHERE gateway_message_id <> '';
CREATE INDEX IF NOT EXISTS ix_sms_logs_created_at ON sms_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS ix_sms_logs_recipient_created ON sms_logs(recipient, created_at DESC);
CREATE INDEX IF NOT EXISTS ix_sms_outbox_status_created ON sms_outbox(status, created_at);
CREATE INDEX IF NOT EXISTS ix_sms_inbox_sender_received ON sms_inbox(sender, received_at DESC);
CREATE INDEX IF NOT EXISTS ix_audit_events_created_at ON audit_events(created_at DESC);
```

Before adding a unique station-phone index, migrate and resolve existing duplicate numbers deliberately; some sites may intentionally share a modem and need a `station_phone_assignments` table instead.

### H-04: No immutable, tamper-evident audit trail or retention policy

Audit records are useful but stored in the same writable local database/JSON file as application data. An administrator or local machine user can delete/alter them. The web audit array is capped at 1,000 entries, so historic evidence is silently discarded.

**Recommendation:** Keep append-only audit records with before/after metadata, correlation ID, authenticated actor ID, device ID, and UTC timestamp. Export/forward signed audit batches to protected central storage daily. Implement retention (for example, 7 years or the governing agency policy) and legal hold. Do not permit routine users to delete audit events.

### H-05: No server-side CSRF, secure-cookie, or production HTTP protections in LAN mode

The web session cookie is `HttpOnly` and `SameSite=Lax`, which is a good start, but it lacks `Secure`, CSRF tokens/origin validation, security headers, rate limiting by source IP, body-size limits, and an absolute session lifetime. The server itself warns that LAN mode needs hardening.

**Recommendation:** Deploy behind HTTPS with HSTS and a reverse proxy; add CSRF tokens or strict origin validation for state-changing endpoints; set `Secure` cookies under TLS; enforce Content-Security-Policy, `X-Content-Type-Options`, `Referrer-Policy`, and clickjacking protection; add IP/user rate limits and request-size limits.

### H-06: Delivery terminology and state management can mislead operations

The Android `SmsSentReceiver` reports `Sent` when the carrier send action succeeds. This is not a handset/station delivery receipt. The application can later reconcile failures, but the semantics need to distinguish `Queued`, `Accepted by Android`, `Submitted to network`, `Delivery unknown`, `Delivered` (only when carrier receipt exists), `Failed`, and `Cancelled`.

Evidence: [SmsSentReceiver.kt](/C:/Users/dandy/OneDrive/CTAS/sms_desktop/android_gateway_v2/app/src/main/java/com/tews/smsgateway/v2/SmsSentReceiver.kt:17) and [electron/main.js](/C:/Users/dandy/OneDrive/CTAS/sms_desktop/electron/main.js:1378).

**Recommendation:** model each attempt separately and never equate Android acceptance with station delivery. Show operators an unambiguous state label and reason.

## Medium Findings

### M-01: Time handling is inconsistent

SQLite `CURRENT_TIMESTAMP` is UTC while the application also writes local date strings in `YYYY-MM-DD HH:mm:ss` format. Without offset or UTC convention, nationwide audit correlation and incident reports can become ambiguous.

**Recommendation:** store all event timestamps as UTC ISO-8601 (`YYYY-MM-DDTHH:mm:ss.SSSZ`) or integer epoch milliseconds. Store `created_at_utc`, display in the operator’s configured timezone, and record the timezone in exported reports.

### M-02: Main-process synchronous database and file work can reduce UI responsiveness

Electron uses `DatabaseSync`, synchronous file writes, workbook parsing, backup copies, and sequential bulk sends in the main process. This is reasonable for a small pilot but risks UI stalls as station data, inbox history, or bulk sends grow.

**Recommendation:** retain the current small-scope approach for desktop v1 but move long-running work to a worker thread/job queue. Batch database work in transactions and return progress events. For a web/enterprise version, run queue processing in a durable service worker.

### M-03: No schema version ledger or reversible migration system

Schema evolution relies on `CREATE TABLE IF NOT EXISTS` and ad-hoc `ALTER TABLE ADD COLUMN`. It cannot tell which migration has run, validate state consistently, or roll back a bad deployment.

**Recommendation:** add a `schema_migrations(version, applied_at_utc, checksum)` table and numbered migration files. Back up before migration, validate after migration, and support a documented rollback path.

### M-04: Backups are manual and restoration is only partially operationalized

The desktop app has useful manual backup/restore, but no scheduling, retention, encrypted backup, restore verification, or disaster-recovery drill. Web restore is explicitly not implemented.

**Recommendation:** schedule encrypted daily backups and retain multiple restore points; verify a test restore monthly; store a protected off-device copy; include application version/schema version with every backup.

### M-05: Documentation and runtime configuration drift

The web app has been moved to port 8088, but the README still documents port 3000. Documentation also describes a Phase 1/2 state while the code already supports LAN startup. This creates deployment errors.

**Recommendation:** generate versioned release notes from the same deployment configuration, maintain one canonical environment template, and run a documentation validation checklist per release.

### M-06: Tests are absent

Syntax checks pass, but no test files were found. The highest-risk workflow—activation, authentication, queue state changes, duplicate inbox reconciliation, and gateway failure handling—has no regression safety net.

**Recommendation:** add unit tests for parsing/validation/state transitions, integration tests against a temporary SQLite database and fake gateway, UI smoke tests using Playwright, and failure/load scenarios before every release.

## Low Findings and Maintainability Opportunities

- `app.js`, `sms_web_app/public/app.js`, and related HTML/CSS are duplicated rather than sharing a versioned UI package. Fixes can drift between desktop and web.
- `php_auth` duplicates the Node authentication implementation but is not the active runtime path. Remove it or make PHP the single supported authentication service; do not keep both.
- Large modules combine configuration, persistence, gateway communication, import parsing, authorization, report generation, and IPC/API routing. Split into `config`, `repositories`, `services`, `gateway`, `auth`, `jobs`, `audit`, and `presentation` modules.
- Logging is mostly console output plus business audit rows. There is no structured application log, error correlation, rotation, redaction, or support bundle.
- Dependency versions use ranges and no SBOM, vulnerability scan, license review, or signed release process is evident.

## Architecture Assessment

### Current State

The desktop design is a practical Electron main-process application with a renderer UI, preload bridge, SQLite database, ADB client, and Android HTTP gateway. It is not a formal MVC/MVVM design; the main process is a large service/repository/controller combined and the renderer contains substantial UI/domain logic.

The web design replicates much of that UI but implements an independent Node server, JSON persistence, and duplicated credential stores. This creates divergent behavior and a high maintenance burden.

### Target Architecture

For the next major version, use a single authoritative backend and treat desktop/web clients as separate presentations:

```text
Desktop client / Web client
          |
          v
Authenticated CTAS Operations API
  - RBAC and approval workflow
  - station/template services
  - SMS job queue and audit service
          |
          +-------------------+
          |                   |
          v                   v
PostgreSQL                Gateway coordinator
  - migrations             - device identity
  - audit history          - health/reconnect
  - reports                - retry/failover
                              |
                              v
                       Android gateway(s)
```

For a single offline field workstation, retain SQLite but apply the same logical boundaries: repositories, an SMS job processor, an authentication session service, encrypted configuration, migration files, and immutable exportable audit logs.

## Recommended Data Model / ERD

```text
users --< user_roles >-- roles --< role_permissions >-- permissions
users --< sessions
stations --< station_phone_assignments
stations --< station_commands
sms_batches --< sms_messages --< sms_attempts
sms_messages --< delivery_receipts
gateway_devices --< gateway_health_events
incoming_sms --? stations
audit_events (append-only; references actor, target entity, correlation ID)
```

Key design rules:

- `sms_batches` represents one operator action; `sms_messages` represents one recipient command; `sms_attempts` preserves every retry.
- Snapshot the station name, command, recipient, authenticated actor ID, command mode, and approval evidence at send time so history remains reliable after station edits.
- Use a unique external gateway ID per incoming SMS and per delivery event; do not infer uniqueness only from message text/time.
- Use foreign keys for controlled entities and a separate archive table/object store for old logs rather than deleting operational history.

## Security Control Baseline

1. Enforce unique per-environment secrets and remove defaults.
2. Use Argon2id password hashing, minimum 12 characters, breach-password screening, password reset tokens, and MFA for Admin/activation roles.
3. Replace broad roles with permissions; use least privilege and server-side enforcement.
4. Require step-up reauthentication for activation and gateway/configuration changes.
5. Add two-person approval for production CTAS activation where operational policy permits.
6. Encrypt local configuration and backups using Windows DPAPI for desktop; protect server secrets with a dedicated secret store for web deployment.
7. Sign the Windows installer and Android release APK; verify update package signatures.
8. Use HTTPS/TLS for LAN access and mTLS/device pairing for network gateways.
9. Add account/IP rate limiting, lockout, login history, alerting, and central audit export.
10. Define and test an incident response procedure for suspected unauthorized activation.

## Performance and Scalability Assessment

For 100-300 stations and a few thousand SMS/day, the desktop SQLite model can work on one controlled workstation if indexes, job processing, and scheduled archive/backups are added. The largest current bottlenecks are synchronous main-process work, sequential sends, lack of pagination/retention at the storage layer, and an Android gateway backed by preference files.

For regional/national deployment, the web JSON store and one-phone gateway are not scalable. Introduce PostgreSQL, a persistent queue, multiple gateway records with health/rate limits, per-message idempotency keys, and an API service that can run as a Windows service or container. A gateway failover policy should select a healthy device based on SIM/network/queue depth and preserve the original message idempotency key.

## UI/UX Assessment

The application has already achieved a strong operational UI: clear station search, map selection, inbox/outbox, delivery progress, and safety prompts. Improvements required for professional operations are mainly safety and accessibility oriented:

- use a persistent command state banner with the authenticated Watchstander, gateway, and time source;
- distinguish *accepted by gateway* from *sent* and *delivered* with consistent status colors/text;
- make high-impact activation visually distinct and require clear confirmation/approval context;
- add keyboard navigation, visible focus states, screen-reader labels, contrast checks, and reduced-motion support;
- provide non-blocking job progress and a recoverable operation center instead of modal-only progress;
- show data freshness for station data, gateway health, and inbox sync.

## Deployment and Operations

### Before the next operational pilot

1. Rotate all credentials/secrets and remove defaults.
2. Disable LAN mode and public registration until RBAC/HTTPS are implemented.
3. Build a signed Android release APK and signed Windows installer.
4. Add database migration versioning and verified backup/restore drills.
5. Add test gateway simulation and a release checklist.
6. Capture a software bill of materials, dependency vulnerability scan, release notes, and rollback plan.

### Required documentation additions

- Administrator guide: accounts, role provisioning, secret rotation, gateway pairing, backups, recovery, and audit review.
- Database schema and migration guide.
- API specification (OpenAPI) for the gateway and future operations service.
- Threat model and security operations guide.
- Change log, version policy, release notes, and known limitations.
- Test plan and acceptance record for CTAS activation scenarios.

## Prioritized Roadmap

### Phase 0: Containment (1-2 days)

1. Rotate the gateway token and every default password/PIN.
2. Remove or disable public web registration and LAN access for operational use.
3. Make the desktop first-run flow force credential/secret replacement.
4. Label Android `Sent` as `Accepted by Android` until a genuine delivery receipt exists.
5. Back up the live database and record the application/gateway versions.

### Phase 1: Safety and Identity (1-2 weeks)

1. Implement hashed credentials and a main-process authenticated session for desktop.
2. Implement server-side RBAC middleware for web endpoints.
3. Add activation step-up authentication, rate limits, lockouts, and tamper-evident audit exports.
4. Add tests covering authorization, activation, queue transitions, duplicate messages, and gateway disconnects.
5. Add structured logs with rotation/redaction and support-bundle export.

### Phase 2: Data and Reliability (2-4 weeks)

1. Add SQLite migrations, indexes, constraints, and normalized SMS batch/message/attempt tables.
2. Implement scheduled encrypted backups, restore verification, and archive retention.
3. Move long-running import/send/status work to a durable job worker.
4. Convert Android gateway to a foreground managed service with boot recovery and health telemetry.
5. Add a gateway simulator and fault-injection tests.

### Phase 3: Enterprise Web Operations (4-8 weeks)

1. Replace JSON persistence with PostgreSQL and one user/role/audit data model.
2. Deploy an HTTPS API behind a reverse proxy with monitoring, metrics, and alerting.
3. Add multi-gateway registration, device pairing, health-based routing, and controlled failover.
4. Add two-person approval and incident/reporting workflow for activation commands.
5. Conduct an independent security review and operator acceptance test before production use.

## Final Conclusion

The project has a solid functional foundation and is well beyond a visual mock-up. The priority now is not additional features; it is reducing the safety/security gap between a useful prototype and an accountable operational system. Treat the Electron application as a controlled pilot only. Treat the LAN web application as a development preview until its identity, authorization, data-store, TLS, and audit controls are rebuilt around a real operations backend.
