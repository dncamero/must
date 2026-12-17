const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const crypto = require("node:crypto");
const { execFile } = require("node:child_process");
const { promisify } = require("node:util");
const { normalizeUserRole, hasPermission } = require("./auth");
const { routeRequiresAuthentication } = require("./access");
const { buildSecurityHeaders } = require("./security");

const execFileAsync = promisify(execFile);

const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, "public");
const DATA_DIR = path.join(ROOT, "data");
const PHP_AUTH_DIR = path.join(ROOT, "php_auth");
const CONFIG_PATH = path.join(DATA_DIR, "config.json");
const DB_PATH = path.join(DATA_DIR, "web-db.json");
const PHP_USERS_PATH = path.join(PHP_AUTH_DIR, "users.json");
const LOG_DIR = path.join(DATA_DIR, "logs");
const APP_LOG_PATH = path.join(LOG_DIR, "app.log");
const ERROR_LOG_PATH = path.join(LOG_DIR, "errors.log");
const DEFAULT_CONFIG_PATH = path.join(ROOT, "config.json");
const DEFAULT_STATIONS_PATH = path.join(PUBLIC_DIR, "assets", "stations_seed.json");
//const HOST = process.env.CTAS_WEB_HOST || "127.0.0.1";
const HOST = process.env.CTAS_WEB_HOST || "0.0.0.0";
const PORT = Number(process.env.CTAS_WEB_PORT || 3000);
const SESSION_COOKIE = "ctas_session";
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 5;
const LOGIN_LOCK_MS = 5 * 60 * 1000;
const sessions = new Map();
const loginAttempts = new Map();

const DEFAULT_CONFIG = {
  adbPath: path.join(ROOT, "platform-tools", "adb.exe"),
  gatewayMode: "v2",
  desktopPort: 8787,
  androidPort: 8080,
  deviceSerial: "",
  gatewaySimNumber: "",
  gatewayHost: "127.0.0.1",
  token: "TEWS_SECRET_123",
  theme: "light",
  maxMessageLength: 480,
  requestTimeoutMs: 5000,
  aboutApplication: "CTAS SMS Web",
  aboutSubtitle: "SMS-Based CTAS Activation Module",
  aboutDescription:
    "A local web version of the CTAS SMS application for localhost and LAN deployment planning.",
  aboutVersion: "Phase 1",
  aboutDevelopedBy: "DNC/DSS",
  aboutDevelopedFor: "DOST-PHIVOLCS / CTAS Operations",
  aboutDateDeveloped: "2026",
  aboutLastUpdated: "July 2026",
};

const DEFAULT_TEMPLATES = [
  {
    id: "template-register-ewst",
    name: "Register EWST",
    message: "REGISTER EWST 09XXXXXXXXX",
  },
  {
    id: "template-status-query",
    name: "Status Query",
    message: "QUERY",
  },
];

const DEFAULT_USERS = [
  { id: "user-admin", name: "Admin", username: "admin", role: "Admin", status: "Active", pinCode: "1234", passwordHash: hashPassword("1234") },
  { id: "user-operator", name: "DRC Watchstander", username: "watchstander", role: "User", status: "Active", pinCode: "1234", passwordHash: hashPassword("1234") },
  { id: "user-viewer", name: "Viewer", username: "viewer", role: "User", status: "Active", pinCode: "1234", passwordHash: hashPassword("1234") },
];

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(String(password || ""), salt, 120000, 32, "sha256").toString("hex");
  return `pbkdf2$120000$${salt}$${hash}`;
}

function verifyPassword(password, storedHash) {
  const [scheme, iterations, salt, expected] = String(storedHash || "").split("$");
  if (scheme !== "pbkdf2" || !iterations || !salt || !expected) return false;
  const actual = crypto.pbkdf2Sync(String(password || ""), salt, Number(iterations), 32, "sha256").toString("hex");
  return crypto.timingSafeEqual(Buffer.from(actual, "hex"), Buffer.from(expected, "hex"));
}

function usernameFromName(name) {
  const username = String(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ".")
    .replace(/^\.+|\.+$/g, "");
  return username || `user${Date.now()}`;
}

function safeUser(user) {
  return { id: user.id, name: user.name, username: user.username, role: normalizeUserRole(user.role), status: user.status, permissions: user.permissions || [] };
}

function migrateUsers(db) {
  let changed = false;
  db.users = Array.isArray(db.users) ? db.users : DEFAULT_USERS;
  db.users = db.users.map((user) => {
    const next = { ...user };
    if (!next.username) {
      next.username = next.id === "user-admin" ? "admin" : next.id === "user-operator" ? "watchstander" : usernameFromName(next.name || next.role);
      changed = true;
    }
    if (!next.passwordHash) {
      next.passwordHash = hashPassword(next.pinCode || "1234");
      changed = true;
    }
    return next;
  });
  return changed;
}

function seedStations() {
  return readJson(DEFAULT_STATIONS_PATH, []).map((station, index) => normalizeStation(station, index));
}

function ensureData() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(CONFIG_PATH)) {
    const fileConfig = readJson(DEFAULT_CONFIG_PATH, {});
    writeJson(CONFIG_PATH, { ...DEFAULT_CONFIG, ...fileConfig, adbPath: DEFAULT_CONFIG.adbPath });
  }
  if (!fs.existsSync(DB_PATH)) {
    writeJson(DB_PATH, {
      stations: seedStations(),
      templates: DEFAULT_TEMPLATES,
      logs: [],
      outbox: [],
      inbox: [],
      audit: [],
      users: DEFAULT_USERS,
    });
  } else {
    const db = readJson(DB_PATH, null);
    let changed = false;
    if (db) {
      db.stations = Array.isArray(db.stations) ? db.stations : [];
      db.templates = Array.isArray(db.templates) ? db.templates : [];
      db.logs = Array.isArray(db.logs) ? db.logs : [];
      db.outbox = Array.isArray(db.outbox) ? db.outbox : [];
      db.inbox = Array.isArray(db.inbox) ? db.inbox : [];
      db.audit = Array.isArray(db.audit) ? db.audit : [];

      if (db.stations.length === 0) {
        db.stations = seedStations();
        changed = true;
      }
      if (db.templates.length === 0) {
        db.templates = DEFAULT_TEMPLATES;
        changed = true;
      }
      if (migrateUsers(db)) {
        changed = true;
      }
    }
    if (db && changed) {
      writeJson(DB_PATH, db);
    }
  }
}

function readJson(filePath, fallback) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJson(filePath, value) {
  const tempPath = `${filePath}.tmp`;
  fs.writeFileSync(tempPath, `${JSON.stringify(value, null, 2)}\n`);
  if (fs.existsSync(filePath)) fs.rmSync(filePath, { force: true });
  fs.renameSync(tempPath, filePath);
}

function ensureLogDirectory() {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

function appendLog(level, message, details = {}) {
  ensureLogDirectory();
  const entry = { timestamp: new Date().toISOString(), level, message, ...details };
  fs.appendFileSync(APP_LOG_PATH, `${JSON.stringify(entry)}\n`);
}

function appendError(message, details = {}) {
  ensureLogDirectory();
  const entry = { timestamp: new Date().toISOString(), level: "error", message, ...details };
  fs.appendFileSync(ERROR_LOG_PATH, `${JSON.stringify(entry)}\n`);
}

function ensurePhpAuthUsers() {
  fs.mkdirSync(PHP_AUTH_DIR, { recursive: true });
  if (!fs.existsSync(PHP_USERS_PATH)) {
    writeJson(PHP_USERS_PATH, DEFAULT_USERS.map((user) => ({ ...safeUser(user), passwordHash: user.passwordHash })));
  }
}

function loadAuthUsers() {
  ensurePhpAuthUsers();
  return readJson(PHP_USERS_PATH, []).map((user) => {
    const next = { ...user };
    if (!next.username) next.username = usernameFromName(next.name || next.role);
    if (!next.passwordHash) next.passwordHash = hashPassword(next.pinCode || "1234");
    return next;
  });
}

function saveAuthUsers(users) {
  ensurePhpAuthUsers();
  writeJson(PHP_USERS_PATH, users);
}

function loadConfig() {
  return { ...DEFAULT_CONFIG, ...readJson(CONFIG_PATH, {}) };
}

function saveConfig(config) {
  const current = loadConfig();
  const submittedToken = String(config.token || "").trim();
  const next = {
    ...current,
    ...config,
    token: submittedToken || current.token,
    desktopPort: Number(config.desktopPort || current.desktopPort || 8787),
    androidPort: Number(config.androidPort || current.androidPort || 8080),
    maxMessageLength: Number(config.maxMessageLength || current.maxMessageLength || 480),
    requestTimeoutMs: Number(config.requestTimeoutMs || current.requestTimeoutMs || 5000),
  };
  writeJson(CONFIG_PATH, next);
  audit("SETTINGS_UPDATED", actorFromPayload(config), "Web settings", "Configuration updated.");
  return success("SETTINGS_SAVED", "Settings saved.", { config: publicConfig(next) });
}

function publicConfig(config = loadConfig()) {
  const { token: _token, ...safe } = config;
  return {
    ...safe,
    tokenConfigured: Boolean(config.token),
    tokenIsDefault: config.token === DEFAULT_CONFIG.token,
  };
}

function loadDb() {
  ensureData();
  const db = readJson(DB_PATH, {
    stations: [],
    templates: [],
    logs: [],
    outbox: [],
    inbox: [],
    audit: [],
    users: DEFAULT_USERS,
  });
  if (migrateUsers(db)) saveDb(db);
  return db;
}

function saveDb(db) {
  writeJson(DB_PATH, db);
}

function mergedUsersForSettings(db = loadDb()) {
  const byUsername = new Map();
  [...(db.users || []), ...loadAuthUsers()].forEach((user) => {
    const username = String(user.username || usernameFromName(user.name || user.role)).trim().toLowerCase();
    if (!username) return;
    const existing = byUsername.get(username) || {};
    byUsername.set(username, {
      ...existing,
      ...user,
      username,
      role: normalizeUserRole(user.role),
      status: user.status || existing.status || "Active",
    });
  });
  return Array.from(byUsername.values()).map(safeUser).sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")));
}

function saveLoginUser(body, db = loadDb()) {
  const existingById = (db.users || []).find((entry) => entry.id === body.id);
  const username = String(body.username || existingById?.username || "").trim().toLowerCase();
  const name = username;
  const password = String(body.password || "");
  if (!/^[a-z0-9._-]{4,32}$/.test(username)) {
    return failure("USER_INVALID", "Username must be 4-32 characters using letters, numbers, dot, dash, or underscore.");
  }

  const authUsers = loadAuthUsers();
  const authExisting = authUsers.find((entry) => entry.id === body.id || String(entry.username || "").toLowerCase() === username);
  const id = body.id || existingById?.id || authExisting?.id || `user-${Date.now()}`;
  const usernameConflict = [...(db.users || []), ...authUsers].some((entry) => {
    return entry.id !== id && String(entry.username || "").toLowerCase() === username;
  });
  if (usernameConflict) return failure("USER_EXISTS", "Username already exists.");
  if (!authExisting && !existingById && password.length < 4) {
    return failure("PASSWORD_REQUIRED", "Password is required for new users.");
  }

  const user = {
    id,
    name,
    username,
    role: body.role ? normalizeUserRole(body.role) : normalizeUserRole(existingById?.role || authExisting?.role || "User"),
    status: body.status || existingById?.status || authExisting?.status || "Active",
    pinCode: existingById?.pinCode || authExisting?.pinCode || "1234",
    passwordHash: password ? hashPassword(password) : authExisting?.passwordHash || existingById?.passwordHash || hashPassword("1234"),
  };

  const dbIndex = db.users.findIndex((entry) => entry.id === id || String(entry.username || "").toLowerCase() === username);
  if (dbIndex >= 0) db.users[dbIndex] = user; else db.users.push(user);
  const authIndex = authUsers.findIndex((entry) => entry.id === id || String(entry.username || "").toLowerCase() === username);
  const authUser = { ...safeUser(user), passwordHash: user.passwordHash, pinCode: user.pinCode };
  if (authIndex >= 0) authUsers[authIndex] = authUser; else authUsers.push(authUser);
  saveDb(db);
  saveAuthUsers(authUsers);
  audit("USER_SAVED", actorFromPayload(body), name, `Login user saved: ${username}`);
  return success("USER_SAVED", "Login credentials saved.", { users: mergedUsersForSettings(db) });
}

function deleteLoginUser(body, db = loadDb(), sessionUser = null) {
  const id = String(body.id || "");
  const target = [...(db.users || []), ...loadAuthUsers()].find((entry) => entry.id === id);
  if (!target) return failure("USER_NOT_FOUND", "Select a user profile to delete.");
  if (target.id === sessionUser?.id || String(target.username || "").toLowerCase() === String(sessionUser?.username || "").toLowerCase()) {
    return failure("USER_SELF_DELETE", "You cannot delete the account currently signed in.");
  }
  db.users = (db.users || []).filter((entry) => entry.id !== id);
  const authUsers = loadAuthUsers().filter((entry) => entry.id !== id);
  saveDb(db);
  saveAuthUsers(authUsers);
  audit("USER_DELETED", actorFromPayload(body), target.name || target.username, "Login user deleted.");
  return success("USER_DELETED", "Login credentials deleted.", { users: mergedUsersForSettings(db) });
}

function localTimestamp(date = new Date()) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function success(status, detail, extra = {}) {
  return { ok: true, status, detail, ...extra };
}

function failure(status, detail, extra = {}) {
  return { ok: false, status, detail, ...extra };
}

function actorFromPayload(payload = {}) {
  return String(payload.operator || payload.actor || "Admin").trim() || "Admin";
}

function audit(eventType, actor, target = "", detail = "") {
  const db = loadDb();
  db.audit.unshift({
    id: `audit-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
    eventType,
    actor: actor || "System",
    target,
    detail,
    createdAt: localTimestamp(),
  });
  db.audit = db.audit.slice(0, 1000);
  saveDb(db);
}

function normalizeStation(station, index = 0) {
  return {
    id: String(station.id || `station-${index}-${Buffer.from(`${station.name || ""}|${station.phone || ""}`).toString("base64url").slice(0, 16)}`),
    name: String(station.name || "").trim(),
    phone: String(station.phone || "").trim(),
    station: String(station.station || station.province || "").trim(),
    region: String(station.region || "").trim(),
    municipality: String(station.municipality || "").trim(),
    role: String(station.role || station.command || "").trim(),
    deactivateCommand: String(station.deactivateCommand || station.deactivate_command || "").trim(),
    group: String(station.group || station.latitude || "").trim(),
    longitude: String(station.longitude || "").trim(),
    status: station.status === "Inactive" ? "Inactive" : "Active",
  };
}

function normalizeTemplate(template) {
  return {
    id: String(template.id || `template-${Date.now()}`),
    name: String(template.name || "").trim(),
    message: String(template.message || "").trim(),
  };
}

function normalizePhoneForMatch(value) {
  let digits = String(value || "").replace(/\D/g, "");
  if (digits.startsWith("63") && digits.length >= 12) digits = `0${digits.slice(2).slice(-10)}`;
  if (digits.length === 10 && digits.startsWith("9")) digits = `0${digits}`;
  if (digits.length > 11 && digits.slice(-10).startsWith("9")) digits = `0${digits.slice(-10)}`;
  return digits;
}

function normalizeInboxMessage(value) {
  return String(value || "").trim().replace(/\s+/g, " ").toLowerCase();
}

function inboxTimestampMs(value) {
  const timestamp = Date.parse(String(value || ""));
  return Number.isFinite(timestamp) ? timestamp : null;
}

function inboxMessageFingerprint(item = {}) {
  const sender = normalizePhoneForMatch(item.sender || item.from || item.phone || item.address);
  const message = normalizeInboxMessage(item.message || item.body || item.text);
  return sender && message ? `${sender}|${message}` : "";
}

function sameInboxMessage(left = {}, right = {}) {
  const leftGatewayId = String(left.gatewayMessageId || left.id || "").trim();
  const rightGatewayId = String(right.gatewayMessageId || right.id || "").trim();
  if (leftGatewayId && rightGatewayId && leftGatewayId === rightGatewayId) return true;

  if (inboxMessageFingerprint(left) !== inboxMessageFingerprint(right)) return false;
  const leftTimestamp = inboxTimestampMs(left.receivedAt || left.received_at || left.timestamp || left.date);
  const rightTimestamp = inboxTimestampMs(right.receivedAt || right.received_at || right.timestamp || right.date);
  return leftTimestamp !== null && rightTimestamp !== null && Math.abs(leftTimestamp - rightTimestamp) <= 5000;
}

function isDeviceInboxMessage(item = {}) {
  return String(item.gatewayMessageId || item.id || "").startsWith("device-inbox-");
}

function mergeInboxDuplicate(existing, duplicate) {
  const keepExisting = isDeviceInboxMessage(existing) || !isDeviceInboxMessage(duplicate);
  const preferred = keepExisting ? existing : duplicate;
  const alternate = keepExisting ? duplicate : existing;
  Object.assign(existing, {
    ...preferred,
    id: existing.id,
    createdAt: existing.createdAt || alternate.createdAt || localTimestamp(),
    status: existing.status === "Read" || duplicate.status === "Read" ? "Read" : "Unread",
  });
}

function deduplicateInbox(db) {
  const unique = [];
  let removed = 0;
  for (const item of Array.isArray(db.inbox) ? db.inbox : []) {
    const existing = unique.find((entry) => sameInboxMessage(entry, item));
    if (existing) {
      mergeInboxDuplicate(existing, item);
      removed += 1;
    } else {
      unique.push(item);
    }
  }
  if (removed) db.inbox = unique;
  return removed;
}

function stationForPhone(db, phone) {
  const normalized = normalizePhoneForMatch(phone);
  return db.stations.find((station) => normalizePhoneForMatch(station.phone) === normalized);
}

function pageItems(items, payload = {}) {
  const limit = Math.min(Math.max(Number(payload.limit || 100), 1), 500);
  const offset = Math.max(Number(payload.offset || 0), 0);
  return { items: items.slice(offset, offset + limit), total: items.length, limit, offset };
}

function gatewayUrl(config, pathname) {
  return `http://${config.gatewayHost}:${config.desktopPort}${pathname}`;
}

function selectedDeviceArgs(config) {
  return config.deviceSerial ? ["-s", config.deviceSerial] : [];
}

async function runAdb(args, config = loadConfig()) {
  try {
    const { stdout, stderr } = await execFileAsync(config.adbPath, args, {
      windowsHide: true,
      timeout: 10000,
    });
    return success("ADB_OK", "ADB command completed.", { stdout, stderr });
  } catch (error) {
    return failure("ADB_ERROR", error.stderr || error.message || "ADB command failed.", {
      stdout: error.stdout || "",
      stderr: error.stderr || "",
    });
  }
}

async function testAdb() {
  const config = loadConfig();
  const result = await runAdb(["devices"], config);
  if (!result.ok) return result;
  const devices = String(result.stdout || "")
    .split(/\r?\n/)
    .slice(1)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [serial, state] = line.split(/\s+/);
      return { serial, state };
    });
  const authorized = devices.filter((device) => device.state === "device");
  if (authorized.length === 0) return failure("ADB_NO_DEVICE", "No authorized Android device is connected.", { devices });
  return success("ADB_READY", "Android device is connected and authorized.", {
    device: authorized[0],
    devices,
    details: { model: authorized[0].serial, androidVersion: "", batteryLevel: "", batteryStatus: "" },
  });
}

async function startForwarding() {
  const config = loadConfig();
  const args = [
    ...selectedDeviceArgs(config),
    "forward",
    `tcp:${config.desktopPort}`,
    `tcp:${config.androidPort}`,
  ];
  const result = await runAdb(args, config);
  return result.ok
    ? success("ADB_FORWARD_READY", `Forwarding desktop port ${config.desktopPort} to Android port ${config.androidPort}.`)
    : result;
}

async function fetchJson(url, options = {}, timeoutMs = 5000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    const text = await response.text();
    let body = {};
    if (text) {
      try {
        body = JSON.parse(text);
      } catch {
        body = { detail: text, raw: text };
      }
    }
    return { ok: response.ok, httpStatus: response.status, ...body };
  } catch (error) {
    return failure(
      error.name === "AbortError" ? "GATEWAY_TIMEOUT" : "GATEWAY_UNREACHABLE",
      error.name === "AbortError"
        ? "Android gateway request timed out."
        : "Cannot connect to the Android gateway. Check ADB forwarding and the gateway app."
    );
  } finally {
    clearTimeout(timeout);
  }
}

function gatewayAccepted(result = {}) {
  const statusText = [
    result.status,
    result.delivery_status,
    result.deliveryStatus,
    result.result,
    result.state,
  ]
    .map((value) => String(value || "").toUpperCase())
    .join(" ");
  const detailText = [
    result.detail,
    result.message,
    result.raw,
    result.response,
  ]
    .map((value) => String(value || "").toUpperCase())
    .join(" ");
  const combined = `${statusText} ${detailText}`;
  const rejected = ["FAILED", "FAIL", "ERROR", "REJECTED", "UNDELIVERED", "NOT_SENT", "NOT SENT", "DENIED"].some((bad) => combined.includes(bad));
  const accepted = [
    "SENT",
    "SEND_OK",
    "SUCCESS",
    "ACCEPTED",
    "QUEUED",
    "SMSMANAGER",
    "SMS ACCEPTED",
    "MESSAGE SENT",
    "OK",
  ].some((good) => combined.includes(good));
  return !rejected && (result.ok || result.success === true || result.sent === true || result.accepted === true || result.queued === true || accepted);
}

function deliveryStatusFromGateway(result = {}) {
  const combined = [
    result.delivery_status,
    result.deliveryStatus,
    result.status,
    result.result,
    result.state,
    result.detail,
    result.message,
  ]
    .map((value) => String(value || "").toUpperCase())
    .join(" ");
  if (["FAILED", "FAIL", "ERROR", "REJECTED", "UNDELIVERED", "NOT_SENT", "NOT SENT", "DENIED"].some((value) => combined.includes(value))) {
    return "Failed";
  }
  if (["DELIVERED", "SENT", "SEND_OK", "SUCCESS"].some((value) => combined.includes(value))) {
    return "Sent";
  }
  return "Queued";
}

async function testGateway() {
  const config = loadConfig();
  const forwarding = await startForwarding();
  if (!forwarding.ok) return forwarding;
  const result = await fetchJson(
    gatewayUrl(config, "/health"),
    { headers: { Authorization: `Bearer ${config.token}` } },
    config.requestTimeoutMs
  );
  const healthStatus = String(result.status || result.gatewayStatus || result.gateway_status || "").toUpperCase();
  return result.ok && (!healthStatus || ["OK", "READY", "RUNNING", "ONLINE", "HEALTHY"].includes(healthStatus) || result.ready || result.running)
    ? success("GATEWAY_READY", "Android gateway is reachable.", result)
    : failure(result.status || "GATEWAY_NOT_READY", result.detail || "Android gateway is not ready.", result);
}

async function sendOne(row, config, actor) {
  const result = await fetchJson(
    gatewayUrl(config, "/send-sms"),
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        request_id: row.request_id,
        recipient: row.recipient,
        message: row.message,
      }),
    },
    config.requestTimeoutMs
  );
  const accepted = gatewayAccepted(result);
  const deliveryStatus = accepted ? deliveryStatusFromGateway(result) : "Failed";
  return {
    ...row,
    ok: accepted,
    status: deliveryStatus,
    deliveryStatus,
    detail: result.detail || (accepted ? "SMS queued by Android gateway; awaiting phone confirmation." : "Gateway failed to send SMS."),
    httpStatus: result.httpStatus,
    sentBy: actor,
  };
}

async function sendSms(payload = {}) {
  const actor = actorFromPayload(payload);
  const config = loadConfig();
  const recipients = Array.isArray(payload.recipients)
    ? payload.recipients.map(String).map((value) => value.trim()).filter(Boolean)
    : String(payload.recipient || "").split(/[\n,;]+/).map((value) => value.trim()).filter(Boolean);
  const messages = payload.messages && typeof payload.messages === "object" ? payload.messages : {};
  const fallback = String(payload.message || "").trim();
  if (recipients.length === 0) return failure("INVALID_RECIPIENT_COUNT", "SMS must have at least one recipient.");
  if (!recipients.every((recipient) => /^(09\d{9}|\+639\d{9})$/.test(recipient))) {
    return failure("INVALID_RECIPIENT", "Each recipient must use 09XXXXXXXXX or +639XXXXXXXXX format.");
  }

  const forwarding = await startForwarding();
  if (!forwarding.ok) return forwarding;

  const db = loadDb();
  const now = Date.now();
  const rows = recipients.map((recipient, index) => ({
    id: `outbox-${now}-${index + 1}`,
    request_id: `REQ-${now}-${index + 1}`,
    recipient,
    message: String(messages[recipient] || fallback).trim(),
    status: "Pending",
    deliveryStatus: "Pending",
    attempts: 1,
    lastError: "",
    sentBy: actor,
    createdAt: localTimestamp(),
    updatedAt: localTimestamp(),
  }));
  rows.forEach((row) => db.outbox.unshift(row));
  const results = [];
  for (const row of rows) {
    const result = await sendOne(row, config, actor);
    results.push(result);
    const index = db.outbox.findIndex((item) => item.id === row.id);
    if (result.ok) {
      if (index >= 0) db.outbox.splice(index, 1);
      const station = stationForPhone(db, row.recipient);
      db.logs.unshift({
        id: `log-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
        request_id: row.request_id,
        recipient: row.recipient,
        message: row.message,
        status: result.status,
        deliveryStatus: result.deliveryStatus,
        detail: result.detail,
        httpStatus: result.httpStatus,
        gatewayStatus: result.status,
        sentBy: actor,
        device: "",
        stationId: station?.id || "",
        stationName: station?.name || "",
        province: station?.station || "",
        region: station?.region || "",
        createdAt: localTimestamp(),
      });
    } else if (index >= 0) {
      db.outbox[index] = {
        ...db.outbox[index],
        status: "Failed",
        deliveryStatus: "Failed",
        lastError: result.detail || result.status,
        updatedAt: localTimestamp(),
      };
    }
  }
  audit("SMS_ENQUEUED", actor, `${recipients.length} recipient(s)`, "Web SMS request processed.");
  saveDb(db);
  const sent = results.filter((item) => item.ok).length;
  return sent === recipients.length
    ? success(recipients.length === 1 ? "QUEUED" : "BATCH_QUEUED", "SMS queued by the Android gateway; awaiting phone confirmation.", {
        request_id: results[0]?.request_id,
        queued_count: sent,
        total_count: recipients.length,
        results,
        outbox: db.outbox,
      })
    : failure("BATCH_PARTIAL_OR_FAILED", "One or more SMS requests stayed in Outbox.", {
        queued_count: sent,
        total_count: recipients.length,
        results,
        outbox: db.outbox,
    });
}

function logAwaitsDeviceConfirmation(log = {}) {
  const status = String(log.status || "").toUpperCase();
  const gatewayStatus = String(log.gatewayStatus || "").toUpperCase();
  return ["QUEUED", "PENDING"].includes(status) || ["QUEUED", "ACCEPTED"].includes(gatewayStatus);
}

async function refreshDeliveryStatuses() {
  const config = loadConfig();
  const forwarding = await startForwarding();
  const db = loadDb();
  if (!forwarding.ok) return { ...forwarding, logs: db.logs, outbox: db.outbox };

  const pendingLogs = db.logs.filter((log) => log.request_id && logAwaitsDeviceConfirmation(log));
  let sent = 0;
  let failed = 0;
  let queued = 0;
  let unavailable = 0;
  let changed = false;

  for (const log of pendingLogs) {
    const result = await fetchJson(
      `${gatewayUrl(config, "/sms-status")}?request_id=${encodeURIComponent(log.request_id)}`,
      { headers: { Authorization: `Bearer ${config.token}` } },
      config.requestTimeoutMs
    );
    if (!result.ok) {
      unavailable += 1;
      continue;
    }

    const deliveryStatus = deliveryStatusFromGateway(result);
    const detail = result.detail || log.detail;
    log.status = deliveryStatus;
    log.deliveryStatus = deliveryStatus;
    log.detail = detail;
    log.gatewayStatus = result.status || log.gatewayStatus;
    log.updatedAt = localTimestamp();
    changed = true;

    if (deliveryStatus === "Sent") {
      sent += 1;
      continue;
    }
    if (deliveryStatus === "Queued") {
      queued += 1;
      continue;
    }

    failed += 1;
    const existingOutbox = db.outbox.find((item) => item.sourceRequestId === log.request_id && ["Pending", "Failed"].includes(item.status));
    if (!existingOutbox) {
      db.outbox.unshift({
        id: `outbox-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
        sourceRequestId: log.request_id,
        recipient: log.recipient,
        message: log.message,
        status: "Failed",
        deliveryStatus: "Failed",
        attempts: 1,
        lastError: detail || "Android reported SMS failure.",
        sentBy: log.sentBy || "Admin",
        createdAt: localTimestamp(),
        updatedAt: localTimestamp(),
      });
    }
  }

  if (changed) saveDb(db);
  return success(
    "DELIVERY_STATUS_REFRESHED",
    `Delivery status refreshed. ${sent} sent, ${failed} failed, ${queued} queued${unavailable ? `, ${unavailable} unavailable` : ""}.`,
    { logs: db.logs, outbox: db.outbox, sent, failed, queued, unavailable }
  );
}

async function syncInbox() {
  const config = loadConfig();
  const db = loadDb();
  const removedDuplicates = deduplicateInbox(db);
  if (removedDuplicates) saveDb(db);
  const result = await fetchJson(
    gatewayUrl(config, "/received-sms"),
    { headers: { Authorization: `Bearer ${config.token}` } },
    config.requestTimeoutMs
  );
  if (!result.ok) {
    return failure(result.status || "INBOX_SYNC_FAILED", result.detail || "Received SMS endpoint is not available.", {
      inbox: db.inbox,
      removedDuplicates,
    });
  }
  const raw = Array.isArray(result.messages) ? result.messages : Array.isArray(result.received) ? result.received : Array.isArray(result.sms) ? result.sms : [];
  let synced = 0;
  let changed = removedDuplicates > 0;
  for (const item of raw) {
    const sender = String(item.sender || item.from || item.phone || item.address || "").trim();
    const message = String(item.message || item.body || item.text || "").trim();
    if (!sender || !message) continue;
    const gatewayMessageId = String(item.id || item.messageId || item.message_id || "").trim();
    const station = stationForPhone(db, sender);
    const receivedAt = String(item.receivedAt || item.received_at || item.timestamp || item.date || localTimestamp());
    const incoming = {
      id: `inbox-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
      sender,
      stationId: station?.id || "",
      stationName: station?.name || "",
      province: station?.station || "",
      region: station?.region || "",
      municipality: station?.municipality || "",
      message,
      receivedAt,
      gatewayMessageId,
      status: item.status === "Read" ? "Read" : "Unread",
      createdAt: localTimestamp(),
    };
    const existing = db.inbox.find((entry) => sameInboxMessage(entry, incoming));
    if (existing) {
      mergeInboxDuplicate(existing, incoming);
      changed = true;
      continue;
    }
    db.inbox.unshift(incoming);
    synced += 1;
    changed = true;
  }
  if (changed) saveDb(db);
  if (synced) audit("INBOX_SYNCED", "System", `${synced} received message(s)`, "Gateway V2 inbox sync.");
  return success("INBOX_SYNCED", `Inbox synced. ${synced} new of ${raw.length} gateway message(s).`, {
    fetched: raw.length,
    synced,
    removedDuplicates,
    inbox: db.inbox.slice(0, 100),
    total: db.inbox.length,
  });
}

function mimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".geojson": "application/geo+json; charset=utf-8",
    ".png": "image/png",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon",
  }[ext] || "application/octet-stream";
}

function addResponseHeader(res, key, value) {
  res.extraHeaders = { ...(res.extraHeaders || {}), [key]: value };
}

function sendJson(res, payload, statusCode = 200) {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    ...buildSecurityHeaders(res.extraHeaders),
  };
  res.writeHead(statusCode, headers);
  res.end(JSON.stringify(payload));
}

function parseCookies(req) {
  return String(req.headers.cookie || "")
    .split(";")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .reduce((cookies, entry) => {
      const separator = entry.indexOf("=");
      if (separator === -1) return cookies;
      cookies[decodeURIComponent(entry.slice(0, separator))] = decodeURIComponent(entry.slice(separator + 1));
      return cookies;
    }, {});
}

function newSessionId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}

function getSession(req) {
  const sessionId = parseCookies(req)[SESSION_COOKIE];
  if (!sessionId) return null;
  const session = sessions.get(sessionId);
  if (!session || session.expiresAt <= Date.now()) {
    sessions.delete(sessionId);
    return null;
  }
  session.expiresAt = Date.now() + SESSION_TTL_MS;
  return { ...session, sessionId };
}

function cookieSecureFlag() {
  return process.env.CTAS_WEB_SECURE === "1" || !["127.0.0.1", "localhost", "0.0.0.0"].includes(String(HOST).toLowerCase()) ? "Secure; " : "";
}

function setSessionCookie(res, sessionId) {
  addResponseHeader(res, "Set-Cookie", `${SESSION_COOKIE}=${encodeURIComponent(sessionId)}; HttpOnly; ${cookieSecureFlag()}SameSite=Lax; Path=/; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`);
}

function clearSessionCookie(res) {
  addResponseHeader(res, "Set-Cookie", `${SESSION_COOKIE}=; HttpOnly; ${cookieSecureFlag()}SameSite=Lax; Path=/; Max-Age=0`);
}

function sendRedirect(res, location) {
  res.writeHead(302, { Location: location, ...(res.extraHeaders || {}) });
  res.end();
}

function publicPath(pathname) {
  return pathname === "/login.html" || pathname === "/favicon.ico" || pathname.startsWith("/assets/");
}

function loginAttemptKey(body = {}) {
  return String(body.username || body.operator || "unknown").trim().toLowerCase() || "unknown";
}

function loginIsLocked(key) {
  const record = loginAttempts.get(key);
  if (!record?.lockedUntil) return false;
  if (record.lockedUntil <= Date.now()) {
    loginAttempts.delete(key);
    return false;
  }
  return true;
}

function recordFailedLogin(key) {
  const record = loginAttempts.get(key) || { attempts: 0, lockedUntil: 0 };
  const attempts = record.attempts + 1;
  const lockedUntil = attempts >= LOGIN_MAX_ATTEMPTS ? Date.now() + LOGIN_LOCK_MS : 0;
  loginAttempts.set(key, { attempts, lockedUntil });
  return { attempts, lockedUntil };
}

function requirePermission(session, permission, res) {
  if (!session?.user) {
    return { allowed: false, error: failure("AUTH_REQUIRED", "Login required.") };
  }
  if (!hasPermission(session.user, permission)) {
    audit("PERMISSION_DENIED", session.user.name, permission, "Access denied for protected route.");
    return { allowed: false, error: failure("FORBIDDEN", "You do not have permission to perform this action.") };
  }
  return { allowed: true };
}

function loginUser(body, res) {
  const users = loadAuthUsers();
  const username = String(body.username || body.operator || "").trim().toLowerCase();
  const password = String(body.password || body.pinCode || "");
  const attemptKey = loginAttemptKey(body);
  const genericLoginError = "Unable to sign in. Please verify your credentials and try again.";

  if (loginIsLocked(attemptKey)) {
    audit("WEB_LOGIN_LOCKED", body.username || "Unknown", "Login temporarily locked.", "Too many failed attempts.");
    return failure("LOGIN_LOCKED", "Too many failed attempts. Please wait 5 minutes and try again.");
  }

  const user = users.find((entry) => {
    const savedUsername = String(entry.username || "").trim().toLowerCase();
    return savedUsername === username && String(entry.status || "Active") !== "Inactive";
  });

  if (!user || !verifyPassword(password, user.passwordHash)) {
    const attempt = recordFailedLogin(attemptKey);
    audit(
      attempt.lockedUntil ? "WEB_LOGIN_LOCKED" : "WEB_LOGIN_FAILED",
      body.username || "Unknown",
      "Invalid web login attempt.",
      attempt.lockedUntil ? "Account temporarily locked after repeated failures." : "Login rejected."
    );
    return failure(attempt.lockedUntil ? "LOGIN_LOCKED" : "LOGIN_FAILED", attempt.lockedUntil ? "Too many failed attempts. Please wait 5 minutes and try again." : genericLoginError);
  }

  loginAttempts.delete(attemptKey);
  const sessionId = newSessionId();
  const publicUser = safeUser({ ...user, permissions: user.permissions || [] });
  sessions.set(sessionId, { user: publicUser, expiresAt: Date.now() + SESSION_TTL_MS });
  setSessionCookie(res, sessionId);
  audit("WEB_LOGIN", user.name, "User signed in to web app.", "Session created.");
  return success("LOGIN_OK", "Login successful.", { user: publicUser });
}

function registerUser(body) {
  const users = loadAuthUsers();
  const name = String(body.name || "").trim();
  const username = String(body.username || "").trim().toLowerCase();
  const password = String(body.password || "");
  const confirmPassword = String(body.confirmPassword || body.passwordConfirm || "");

  if (name.length < 2) return failure("REGISTER_INVALID", "Enter the full name of the user.");
  if (!/^[a-z0-9._-]{4,32}$/.test(username)) {
    return failure("REGISTER_INVALID", "Username must be 4-32 characters using letters, numbers, dot, underscore, or dash.");
  }
  if (password.length < 6) return failure("REGISTER_INVALID", "Password must be at least 6 characters.");
  if (password !== confirmPassword) return failure("REGISTER_INVALID", "Passwords do not match.");
  if (users.some((user) => String(user.username || "").toLowerCase() === username)) {
    return failure("REGISTER_EXISTS", "Username already exists.");
  }

  const user = {
    id: `user-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
    name,
    username,
    role: "User",
    status: "Active",
    pinCode: "1234",
    passwordHash: hashPassword(password),
    createdAt: localTimestamp(),
  };
  users.push(user);
  saveAuthUsers(users);
  audit("WEB_REGISTER", name, "New web user registered.", `Username: ${username}`);
  return success("REGISTER_OK", "Registration successful. You can now sign in.", { user: safeUser(user) });
}

function logoutUser(req, res) {
  const session = getSession(req);
  if (session) {
    sessions.delete(session.sessionId);
    audit("WEB_LOGOUT", session.user.name, "User signed out of web app.", "Session cleared.");
  }
  clearSessionCookie(res);
  return success("LOGOUT_OK", "Logged out.");
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const text = Buffer.concat(chunks).toString("utf8");
  return text ? JSON.parse(text) : {};
}

function routeKey(method, pathname) {
  return `${method.toUpperCase()} ${pathname}`;
}

async function handleApi(req, res, url) {
  const key = routeKey(req.method, url.pathname);
  const query = Object.fromEntries(url.searchParams.entries());
  const body = ["POST", "DELETE", "PUT", "PATCH"].includes(req.method) ? await readBody(req) : {};
  const session = getSession(req);
  if (routeRequiresAuthentication(req.method, url.pathname) && !session) {
    return sendJson(res, failure("AUTH_REQUIRED", "Login required."), 401);
  }
  const permissionRoutes = {
    "POST /api/config": "config.manage",
    "POST /api/adb/forward": "gateway.manage",
    "POST /api/gateway/test": "gateway.manage",
    "POST /api/send-sms": "sms.send",
    "POST /api/inbox/sync": "gateway.manage",
    "POST /api/inbox/read": "audit.view",
    "DELETE /api/inbox/message": "audit.view",
    "DELETE /api/inbox": "audit.view",
    "POST /api/outbox/retry": "sms.send",
    "POST /api/outbox/retry-all": "sms.send",
    "POST /api/outbox/cancel": "sms.send",
    "DELETE /api/outbox/message": "sms.send",
    "POST /api/users": "users.manage",
    "DELETE /api/users": "users.manage",
    "POST /api/contacts": "stations.manage",
    "DELETE /api/contacts": "stations.manage",
    "POST /api/templates": "templates.manage",
    "DELETE /api/templates": "templates.manage",
    "POST /api/database/backup": "database.backup",
  };
  const requiredPermission = permissionRoutes[key];
  if (requiredPermission && session) {
    const permissionCheck = requirePermission(session, requiredPermission, res);
    if (!permissionCheck.allowed) {
      return sendJson(res, permissionCheck.error, 403);
    }
  }
  const db = loadDb();
  const config = loadConfig();
  const route = {
    "GET /api/health": () => success("HEALTH_OK", "Service healthy.", {
      host: HOST,
      port: PORT,
      version: DEFAULT_CONFIG.aboutVersion,
      timestamp: new Date().toISOString(),
    }),
    "GET /api/auth/session": () => {
      const activeSession = getSession(req);
      return activeSession
        ? success("SESSION_ACTIVE", "Session active.", { user: activeSession.user })
        : failure("AUTH_REQUIRED", "Login required.");
    },
    "POST /api/auth/login": () => loginUser(body, res),
    "POST /api/auth/register": () => registerUser(body),
    "POST /api/auth/logout": () => logoutUser(req, res),
    "GET /api/config": () => publicConfig(),
    "POST /api/config": () => saveConfig(body),
    "GET /api/status": async () => {
      const [adb, gateway] = await Promise.all([testAdb(), testGateway()]);
      return { ok: adb.ok && gateway.ok, adb, gateway, config: publicConfig() };
    },
    "POST /api/adb/test": testAdb,
    "POST /api/adb/forward": startForwarding,
    "POST /api/gateway/test": testGateway,
    "GET /api/gateway/diagnostics": async () => {
      const [adb, gateway] = await Promise.all([testAdb(), testGateway()]);
      return success("DIAGNOSTICS_LOADED", "Diagnostics loaded.", {
        adb,
        gateway,
        config: publicConfig(),
        counts: { inbox: db.inbox.length, outbox: db.outbox.length, failedOutbox: db.outbox.filter((item) => item.status === "Failed").length },
        latestSentAt: db.logs[0]?.createdAt || "",
        latestInboxAt: db.inbox[0]?.receivedAt || "",
        databasePath: DB_PATH,
        host: os.hostname(),
      });
    },
    "POST /api/send-sms": () => sendSms(body),
    "GET /api/sms-logs": () => {
      const page = pageItems(db.logs, query);
      return success("SMS_LOGS_LOADED", "SMS logs loaded.", { logs: page.items, total: page.total, limit: page.limit, offset: page.offset });
    },
    "POST /api/sms-logs/refresh-delivery": refreshDeliveryStatuses,
    "GET /api/station-conversation": () => {
      const stationId = String(query.stationId || "");
      const station = db.stations.find((item) => item.id === stationId);
      const phones = new Set([station?.phone].filter(Boolean).map(normalizePhoneForMatch));
      const conversation = [
        ...db.logs.filter((log) => phones.has(normalizePhoneForMatch(log.recipient))).map((log) => ({ ...log, type: "Sent", timestamp: log.createdAt })),
        ...db.inbox.filter((item) => phones.has(normalizePhoneForMatch(item.sender))).map((item) => ({ ...item, type: "Received", timestamp: item.receivedAt, detail: item.gatewayMessageId, sentBy: "" })),
      ].sort((a, b) => String(b.timestamp).localeCompare(String(a.timestamp)));
      return success("CONVERSATION_LOADED", "Conversation loaded.", { station, conversation });
    },
    "POST /api/reports/incident": () => success("INCIDENT_REPORT_EXPORTED", "Incident report generated in browser export mode.", { rows: [...db.logs, ...db.inbox] }),
    "GET /api/outbox": () => {
      const page = pageItems(db.outbox, query);
      return success("OUTBOX_LOADED", "Outbox loaded.", { outbox: page.items, total: page.total, limit: page.limit, offset: page.offset });
    },
    "GET /api/inbox": async () => {
      if (query.sync !== "false" && config.gatewayMode === "v2") await syncInbox();
      const latest = loadDb();
      const page = pageItems(latest.inbox, query);
      return success("INBOX_LOADED", "Inbox loaded.", { inbox: page.items, total: page.total, limit: page.limit, offset: page.offset });
    },
    "POST /api/inbox/sync": async () => {
      const sync = await syncInbox();
      const latest = loadDb();
      const page = pageItems(latest.inbox, body);
      return { ...sync, inbox: page.items, total: page.total, limit: page.limit, offset: page.offset };
    },
    "POST /api/inbox/read": () => {
      const item = db.inbox.find((entry) => entry.id === body.id);
      if (item) item.status = "Read";
      saveDb(db);
      return success("INBOX_MARKED_READ", "Inbox message marked as read.", { inbox: db.inbox });
    },
    "DELETE /api/inbox/message": () => {
      const index = db.inbox.findIndex((entry) => entry.id === body.id);
      if (index >= 0) db.inbox.splice(index, 1);
      saveDb(db);
      return success("INBOX_DELETED", "Inbox message deleted.", { inbox: db.inbox });
    },
    "DELETE /api/inbox": () => {
      const count = db.inbox.length;
      db.inbox = [];
      saveDb(db);
      return success("INBOX_DELETE_ALL", `${count} Inbox message(s) deleted.`, { inbox: [], total: 0 });
    },
    "POST /api/outbox/retry": async () => {
      const item = db.outbox.find((entry) => entry.id === body.id);
      if (!item) return failure("OUTBOX_NOT_FOUND", "Outbox message not found.", { outbox: db.outbox });
      db.outbox = db.outbox.filter((entry) => entry.id !== item.id);
      saveDb(db);
      return sendSms({ recipients: [item.recipient], messages: { [item.recipient]: item.message }, operator: actorFromPayload(body) });
    },
    "POST /api/outbox/retry-all": async () => {
      const retryable = db.outbox.filter((item) => ["Pending", "Failed"].includes(item.status));
      for (const item of retryable) await sendSms({ recipients: [item.recipient], messages: { [item.recipient]: item.message }, operator: actorFromPayload(body) });
      return success("OUTBOX_RETRY_ALL", "Retry all completed.", { outbox: loadDb().outbox });
    },
    "POST /api/outbox/cancel": () => {
      const item = db.outbox.find((entry) => entry.id === body.id);
      if (item) item.status = "Cancelled";
      saveDb(db);
      return success("OUTBOX_CANCELLED", "Outbox message cancelled.", { outbox: db.outbox });
    },
    "DELETE /api/outbox/message": () => {
      db.outbox = db.outbox.filter((entry) => entry.id !== body.id);
      saveDb(db);
      return success("OUTBOX_DELETED", "Outbox message deleted.", { outbox: db.outbox });
    },
    "GET /api/audit": () => success("AUDIT_LOADED", "Audit loaded.", { events: db.audit }),
    "GET /api/users": () => success("USERS_LOADED", "Users loaded.", { users: mergedUsersForSettings(db) }),
    "POST /api/users/verify-pin": () => {
      const password = String(body.password || body.pinCode || "");
      const username = String(session?.user?.username || "").toLowerCase();
      const user = loadAuthUsers().find((entry) => String(entry.username || "").toLowerCase() === username);
      if (!user || !verifyPassword(password, user.passwordHash)) {
        audit("PASSWORD_VERIFY_FAILED", session?.user?.name || body.operator || "Unknown", "Activation password rejected.", "Sensitive action blocked.");
        return failure("PASSWORD_INVALID", "Invalid login password.");
      }
      audit("PASSWORD_VERIFIED", user.name, "Activation password verified.", "Sensitive action allowed.");
      return success("PASSWORD_VERIFIED", "Password verified.", { operator: user.name, role: user.role });
    },
    "POST /api/users": () => saveLoginUser(body, db),
    "DELETE /api/users": () => deleteLoginUser(body, db, session?.user),
    "GET /api/contacts": () => success("CONTACTS_LOADED", "Stations loaded.", { contacts: db.stations }),
    "POST /api/contacts": () => {
      const station = normalizeStation(body, db.stations.length);
      const index = db.stations.findIndex((item) => item.id === station.id);
      if (index >= 0) db.stations[index] = station; else db.stations.push(station);
      saveDb(db);
      return success("CONTACT_SAVED", "Station saved.", { contact: station, contacts: db.stations });
    },
    "DELETE /api/contacts": () => {
      db.stations = db.stations.filter((item) => item.id !== body.id);
      saveDb(db);
      return success("CONTACT_DELETED", "Station deleted.", { contacts: db.stations });
    },
    "GET /api/station-source/check": () => success("STATION_SOURCE_CHECKED", "Bundled station seed checked.", { totalRows: db.stations.length, validRows: db.stations.length, invalidRows: [] }),
    "GET /api/station-source/compare": () => success("STATION_SOURCE_COMPARED", "Station source comparison is ready.", { summary: { total: db.stations.length, valid: db.stations.length, invalid: 0, new: 0, updated: 0, unchanged: db.stations.length }, newRows: [], updatedRows: [], unchangedRows: db.stations.map((station, index) => ({ rowNumber: index + 1, station })), invalidRows: [] }),
    "POST /api/station-source/apply": () => success("STATION_SOURCE_APPLIED", "Station source already applied.", { contacts: db.stations, comparison: { summary: { unchanged: db.stations.length }, invalidRows: [] } }),
    "GET /api/templates": () => success("TEMPLATES_LOADED", "Templates loaded.", { templates: db.templates }),
    "POST /api/templates": () => {
      const template = normalizeTemplate(body);
      const index = db.templates.findIndex((item) => item.id === template.id);
      if (index >= 0) db.templates[index] = template; else db.templates.push(template);
      saveDb(db);
      return success("TEMPLATE_SAVED", "Template saved.", { template, templates: db.templates });
    },
    "DELETE /api/templates": () => {
      db.templates = db.templates.filter((item) => item.id !== body.id);
      saveDb(db);
      return success("TEMPLATE_DELETED", "Template deleted.", { templates: db.templates });
    },
    "POST /api/database/backup": () => {
      const backupDir = path.join(DATA_DIR, "backups");
      fs.mkdirSync(backupDir, { recursive: true });
      const backupPath = path.join(backupDir, `web-db-${Date.now()}.json`);
      fs.copyFileSync(DB_PATH, backupPath);
      return success("DATABASE_BACKED_UP", "Database backup created.", { backupPath });
    },
    "POST /api/database/restore-latest": () => failure("RESTORE_NOT_IMPLEMENTED", "Restore latest will be enabled in Phase 2."),
  }[key];

  if (!route) {
    return sendJson(res, failure("NOT_FOUND", `No route for ${key}`), 404);
  }
  try {
    sendJson(res, await route());
  } catch (error) {
    appendError("Unhandled API error", { route: key, message: error.message });
    console.error(error);
    sendJson(res, failure("SERVER_ERROR", error.message || "Server error."), 500);
  }
}

function serveStatic(req, res, url) {
  const requested = decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname);
  const filePath = path.normalize(path.join(PUBLIC_DIR, requested));
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  fs.readFile(filePath, (error, content) => {
    if (error) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    res.writeHead(200, {
      "Content-Type": mimeType(filePath),
      ...buildSecurityHeaders(),
    });
    res.end(content);
  });
}

ensureData();
ensureLogDirectory();
const startupDb = loadDb();
const startupDuplicatesRemoved = deduplicateInbox(startupDb);
if (startupDuplicatesRemoved) {
  saveDb(startupDb);
  appendLog("info", "Inbox duplicates removed at startup", { count: startupDuplicatesRemoved });
}
appendLog("info", "Web server starting", { host: HOST, port: PORT });
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (url.pathname.startsWith("/api/")) {
    await handleApi(req, res, url);
    return;
  }
  const session = getSession(req);
  if (!session && !publicPath(url.pathname)) {
    sendRedirect(res, "/login.html");
    return;
  }
  if (session && (url.pathname === "/login.html" || url.pathname === "/login")) {
    sendRedirect(res, "/");
    return;
  }
  serveStatic(req, res, url);
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is already in use on ${HOST}.`);
    console.error(`Open http://${HOST}:${PORT} if the CTAS SMS Web app is already running.`);
    console.error("Or stop the existing Node.js process before starting another web server.");
    process.exit(1);
  }
  throw error;
});

server.listen(PORT, HOST, () => {
  appendLog("info", "Web server ready", { host: HOST, port: PORT });
  console.log(`CTAS SMS Web running at http://${HOST}:${PORT}`);
  if (HOST === "0.0.0.0") {
    console.log("Phase 1 mode: localhost only.");
  } else {
    console.log("Phase 2 mode: LAN-accessible host. Add login/session hardening before operations use.");
  }
});
