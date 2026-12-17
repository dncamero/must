const { app, BrowserWindow, ipcMain, net } = require("electron");
const { execFile } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");
const { promisify } = require("node:util");
const { createHash, randomBytes } = require("node:crypto");
const unzipper = require("unzipper");
const { parseSlmsMessage } = require("./slms");

const execFileAsync = promisify(execFile);

function base64Url(value) {
  return Buffer.from(String(value || "")).toString("base64url");
}

function configureAppStoragePaths() {
  const appDataRoot = process.env.APPDATA || app.getPath("appData");
  const userDataDir = path.join(appDataRoot, "tews-sms-desktop");

  try {
    fs.mkdirSync(userDataDir, { recursive: true });
    app.setPath("userData", userDataDir);
  } catch (error) {
    console.warn("Unable to configure application data directory:", error.message);
  }
}

function bundledAdbPath() {
  const candidates = [
    path.join(process.resourcesPath || "", "platform-tools", "adb.exe"),
    path.join(app.getAppPath(), "platform-tools", "adb.exe"),
    path.join(process.cwd(), "platform-tools", "adb.exe"),
  ];
  return candidates.find((candidate) => candidate && fs.existsSync(candidate)) || "adb";
}

function configureChromiumCache() {
  const baseCacheDir = process.env.LOCALAPPDATA || os.tmpdir();
  const cacheRoot = path.join(baseCacheDir, "tews-sms-desktop", "runtime-cache", `session-${process.pid}`);
  const httpCache = path.join(cacheRoot, "http");

  try {
    fs.mkdirSync(httpCache, { recursive: true });
    app.setPath("cache", cacheRoot);
    app.commandLine.appendSwitch("disk-cache-dir", httpCache);
    app.commandLine.appendSwitch("disk-cache-size", "1");
    app.commandLine.appendSwitch("disable-http-cache");
    app.commandLine.appendSwitch("disable-gpu-shader-disk-cache");
  } catch (error) {
    console.warn("Unable to configure Chromium cache directory:", error.message);
  }
}

configureAppStoragePaths();
configureChromiumCache();

const DEFAULT_CONFIG = {
  adbPath: bundledAdbPath(),
  gatewayMode: "legacy",
  desktopPort: 8787,
  androidPort: 8080,
  deviceSerial: "",
  gatewaySimNumber: "",
  gatewayHost: "127.0.0.1",
  token: "TEWS_SECRET_123",
  theme: "light",
  screensaverEnabled: true,
  maxMessageLength: 480,
  requestTimeoutMs: 5000,
  aboutApplication: "CTAS SMS Desktop",
  aboutSubtitle: "SMS-Based CTAS Activation Module",
  aboutDescription:
    "A desktop SMS control system for activating and deactivating Community Tsunami Alerting Stations through an Android SMS gateway.",
  aboutVersion: "1.0.0",
  aboutDevelopedBy: "DNC/DSS",
  aboutDevelopedFor: "DOST-PHIVOLCS / CTAS Operations",
  aboutDateDeveloped: "2026",
  aboutLastUpdated: "July 2026",
};

const ALLOWED_THEMES = ["light", "dark", "modern", "ocean", "slate", "contrast", "soft-gray"];
const guestSendAuthorizations = new Map();
const PIN_MAX_FAILED_ATTEMPTS = 5;
const PIN_LOCKOUT_MINUTES = 5;
const PIN_SECURITY_ALERT_RECIPIENT = "09217069025";

const DEFAULT_MESSAGE_TEMPLATES = [
  {
    id: "template-tews-alert",
    name: "TEWS Alert",
    message: "TEWS Alert: Possible earthquake event detected. Please standby for confirmation.",
  },
  {
    id: "template-test-sms",
    name: "Test SMS",
    message: "This is a test SMS from the TEWS SMS Gateway. No action is required.",
  },
  {
    id: "template-standby-advisory",
    name: "Standby Advisory",
    message: "Please standby for further TEWS updates and keep your communication line open.",
  },
  {
    id: "template-maintenance",
    name: "System Maintenance Notice",
    message: "TEWS system maintenance is scheduled today. SMS gateway testing may occur.",
  },
];

const DEFAULT_CONTACTS = [
  {
    id: "contact-1",
    name: "Manila Station",
    phone: "09171234567",
    station: "Rizal",
    region: "National Capital Region",
    municipality: "Manila",
    role: "ALARM EWST ON",
    deactivateCommand: "ALARM EWST OFF",
    group: "14.5995",
    longitude: "120.9842",
    status: "Active",
  },
  {
    id: "contact-2",
    name: "Baguio Station",
    phone: "09181234567",
    station: "Benguet",
    region: "Cordillera Administrative Region",
    municipality: "Baguio",
    role: "ALARM EWST 1",
    deactivateCommand: "ALARM EWST OFF",
    group: "16.4023",
    longitude: "120.5960",
    status: "Active",
  },
  {
    id: "contact-3",
    name: "Test Station",
    phone: "09190011223",
    station: "Test Province",
    region: "Test Region",
    municipality: "Test Municipality",
    role: "ALARM EWST ON",
    deactivateCommand: "ALARM EWST OFF",
    group: "0.0000",
    longitude: "0.0000",
    status: "Inactive",
  },
];

const PHILIPPINE_PROVINCES = [
  "Abra",
  "Agusan del Norte",
  "Agusan del Sur",
  "Aklan",
  "Albay",
  "Antique",
  "Apayao",
  "Aurora",
  "Basilan",
  "Bataan",
  "Batanes",
  "Batangas",
  "Benguet",
  "Biliran",
  "Bohol",
  "Bukidnon",
  "Bulacan",
  "Cagayan",
  "Camarines Norte",
  "Camarines Sur",
  "Camiguin",
  "Capiz",
  "Catanduanes",
  "Cavite",
  "Cebu",
  "Cotabato",
  "Davao de Oro",
  "Davao del Norte",
  "Davao del Sur",
  "Davao Occidental",
  "Davao Oriental",
  "Dinagat Islands",
  "Eastern Samar",
  "Guimaras",
  "Ifugao",
  "Ilocos Norte",
  "Ilocos Sur",
  "Iloilo",
  "Isabela",
  "Kalinga",
  "La Union",
  "Laguna",
  "Lanao del Norte",
  "Lanao del Sur",
  "Leyte",
  "Maguindanao del Norte",
  "Maguindanao del Sur",
  "Marinduque",
  "Masbate",
  "Metro Manila",
  "Misamis Occidental",
  "Misamis Oriental",
  "Mountain Province",
  "Negros Occidental",
  "Negros Oriental",
  "Northern Samar",
  "Nueva Ecija",
  "Nueva Vizcaya",
  "Occidental Mindoro",
  "Oriental Mindoro",
  "Palawan",
  "Pampanga",
  "Pangasinan",
  "Quezon",
  "Quirino",
  "Rizal",
  "Romblon",
  "Samar",
  "Sarangani",
  "Siquijor",
  "Sorsogon",
  "South Cotabato",
  "Southern Leyte",
  "Sultan Kudarat",
  "Sulu",
  "Surigao del Norte",
  "Surigao del Sur",
  "Tarlac",
  "Tawi-Tawi",
  "Zambales",
  "Zamboanga del Norte",
  "Zamboanga del Sur",
  "Zamboanga Sibugay",
];
const PHILIPPINE_INDEPENDENT_CITIES = [
  "City of Caloocan",
  "City of Las Pinas",
  "City of Makati",
  "City of Malabon",
  "City of Mandaluyong",
  "City of Manila",
  "City of Marikina",
  "City of Muntinlupa",
  "City of Navotas",
  "City of Paranaque",
  "Pasay City",
  "City of Pasig",
  "Quezon City",
  "City of San Juan",
  "City of Taguig",
  "City of Valenzuela",
  "City of Baguio",
  "City of Angeles",
  "City of Olongapo",
  "City of Lucena",
  "City of Puerto Princesa",
  "City of Iloilo",
  "City of Bacolod",
  "City of Cebu",
  "City of Lapu-Lapu",
  "City of Mandaue",
  "City of Tacloban",
  "City of Zamboanga",
  "City of Cagayan De Oro",
  "City of Iligan",
  "City of Davao",
  "City of General Santos",
  "City of Butuan",
  "City of Dagupan",
  "City of Santiago",
  "City of Naga",
  "Ormoc City",
  "City of Cotabato",
];
const PHILIPPINE_ADMINISTRATIVE_AREAS = [...PHILIPPINE_PROVINCES, ...PHILIPPINE_INDEPENDENT_CITIES];

let municipalityProvinceLookup;

function normalizeAdminBoundaryName(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/\([^)]*\)/g, "")
    .replace(/ñ/g, "n")
    .replace(/^province of\s+/, "")
    .replace(/^city of\s+/, "")
    .replace(/\bcity\b/g, "")
    .replace(/\bmunicipality of\b/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function administrativeAreaAliases(name) {
  const value = String(name || "").trim();
  const normalized = normalizeAdminBoundaryName(value);
  const aliases = new Set([normalized]);
  const cityOfMatch = value.match(/^City of\s+(.+)$/i);
  const citySuffixMatch = value.match(/^(.+?)\s+City$/i);

  if (cityOfMatch?.[1]) {
    aliases.add(normalizeAdminBoundaryName(`${cityOfMatch[1]} City`));
    aliases.add(normalizeAdminBoundaryName(cityOfMatch[1]));
  }
  if (citySuffixMatch?.[1]) {
    aliases.add(normalizeAdminBoundaryName(`City of ${citySuffixMatch[1]}`));
    aliases.add(normalizeAdminBoundaryName(citySuffixMatch[1]));
  }

  return [...aliases].filter(Boolean);
}

const ADMINISTRATIVE_AREA_LOOKUP = PHILIPPINE_ADMINISTRATIVE_AREAS.reduce((lookup, area) => {
  administrativeAreaAliases(area).forEach((alias) => {
    if (!lookup.has(alias)) {
      lookup.set(alias, area);
    }
  });
  return lookup;
}, new Map());

function canonicalAdministrativeArea(value) {
  const trimmed = String(value || "").trim();
  const exact = PHILIPPINE_ADMINISTRATIVE_AREAS.find((area) => area.toLowerCase() === trimmed.toLowerCase());
  if (exact) {
    return exact;
  }
  return ADMINISTRATIVE_AREA_LOOKUP.get(normalizeAdminBoundaryName(trimmed)) || "";
}

function mapAssetPath(fileName) {
  const candidates = [
    path.join(app.getAppPath(), "assets", "maps", fileName),
    path.join(process.cwd(), "assets", "maps", fileName),
    path.join(__dirname, "..", "assets", "maps", fileName),
  ];
  return candidates.find((candidate) => fs.existsSync(candidate)) || candidates[0];
}

function loadMunicipalityProvinceLookup() {
  if (municipalityProvinceLookup) {
    return municipalityProvinceLookup;
  }

  municipalityProvinceLookup = new Map();
  const provinceByPsgc = new Map();

  try {
    const provinces = JSON.parse(fs.readFileSync(mapAssetPath("ph-provinces-lowres.geojson"), "utf8"));
    for (const feature of provinces.features || []) {
      const props = feature.properties || {};
      const provinceName = props.adm2_en || "";
      if (props.adm2_psgc && provinceName) {
        provinceByPsgc.set(String(props.adm2_psgc), provinceName);
      }
    }
  } catch (error) {
    console.warn("Province boundary lookup unavailable:", error.message);
  }

  try {
    const municipalities = JSON.parse(fs.readFileSync(mapAssetPath("ph-municipalities-lowres.geojson"), "utf8"));
    for (const feature of municipalities.features || []) {
      const props = feature.properties || {};
      const municipalityName = props.adm3_en || "";
      const provinceName = provinceByPsgc.get(String(props.adm2_psgc)) || props.adm2_en || "";
      const finalProvince =
        provinceName && provinceName.toLowerCase().includes("not a province") ? "Metro Manila" : provinceName;
      if (!municipalityName || !finalProvince) {
        continue;
      }
      const names = [
        municipalityName,
        municipalityName.replace(/^City of\s+/i, ""),
        `City of ${municipalityName}`,
      ];
      for (const name of names) {
        const key = normalizeAdminBoundaryName(name);
        if (key && !municipalityProvinceLookup.has(key)) {
          municipalityProvinceLookup.set(key, finalProvince);
        }
      }
    }
  } catch (error) {
    console.warn("Municipality boundary lookup unavailable:", error.message);
  }

  return municipalityProvinceLookup;
}

function inferProvinceFromMunicipality(value) {
  const key = normalizeAdminBoundaryName(value);
  if (!key) {
    return "";
  }
  return loadMunicipalityProvinceLookup().get(key) || "";
}

function normalizeImportedProvinceMunicipality(station) {
  const province = String(station.station || "").trim();
  const municipality = String(station.municipality || "").trim();
  const canonicalProvince = canonicalAdministrativeArea(province);
  if (canonicalProvince) {
    return {
      ...station,
      station: canonicalProvince,
    };
  }

  const inferredFromMunicipality = inferProvinceFromMunicipality(municipality);
  const canonicalInferredMunicipality = canonicalAdministrativeArea(inferredFromMunicipality);
  if (canonicalInferredMunicipality) {
    return {
      ...station,
      station: canonicalInferredMunicipality,
    };
  }

  const inferredFromProvinceField = inferProvinceFromMunicipality(province);
  const canonicalInferredProvinceField = canonicalAdministrativeArea(inferredFromProvinceField);
  if (canonicalInferredProvinceField) {
    return {
      ...station,
      station: canonicalInferredProvinceField,
      municipality: municipality || province,
    };
  }

  return station;
}

function getBundledConfigPath() {
  return path.join(app.getAppPath(), "config.json");
}

function getUserConfigPath() {
  return path.join(app.getPath("userData"), "config.json");
}

function getContactsPath() {
  return path.join(app.getPath("userData"), "contacts.json");
}

function getTemplatesPath() {
  return path.join(app.getPath("userData"), "message_templates.json");
}

function getDatabasePath() {
  return path.join(app.getPath("userData"), "sms_desktop.db");
}

function bundledStationSeedPath() {
  const candidates = [
    path.join(process.resourcesPath || "", "assets", "stations_seed.json"),
    path.join(app.getAppPath(), "assets", "stations_seed.json"),
    path.join(process.cwd(), "assets", "stations_seed.json"),
    path.join(__dirname, "..", "assets", "stations_seed.json"),
  ];
  return candidates.find((candidate) => fs.existsSync(candidate)) || "";
}

function shouldReplaceDefaultStationData(db, stationCount) {
  if (stationCount === 0) {
    return true;
  }

  if (stationCount > DEFAULT_CONTACTS.length) {
    return false;
  }

  const defaultPhones = new Set(DEFAULT_CONTACTS.map((contact) => contact.phone));
  const rows = db.prepare("SELECT phone FROM stations").all();
  return rows.length > 0 && rows.every((row) => defaultPhones.has(row.phone));
}

function getBackupDir() {
  return path.join(app.getPath("userData"), "backups");
}

function ensureUserDataDir() {
  fs.mkdirSync(app.getPath("userData"), { recursive: true });
}

let database;

function getDatabase() {
  if (!database) {
    ensureUserDataDir();
    database = new DatabaseSync(getDatabasePath());
    database.exec("PRAGMA journal_mode = WAL");
    database.exec("PRAGMA foreign_keys = ON");
    ensureDatabaseSchema(database);
    migrateJsonData(database);
  }

  return database;
}

function ensureDatabaseSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS stations (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      province TEXT NOT NULL,
      region TEXT NOT NULL DEFAULT '',
      municipality TEXT NOT NULL DEFAULT '',
      command TEXT NOT NULL DEFAULT '',
      deactivate_command TEXT NOT NULL DEFAULT '',
      latitude TEXT NOT NULL DEFAULT '',
      longitude TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Active',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS message_templates (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sms_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      request_id TEXT NOT NULL,
      recipient TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL,
      delivery_status TEXT NOT NULL DEFAULT '',
      detail TEXT NOT NULL DEFAULT '',
      http_status INTEGER,
      gateway_status TEXT NOT NULL DEFAULT '',
      sent_by TEXT NOT NULL DEFAULT 'Admin',
      device TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sms_outbox (
      id TEXT PRIMARY KEY,
      request_id TEXT NOT NULL,
      recipient TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pending',
      delivery_status TEXT NOT NULL DEFAULT '',
      attempts INTEGER NOT NULL DEFAULT 0,
      last_error TEXT NOT NULL DEFAULT '',
      http_status INTEGER,
      sent_by TEXT NOT NULL DEFAULT 'Admin',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      last_attempt_at TEXT
    );

    CREATE TABLE IF NOT EXISTS sms_inbox (
      id TEXT PRIMARY KEY,
      sender TEXT NOT NULL,
      station_id TEXT NOT NULL DEFAULT '',
      station_name TEXT NOT NULL DEFAULT '',
      province TEXT NOT NULL DEFAULT '',
      region TEXT NOT NULL DEFAULT '',
      municipality TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL,
      received_at TEXT NOT NULL,
      gateway_message_id TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Unread',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS audit_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT NOT NULL,
      actor TEXT NOT NULL DEFAULT 'Admin',
      target TEXT NOT NULL DEFAULT '',
      detail TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS app_users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Active',
      pin_code TEXT NOT NULL DEFAULT '1234',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  ensureColumn(db, "sms_logs", "delivery_status", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "sms_logs", "sent_by", "TEXT NOT NULL DEFAULT 'Admin'");
  ensureColumn(db, "sms_logs", "device", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "sms_logs", "station_id", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "sms_logs", "station_name", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "sms_logs", "province", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "sms_logs", "region", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "sms_logs", "incident_id", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "stations", "region", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "stations", "deactivate_command", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "sms_outbox", "delivery_status", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "sms_outbox", "sent_by", "TEXT NOT NULL DEFAULT 'Admin'");
  ensureColumn(db, "sms_inbox", "gateway_id", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "sms_inbox", "sim_slot", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "sms_inbox", "read_status", "TEXT NOT NULL DEFAULT 'Unread'");
  ensureColumn(db, "sms_inbox", "matched_station_id", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "sms_inbox", "gateway_message_id", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "sms_inbox", "station_id", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "sms_inbox", "station_name", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "sms_inbox", "province", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "sms_inbox", "region", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "sms_inbox", "municipality", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "sms_inbox", "status", "TEXT NOT NULL DEFAULT 'Unread'");
  db.exec(`CREATE TABLE IF NOT EXISTS sms_inbox_aliases (
    gateway_message_id TEXT PRIMARY KEY,
    inbox_id TEXT NOT NULL REFERENCES sms_inbox(id) ON DELETE CASCADE
  )`);
  dedupeSmsInbox(db);
  ensureColumn(db, "app_users", "pin_code", "TEXT NOT NULL DEFAULT '1234'");
  ensureColumn(db, "app_users", "failed_pin_attempts", "INTEGER NOT NULL DEFAULT 0");
  ensureColumn(db, "app_users", "locked_until", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "app_users", "last_failed_pin_at", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, "app_users", "last_login_at", "TEXT NOT NULL DEFAULT ''");
  db.prepare("UPDATE app_users SET pin_code = '1234' WHERE TRIM(COALESCE(pin_code, '')) = ''").run();
}

function ensureColumn(db, tableName, columnName, definition) {
  const columns = db.prepare(`PRAGMA table_info(${tableName})`).all();
  if (!columns.some((column) => column.name === columnName)) {
    db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${definition}`);
  }
}

function loadJsonArray(filePath, fallback) {
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function migrateJsonData(db) {
  const stationCount = db.prepare("SELECT COUNT(*) AS count FROM stations").get().count;
  const bundledStations = loadBundledStationSeed();
  if (shouldReplaceDefaultStationData(db, stationCount)) {
    const jsonContacts =
      bundledStations.length > 0
        ? bundledStations
        : fs.existsSync(getContactsPath())
          ? loadJsonArray(getContactsPath(), DEFAULT_CONTACTS)
          : DEFAULT_CONTACTS;
    db.prepare("DELETE FROM stations").run();
    jsonContacts.map((contact, index) => normalizeSeedContact(contact, index)).forEach((contact) => upsertStation(db, contact));
  } else if (stationCount < 10 && bundledStations.length > 0) {
    bundledStations.map((contact, index) => normalizeSeedContact(contact, index)).forEach((contact) => upsertStation(db, contact));
  }

  const templateCount = db.prepare("SELECT COUNT(*) AS count FROM message_templates").get().count;
  if (templateCount === 0) {
    const jsonTemplates = fs.existsSync(getTemplatesPath())
      ? loadJsonArray(getTemplatesPath(), DEFAULT_MESSAGE_TEMPLATES)
      : DEFAULT_MESSAGE_TEMPLATES;
    jsonTemplates.map(normalizeTemplate).forEach((template) => upsertTemplate(db, template));
  }

  const settingCount = db.prepare("SELECT COUNT(*) AS count FROM settings").get().count;
  if (settingCount === 0) {
    const fileConfig = loadConfigFile();
    Object.entries(fileConfig).forEach(([key, value]) => {
      db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)").run(key, JSON.stringify(value));
    });
  }

  const userCount = db.prepare("SELECT COUNT(*) AS count FROM app_users").get().count;
  if (userCount === 0) {
    [
      ["user-admin", "Admin", "Admin"],
      ["user-operator", "Operator", "Operator"],
      ["user-viewer", "Viewer", "Viewer"],
    ].forEach(([id, name, role]) => {
      db.prepare("INSERT INTO app_users (id, name, role, pin_code, created_at) VALUES (?, ?, ?, ?, ?)").run(
        id,
        name,
        role,
        "1234",
        localTimestamp()
      );
    });
  }
}

function stableStationId(contact, index = 0) {
  const seed = [
    contact?.name || "",
    contact?.phone || "",
    contact?.station || contact?.province || "",
    index,
  ].join("|");
  return `station-${base64Url(seed).slice(0, 64)}`;
}

function normalizeSeedContact(contact, index = 0) {
  const normalized = normalizeContact(contact);
  if (!String(contact?.id || "").trim()) {
    normalized.id = stableStationId(normalized, index);
  }
  normalized.station = canonicalAdministrativeArea(normalized.station) || normalized.station;
  return normalized;
}

function loadBundledStationSeed() {
  const seedPath = bundledStationSeedPath();
  if (!seedPath) {
    return [];
  }
  return loadJsonArray(seedPath, []);
}

function ensureUserConfig() {
  const userConfigPath = getUserConfigPath();
  if (fs.existsSync(userConfigPath)) {
    return;
  }

  ensureUserDataDir();

  if (fs.existsSync(getBundledConfigPath())) {
    fs.copyFileSync(getBundledConfigPath(), userConfigPath);
    return;
  }

  fs.writeFileSync(userConfigPath, `${JSON.stringify(DEFAULT_CONFIG, null, 2)}\n`);
}

function loadConfigFile() {
  ensureUserConfig();

  try {
    const parsed = JSON.parse(fs.readFileSync(getUserConfigPath(), "utf8"));
    return { ...DEFAULT_CONFIG, adbPath: bundledAdbPath(), ...parsed };
  } catch {
    return { ...DEFAULT_CONFIG, adbPath: bundledAdbPath() };
  }
}

function loadConfig() {
  const fileConfig = loadConfigFile();

  try {
    const db = getDatabase();
    const rows = db.prepare("SELECT key, value FROM settings").all();
    const dbConfig = {};
    rows.forEach((row) => {
      try {
        dbConfig[row.key] = JSON.parse(row.value);
      } catch {
        dbConfig[row.key] = row.value;
      }
    });
    return { ...DEFAULT_CONFIG, ...fileConfig, ...dbConfig };
  } catch {
    return fileConfig;
  }
}

function saveConfigValues(_event, payload = {}) {
  const actor = actorFromPayload(payload);
  const authorization = authorizeActor(actor, ["Admin"]);
  if (authorization) {
    return authorization;
  }

  const current = loadConfig();
  const next = {
    adbPath: String(payload.adbPath || current.adbPath || "adb").trim(),
    gatewayMode: ["legacy", "v2"].includes(String(payload.gatewayMode || current.gatewayMode || "legacy"))
      ? String(payload.gatewayMode || current.gatewayMode || "legacy")
      : "legacy",
    desktopPort: Number(payload.desktopPort || current.desktopPort || 8787),
    androidPort: Number(payload.androidPort || current.androidPort || 8080),
    deviceSerial: String(payload.deviceSerial || "").trim(),
    gatewaySimNumber: String(payload.gatewaySimNumber || "").trim(),
    gatewayHost: String(payload.gatewayHost || current.gatewayHost || "127.0.0.1").trim(),
    token: String(payload.token || current.token || "").trim(),
    theme: ALLOWED_THEMES.includes(String(payload.theme || current.theme || "light"))
      ? String(payload.theme || current.theme || "light")
      : "light",
    screensaverEnabled: typeof payload.screensaverEnabled === "boolean"
      ? payload.screensaverEnabled
      : Boolean(current.screensaverEnabled ?? true),
    maxMessageLength: Number(payload.maxMessageLength || current.maxMessageLength || 480),
    requestTimeoutMs: Number(payload.requestTimeoutMs || current.requestTimeoutMs || 5000),
    aboutApplication: String(payload.aboutApplication || current.aboutApplication || DEFAULT_CONFIG.aboutApplication).trim(),
    aboutSubtitle: String(payload.aboutSubtitle || current.aboutSubtitle || DEFAULT_CONFIG.aboutSubtitle).trim(),
    aboutDescription: String(payload.aboutDescription || current.aboutDescription || DEFAULT_CONFIG.aboutDescription).trim(),
    aboutVersion: String(payload.aboutVersion || current.aboutVersion || DEFAULT_CONFIG.aboutVersion).trim(),
    aboutDevelopedBy: String(payload.aboutDevelopedBy || current.aboutDevelopedBy || DEFAULT_CONFIG.aboutDevelopedBy).trim(),
    aboutDevelopedFor: String(payload.aboutDevelopedFor || current.aboutDevelopedFor || DEFAULT_CONFIG.aboutDevelopedFor).trim(),
    aboutDateDeveloped: String(payload.aboutDateDeveloped || current.aboutDateDeveloped || DEFAULT_CONFIG.aboutDateDeveloped).trim(),
    aboutLastUpdated: String(payload.aboutLastUpdated || current.aboutLastUpdated || DEFAULT_CONFIG.aboutLastUpdated).trim(),
  };

  if (!next.adbPath || !next.gatewayHost || !next.token || !next.aboutApplication) {
    return normalizeError("INVALID_SETTINGS", "ADB path, gateway host, security token, and application name are required.");
  }

  if (![next.desktopPort, next.androidPort, next.maxMessageLength, next.requestTimeoutMs].every(Number.isFinite)) {
    return normalizeError("INVALID_SETTINGS", "Ports, message limit, and timeout must be valid numbers.");
  }

  if (next.desktopPort < 1 || next.desktopPort > 65535 || next.androidPort < 1 || next.androidPort > 65535) {
    return normalizeError("INVALID_PORT", "Ports must be between 1 and 65535.");
  }

  const db = getDatabase();
  const now = localTimestamp();
  Object.entries(next).forEach(([key, value]) => {
    db.prepare(`
      INSERT INTO settings (key, value, updated_at)
      VALUES (?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
    `).run(key, JSON.stringify(value), now);
  });

  fs.writeFileSync(getUserConfigPath(), `${JSON.stringify(next, null, 2)}\n`);
  logAudit("SETTINGS_UPDATED", actor, "Gateway settings", "Connection settings updated.");
  return normalizeSuccess("SETTINGS_SAVED", "Settings saved.", { config: publicConfig(next) });
}

function padDatePart(value) {
  return String(value).padStart(2, "0");
}

function localTimestamp(date = new Date()) {
  return [
    date.getFullYear(),
    padDatePart(date.getMonth() + 1),
    padDatePart(date.getDate()),
  ].join("-") + " " + [
    padDatePart(date.getHours()),
    padDatePart(date.getMinutes()),
    padDatePart(date.getSeconds()),
  ].join(":");
}

function formatDateForFile(date = new Date()) {
  return [
    date.getFullYear(),
    padDatePart(date.getMonth() + 1),
    padDatePart(date.getDate()),
  ].join("-");
}

function normalizeContact(contact) {
  return {
    id: String(contact?.id || `contact-${Date.now()}`),
    name: String(contact?.name || "").trim(),
    phone: String(contact?.phone || "").trim(),
    station: String(contact?.station || "").trim(),
    region: String(contact?.region || "").trim(),
    municipality: String(contact?.municipality || "").trim(),
    role: String(contact?.role || "").trim(),
    deactivateCommand: String(contact?.deactivateCommand || contact?.deactivate_command || "").trim(),
    group: String(contact?.group || "").trim(),
    longitude: String(contact?.longitude || "").trim(),
    status: contact?.status === "Inactive" ? "Inactive" : "Active",
  };
}

function duplicateStationIssues(db, contact) {
  const rows = db
    .prepare("SELECT * FROM stations WHERE id <> ? AND (phone = ? OR lower(name) = lower(?))")
    .all(contact.id, contact.phone, contact.name);
  return rows.map(stationFromRow);
}

function validateContact(contact, db = null) {
  if (!contact.name) {
    return normalizeError("INVALID_CONTACT_NAME", "Station name is required.");
  }

  if (!/^(09\d{9}|\+639\d{9})$/.test(contact.phone)) {
    return normalizeError(
      "INVALID_CONTACT_PHONE",
      "Station phone must use 09XXXXXXXXX or +639XXXXXXXXX format."
    );
  }

  if (!canonicalAdministrativeArea(contact.station)) {
    return normalizeError("INVALID_CONTACT_PROVINCE", "Select a valid Philippine Province / HUC / ICC.");
  }

  if (!validCoordinateDecimal(contact.group, -90, 90)) {
    return normalizeError("INVALID_CONTACT_LATITUDE", "Latitude must be -90 to 90 with up to 5 decimal places.");
  }

  if (!validCoordinateDecimal(contact.longitude, -180, 180)) {
    return normalizeError("INVALID_CONTACT_LONGITUDE", "Longitude must be -180 to 180 with up to 5 decimal places.");
  }

  if (db) {
    const duplicates = duplicateStationIssues(db, contact);
    const duplicatePhone = duplicates.find((item) => item.phone === contact.phone);
    if (duplicatePhone) {
      return normalizeError(
        "DUPLICATE_STATION_PHONE",
        `Phone number already belongs to ${duplicatePhone.name}.`,
        { duplicates }
      );
    }
  }

  return null;
}

function validCoordinateDecimal(value, min = -Infinity, max = Infinity) {
  const text = String(value || "").trim();
  if (!text) {
    return true;
  }
  if (!/^-?\d+(\.\d{1,5})?$/.test(text)) {
    return false;
  }
  const number = Number(text);
  return Number.isFinite(number) && number >= min && number <= max;
}

function stationFromRow(row) {
  return normalizeContact({
    id: row.id,
    name: row.name,
    phone: row.phone,
    station: row.province,
    region: row.region,
    municipality: row.municipality,
    role: row.command,
    deactivateCommand: row.deactivate_command,
    group: row.latitude,
    longitude: row.longitude,
    status: row.status,
  });
}

function upsertStation(db, contact) {
  const now = localTimestamp();
  db.prepare(`
    INSERT INTO stations (
      id, name, phone, province, region, municipality, command, deactivate_command, latitude, longitude, status, updated_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      phone = excluded.phone,
      province = excluded.province,
      region = excluded.region,
      municipality = excluded.municipality,
      command = excluded.command,
      deactivate_command = excluded.deactivate_command,
      latitude = excluded.latitude,
      longitude = excluded.longitude,
      status = excluded.status,
      updated_at = excluded.updated_at
  `).run(
    contact.id,
    contact.name,
    contact.phone,
    contact.station,
    contact.region,
    contact.municipality,
    contact.role,
    contact.deactivateCommand,
    contact.group,
    contact.longitude,
    contact.status,
    now
  );
}

function normalizeStationSyncKey(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

function decodeXml(value = "") {
  return String(value)
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&apos;/g, "'");
}

function stripXmlTags(value = "") {
  return String(value).replace(/<[^>]+>/g, "");
}

function xmlTagBlocks(xml, tagName) {
  return [...String(xml || "").matchAll(new RegExp(`<${tagName}\\b[^>]*>([\\s\\S]*?)<\\/${tagName}>`, "g"))].map(
    (match) => match[1]
  );
}

function columnIndexFromCellRef(cellRef = "") {
  const letters = String(cellRef).replace(/[^A-Z]/gi, "").toUpperCase();
  let index = 0;
  for (const letter of letters) {
    index = index * 26 + letter.charCodeAt(0) - 64;
  }
  return Math.max(0, index - 1);
}

async function readXlsxRows(filePath) {
  const tempPath = path.join(os.tmpdir(), `contacts-provinces-${process.pid}-${Date.now()}.xlsx`);
  let workbookPath = filePath;
  try {
    fs.copyFileSync(filePath, tempPath);
    workbookPath = tempPath;
  } catch {
    workbookPath = filePath;
  }

  try {
    const directory = await unzipper.Open.file(workbookPath);
    const sharedFile = directory.files.find((file) => file.path === "xl/sharedStrings.xml");
    const sharedStrings = [];
    if (sharedFile) {
      const sharedXml = (await sharedFile.buffer()).toString("utf8");
      xmlTagBlocks(sharedXml, "si").forEach((item) => {
        sharedStrings.push(decodeXml(xmlTagBlocks(item, "t").map(stripXmlTags).join("")));
      });
    }

    const sheetFile =
      directory.files.find((file) => file.path === "xl/worksheets/sheet1.xml") ||
      directory.files.find((file) => /^xl\/worksheets\/sheet\d+\.xml$/.test(file.path));
    if (!sheetFile) {
      throw new Error("No worksheet found in contacts_provinces.xlsx.");
    }

    const sheetXml = (await sheetFile.buffer()).toString("utf8");
    return xmlTagBlocks(sheetXml, "row").map((rowXml) => {
      const values = [];
      const cellMatches = [
        ...rowXml.matchAll(/<c\b([^>]*)>([\s\S]*?)<\/c>|<c\b([^>]*)\/>/g),
      ];
      cellMatches.forEach((match) => {
        const attrs = match[1] || match[3] || "";
        const body = match[2] || "";
        const ref = (attrs.match(/\br="([^"]+)"/) || [])[1] || "";
        const index = columnIndexFromCellRef(ref);
        const raw = (body.match(/<v>([\s\S]*?)<\/v>/) || [])[1] || "";
        const inlineText = xmlTagBlocks(body, "t").map(stripXmlTags).join("");
        const value = attrs.includes('t="s"')
          ? sharedStrings[Number(raw)] || ""
          : inlineText || raw;
        values[index] = decodeXml(value).trim();
      });
      return values.map((value) => value || "");
    });
  } finally {
    if (workbookPath === tempPath) {
      fs.rmSync(tempPath, { force: true });
    }
  }
}

function contactsProvincesPath() {
  const candidates = [
    path.join(app.getPath("userData"), "contacts_provinces.xlsx"),
    path.join(process.resourcesPath || "", "contacts_provinces.xlsx"),
    path.join(process.cwd(), "contacts_provinces.xlsx"),
    path.join(app.getAppPath(), "contacts_provinces.xlsx"),
  ];
  return candidates.find((candidate) => fs.existsSync(candidate)) || candidates[0];
}

function normalizeImportedPhone(value) {
  let digits = String(value || "").replace(/\D/g, "");
  if (digits.startsWith("63") && digits.length >= 12) {
    digits = `0${digits.slice(2).slice(-10)}`;
  } else if (digits.length === 10 && digits.startsWith("9")) {
    digits = `0${digits}`;
  } else if (digits.length > 11) {
    const lastTen = digits.slice(-10);
    digits = lastTen.startsWith("9") ? `0${lastTen}` : digits;
  }
  return digits;
}

function importedRowValue(rowObject, aliases) {
  for (const alias of aliases) {
    const key = normalizeStationSyncKey(alias);
    if (rowObject[key] !== undefined) {
      return rowObject[key];
    }
  }
  return "";
}

function normalizeImportedCoordinate(value) {
  const text = String(value || "").trim();
  if (!text) {
    return "";
  }

  const number = Number(text);
  if (!Number.isFinite(number)) {
    return text;
  }

  return number.toFixed(5);
}

function stationChanged(existing, incoming) {
  return ["name", "phone", "station", "region", "municipality", "role", "deactivateCommand", "group", "longitude", "status"].some(
    (field) => String(existing[field] || "").trim() !== String(incoming[field] || "").trim()
  );
}

async function parseContactsProvincesWorkbook() {
  const sourcePath = contactsProvincesPath();
  if (!fs.existsSync(sourcePath)) {
    return normalizeError("SOURCE_NOT_FOUND", "contacts_provinces.xlsx was not found.", {
      sourcePath,
      rows: [],
      invalidRows: [],
    });
  }

  const rows = await readXlsxRows(sourcePath);
  const headerRowIndex = rows.findIndex((row) =>
    row.some((cell) => normalizeStationSyncKey(cell) === "stationname")
  );
  if (headerRowIndex < 0) {
    return normalizeError("SOURCE_HEADER_NOT_FOUND", "Station Name header was not found in contacts_provinces.xlsx.", {
      sourcePath,
      rows: [],
      invalidRows: [],
    });
  }

  const headers = rows[headerRowIndex].map(normalizeStationSyncKey);
  const validRows = [];
  const invalidRows = [];
  const seen = new Set();
  rows.slice(headerRowIndex + 1).forEach((row, index) => {
    const rowNumber = headerRowIndex + index + 2;
    const rowObject = headers.reduce((object, header, columnIndex) => {
      object[header] = row[columnIndex] || "";
      return object;
    }, {});
    const station = normalizeImportedProvinceMunicipality(normalizeContact({
      id: "",
      name: importedRowValue(rowObject, ["Station Name", "Name"]),
      phone: normalizeImportedPhone(importedRowValue(rowObject, ["Station Number", "Phone", "Phone Number", "Number"])),
      station: importedRowValue(rowObject, ["Province / HUC / ICC", "Province"]),
      region: importedRowValue(rowObject, ["Region"]),
      municipality: importedRowValue(rowObject, ["Municipality", "City/Municipality"]),
      role: importedRowValue(rowObject, ["Activate Command", "Command"]),
      deactivateCommand: importedRowValue(rowObject, ["Deactivate Command", "Decativate Command", "Deactivation Command"]),
      group: normalizeImportedCoordinate(importedRowValue(rowObject, ["Latitude", "Lat"])),
      longitude: normalizeImportedCoordinate(importedRowValue(rowObject, ["Longitude", "Long", "Lng"])),
      status: importedRowValue(rowObject, ["Status"]) || "Active",
    }));

    const empty = !station.name && !station.phone && !station.station;
    if (empty) {
      return;
    }

    const issues = [];
    if (!station.name) issues.push("Missing station name");
    if (!/^(09\d{9}|\+639\d{9})$/.test(station.phone)) issues.push("Invalid or missing phone number");
    if (!canonicalAdministrativeArea(station.station)) issues.push("Invalid or missing Province / HUC / ICC");
    if (!validCoordinateDecimal(station.group, -90, 90)) issues.push("Latitude must be -90 to 90 with up to 5 decimal places");
    if (!validCoordinateDecimal(station.longitude, -180, 180)) issues.push("Longitude must be -180 to 180 with up to 5 decimal places");
    if (!station.role) issues.push("Missing activate command");
    if (!station.deactivateCommand) issues.push("Missing deactivate command");

    const duplicateKey = `${station.phone}|${station.name.toLowerCase()}|${station.station.toLowerCase()}`;
    if (seen.has(duplicateKey)) {
      issues.push("Duplicate row in contacts_provinces.xlsx");
    }
    seen.add(duplicateKey);

    if (issues.length > 0) {
      invalidRows.push({ rowNumber, station, issues });
    } else {
      validRows.push({ rowNumber, station });
    }
  });

  const stats = fs.statSync(sourcePath);
  return normalizeSuccess("SOURCE_PARSED", "contacts_provinces.xlsx parsed.", {
    sourcePath,
    modifiedAt: stats.mtime.toISOString(),
    totalRows: validRows.length + invalidRows.length,
    rows: validRows,
    invalidRows,
  });
}

function compareStationRows(sourceRows, db = getDatabase()) {
  const existing = db.prepare("SELECT * FROM stations").all().map(stationFromRow);
  const byPhone = new Map(existing.map((station) => [normalizeImportedPhone(station.phone), station]));
  const byNameProvince = new Map(
    existing.map((station) => [`${station.name.toLowerCase()}|${station.station.toLowerCase()}`, station])
  );
  const newRows = [];
  const updatedRows = [];
  const unchangedRows = [];

  sourceRows.forEach(({ rowNumber, station }) => {
    const matched =
      byPhone.get(normalizeImportedPhone(station.phone)) ||
      byNameProvince.get(`${station.name.toLowerCase()}|${station.station.toLowerCase()}`);
    if (!matched) {
      newRows.push({ rowNumber, station });
      return;
    }

    const incoming = { ...station, id: matched.id };
    if (stationChanged(matched, incoming)) {
      updatedRows.push({ rowNumber, before: matched, station: incoming });
    } else {
      unchangedRows.push({ rowNumber, station: matched });
    }
  });

  return { newRows, updatedRows, unchangedRows };
}

async function compareStationSource() {
  const parsed = await parseContactsProvincesWorkbook();
  if (!parsed.ok) {
    return parsed;
  }

  const comparison = compareStationRows(parsed.rows);
  return normalizeSuccess("STATION_SOURCE_COMPARED", "contacts_provinces.xlsx compared with database.", {
    sourcePath: parsed.sourcePath,
    modifiedAt: parsed.modifiedAt,
    totalRows: parsed.totalRows,
    validRows: parsed.rows.length,
    invalidRows: parsed.invalidRows,
    newRows: comparison.newRows,
    updatedRows: comparison.updatedRows,
    unchangedRows: comparison.unchangedRows,
    summary: {
      total: parsed.totalRows,
      valid: parsed.rows.length,
      invalid: parsed.invalidRows.length,
      new: comparison.newRows.length,
      updated: comparison.updatedRows.length,
      unchanged: comparison.unchangedRows.length,
    },
  });
}

function loadContacts() {
  const db = getDatabase();
  return db
    .prepare("SELECT * FROM stations ORDER BY name COLLATE NOCASE")
    .all()
    .map(stationFromRow);
}

function normalizeTemplate(template) {
  return {
    id: String(template?.id || `template-${Date.now()}`),
    name: String(template?.name || "").trim(),
    message: String(template?.message || "").trim(),
  };
}

function validateTemplate(template) {
  if (!template.name) {
    return normalizeError("INVALID_TEMPLATE_NAME", "Template name is required.");
  }

  if (!template.message) {
    return normalizeError("INVALID_TEMPLATE_MESSAGE", "Template message is required.");
  }

  return null;
}

function upsertTemplate(db, template) {
  const now = localTimestamp();
  db.prepare(`
    INSERT INTO message_templates (id, name, message, updated_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      message = excluded.message,
      updated_at = excluded.updated_at
  `).run(template.id, template.name, template.message, now);
}

function loadTemplates() {
  const db = getDatabase();
  return db
    .prepare("SELECT id, name, message FROM message_templates ORDER BY name COLLATE NOCASE")
    .all()
    .map(normalizeTemplate);
}

function logSmsAttempt(entry) {
  try {
    const db = getDatabase();
    const now = localTimestamp();
    const station = findStationForSender(db, entry.recipient);
    db.prepare(`
      INSERT INTO sms_logs (
        request_id, recipient, message, status, delivery_status, detail, http_status, gateway_status, sent_by, device,
        station_id, station_name, province, region, incident_id, created_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      entry.request_id,
      entry.recipient,
      entry.message,
      entry.status,
      entry.deliveryStatus || entry.delivery_status || entry.status || "",
      entry.detail || "",
      entry.httpStatus ?? null,
      entry.gatewayStatus || entry.status || "",
      entry.sentBy || "Admin",
      entry.device || "",
      station?.id || "",
      station?.name || "",
      station?.province || "",
      station?.region || "",
      entry.incidentId || "",
      now
    );
  } catch (error) {
    console.error("Failed to write SMS log:", error);
  }
}

function updateSmsDeliveryStatus(requestId, deliveryStatus, detail = "") {
  try {
    getDatabase()
      .prepare(`
        UPDATE sms_logs
        SET delivery_status = ?, detail = COALESCE(NULLIF(?, ''), detail)
        WHERE request_id = ?
      `)
      .run(deliveryStatus, detail, requestId);
  } catch (error) {
    console.error("Failed to update SMS delivery status:", error);
  }
}

function isFailedDeliveryStatus(status) {
  const normalized = String(status || "").trim().toUpperCase();
  return (
    normalized.includes("FAILED") ||
    normalized.includes("FAIL") ||
    normalized.includes("ERROR") ||
    normalized.includes("TIMEOUT") ||
    normalized.includes("REJECTED") ||
    normalized.includes("UNDELIVERED") ||
    normalized.includes("NOT_SENT")
  );
}

function isConfirmedSentDeliveryStatus(status) {
  const normalized = String(status || "").trim().toUpperCase();
  return ["SENT", "DELIVERED"].includes(normalized);
}

function isPendingDeliveryStatus(status) {
  const normalized = String(status || "").trim().toUpperCase();
  return ["", "QUEUED", "PENDING", "SENDING", "ACCEPTED", "OK"].includes(normalized);
}

function isGatewaySendAccepted(result, deliveryStatus) {
  const status = String(result?.status || "").trim().toUpperCase();
  const gatewayStatus = String(result?.gateway_status || result?.gatewayStatus || "").trim().toUpperCase();
  return (
    Boolean(result?.ok) &&
    !isFailedDeliveryStatus(status) &&
    !isFailedDeliveryStatus(gatewayStatus) &&
    !isFailedDeliveryStatus(deliveryStatus) &&
    (isConfirmedSentDeliveryStatus(deliveryStatus) ||
      isConfirmedSentDeliveryStatus(status) ||
      isConfirmedSentDeliveryStatus(gatewayStatus))
  );
}

function moveFailedLogToOutbox(requestId, deliveryStatus = "Failed", detail = "") {
  const db = getDatabase();
  const log = db.prepare("SELECT * FROM sms_logs WHERE request_id = ?").get(requestId);
  if (!log) {
    return false;
  }

  const existing = db.prepare("SELECT id FROM sms_outbox WHERE request_id = ?").get(requestId);
  if (!existing) {
    const id = `outbox-${Date.now()}-failed-${Math.random().toString(16).slice(2, 8)}`;
    const now = localTimestamp();
    db.prepare(`
      INSERT INTO sms_outbox (
        id, request_id, recipient, message, status, delivery_status, attempts, last_error,
        http_status, sent_by, created_at, updated_at, last_attempt_at
      )
      VALUES (?, ?, ?, ?, 'Failed', ?, 1, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      log.request_id,
      log.recipient,
      log.message,
      deliveryStatus || "Failed",
      detail || log.detail || deliveryStatus || "Gateway reported failed delivery.",
      log.http_status ?? null,
      log.sent_by || "Admin",
      log.created_at || now,
      now,
      now
    );
  }

  db.prepare("DELETE FROM sms_logs WHERE request_id = ?").run(requestId);
  logAudit("SMS_RETURNED_TO_OUTBOX", log.sent_by || "Admin", log.recipient, detail || deliveryStatus || "Gateway reported failed delivery.");
  return true;
}

async function refreshDeliveryStatusForLog(log, config) {
  if (!log?.request_id) {
    return null;
  }

  const result = await fetchGatewaySmsStatus(config, log.request_id);

  const deliveryStatus = result.delivery_status || result.deliveryStatus || result.status || "";
  if (result.ok && deliveryStatus) {
    if (isFailedDeliveryStatus(deliveryStatus) || isFailedDeliveryStatus(result.status)) {
      const moved = moveFailedLogToOutbox(log.request_id, deliveryStatus, result.detail || "");
      return { requestId: log.request_id, ok: false, deliveryStatus, movedToOutbox: moved };
    }
    updateSmsDeliveryStatus(log.request_id, deliveryStatus, result.detail || "");
    return { requestId: log.request_id, ok: true, deliveryStatus };
  }

  return {
    requestId: log.request_id,
    ok: false,
    status: result.status || "STATUS_UNAVAILABLE",
    detail: result.detail || "Delivery status not available.",
  };
}

function promoteOutboxRowToLog(db, row, deliveryStatus = "Sent", detail = "") {
  logSmsAttempt({
    request_id: row.request_id,
    recipient: row.recipient,
    message: row.message,
    status: "SENT",
    deliveryStatus,
    detail: detail || "Android confirmed SMS sent.",
    httpStatus: row.http_status,
    gatewayStatus: "OK",
    sentBy: row.sent_by || "Admin",
    device: "",
  });
  db.prepare("DELETE FROM sms_outbox WHERE id = ?").run(row.id);
  logAudit("SMS_SENT", row.sent_by || "Admin", row.recipient, row.message);
  return true;
}

async function refreshDeliveryStatusForOutbox(row, config) {
  if (!row?.request_id) {
    return null;
  }

  const result = await fetchGatewaySmsStatus(config, row.request_id);
  const deliveryStatus = result.delivery_status || result.deliveryStatus || result.status || "";
  const db = getDatabase();
  const current = db.prepare("SELECT * FROM sms_outbox WHERE id = ?").get(row.id);
  if (!current || current.request_id !== row.request_id || current.status === "Cancelled") {
    return null;
  }

  if (result.ok && isConfirmedSentDeliveryStatus(deliveryStatus)) {
    const moved = promoteOutboxRowToLog(db, current, deliveryStatus, result.detail || "");
    return { requestId: row.request_id, ok: true, deliveryStatus, movedToLogs: moved };
  }

  if (result.ok && (isFailedDeliveryStatus(deliveryStatus) || isFailedDeliveryStatus(result.status))) {
    updateOutboxStatus(db, row.id, "Failed", {
      deliveryStatus: "Failed",
      lastError: result.detail || deliveryStatus || "Gateway reported failed delivery.",
      httpStatus: result.httpStatus,
      lastAttemptAt: localTimestamp(),
    });
    return { requestId: row.request_id, ok: false, deliveryStatus: "Failed" };
  }

  if (String(current.status || "").toUpperCase() === "SENDING") {
    updateOutboxStatus(db, current.id, "Pending", {
      deliveryStatus: "Unconfirmed",
      lastError: result.detail || "Waiting for Android SMS send confirmation.",
      httpStatus: result.httpStatus,
      lastAttemptAt: row.last_attempt_at || localTimestamp(),
    });
    return { requestId: row.request_id, ok: false, deliveryStatus: deliveryStatus || "Queued", resetToPending: true };
  }

  return {
    requestId: row.request_id,
    ok: false,
    deliveryStatus: deliveryStatus || "Queued",
    detail: result.detail || "Delivery status is still pending.",
  };
}

function scheduleOutboxStatusChecks(config, outboxId) {
  [5000, 15000, 30000, 60000, 120000].forEach((delayMs) => {
    windowlessDelay(delayMs).then(async () => {
      const row = getDatabase().prepare("SELECT * FROM sms_outbox WHERE id = ?").get(outboxId);
      if (!row || row.status !== "Pending" || row.delivery_status !== "Unconfirmed") return;
      await refreshDeliveryStatusForOutbox(row, config);
    }).catch((error) => console.warn("Outbox status check failed:", error.message));
  });
}

async function pollDeliveryStatus(config, requestId) {
  if (!requestId) {
    return;
  }

  [2500, 10_000, 30_000, 60_000, 120_000].forEach((delayMs) => {
    windowlessDelay(delayMs).then(async () => {
      const db = getDatabase();
      const stillLogged = db.prepare("SELECT request_id FROM sms_logs WHERE request_id = ?").get(requestId);
      if (!stillLogged) {
        return;
      }

      const result = await fetchGatewaySmsStatus(config, requestId);

      const deliveryStatus = result.delivery_status || result.deliveryStatus || "";
      if (result.ok && deliveryStatus) {
        if (isFailedDeliveryStatus(deliveryStatus) || isFailedDeliveryStatus(result.status)) {
          moveFailedLogToOutbox(requestId, deliveryStatus, result.detail || "");
          return;
        }
        updateSmsDeliveryStatus(requestId, deliveryStatus, result.detail || "");
      }
    }).catch(() => {});
  });
}

async function fetchGatewaySmsStatus(config, requestId) {
  return fetchJson(
    `${gatewayUrl(config, "/sms-status")}?request_id=${encodeURIComponent(requestId)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${config.token}`,
      },
    },
    config.requestTimeoutMs
  );
}

async function waitForGatewayFinalSmsStatus(config, requestId) {
  for (const delayMs of [800, 1500, 2500, 4000]) {
    await windowlessDelay(delayMs);
    const result = await fetchGatewaySmsStatus(config, requestId);
    const deliveryStatus = result.delivery_status || result.deliveryStatus || result.status || "";
    if (!result.ok || !isPendingDeliveryStatus(deliveryStatus)) {
      return result;
    }
  }
  return fetchGatewaySmsStatus(config, requestId);
}

function windowlessDelay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function loadSmsLogsPage(limit = 500, offset = 0) {
  const db = getDatabase();
  const logs = db
    .prepare(`
      SELECT
        id,
        request_id,
        recipient,
        message,
        status,
        delivery_status AS deliveryStatus,
        detail,
        http_status AS httpStatus,
        gateway_status AS gatewayStatus,
        sent_by AS sentBy,
        device,
        station_id AS stationId,
        station_name AS stationName,
        province,
        region,
        incident_id AS incidentId,
        created_at AS createdAt
      FROM sms_logs
      ORDER BY created_at DESC, id DESC
      LIMIT ? OFFSET ?
    `)
    .all(limit, offset);
  const total = db.prepare("SELECT COUNT(*) AS count FROM sms_logs").get().count;
  return { logs, total };
}

function loadSmsLogs(limit = 500) {
  return loadSmsLogsPage(limit, 0).logs;
}

function loadAllSmsLogsForReport() {
  return loadSmsLogsPage(5000, 0).logs;
}

function outboxFromRow(row) {
  return {
    id: row.id,
    request_id: row.request_id,
    recipient: row.recipient,
    message: row.message,
    status: row.status,
    deliveryStatus: row.delivery_status,
    attempts: row.attempts,
    lastError: row.last_error,
    httpStatus: row.http_status,
    sentBy: row.sent_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    lastAttemptAt: row.last_attempt_at,
  };
}

function loadOutboxPage(limit = 500, offset = 0) {
  const db = getDatabase();
  const outbox = db
    .prepare(`
      SELECT
        id,
        request_id,
        recipient,
        message,
        status,
        delivery_status,
        attempts,
        last_error,
        http_status,
        sent_by,
        created_at,
        updated_at,
        last_attempt_at
      FROM sms_outbox
      ORDER BY created_at DESC, id DESC
      LIMIT ? OFFSET ?
    `)
    .all(limit, offset)
    .map(outboxFromRow);
  const total = db.prepare("SELECT COUNT(*) AS count FROM sms_outbox").get().count;
  return { outbox, total };
}

function loadOutbox(limit = 500) {
  return loadOutboxPage(limit, 0).outbox;
}

function normalizePhoneForMatch(value) {
  let digits = String(value || "").replace(/\D/g, "");
  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }
  if (digits.startsWith("63") && digits.length >= 12) {
    return `0${digits.slice(2).slice(-10)}`;
  }
  if (digits.length === 10 && digits.startsWith("9")) {
    return `0${digits}`;
  }
  if (digits.length > 11) {
    const lastTen = digits.slice(-10);
    if (lastTen.startsWith("9")) {
      return `0${lastTen}`;
    }
  }
  return digits;
}

function inboxFromRow(row) {
  return {
    id: row.id,
    sender: row.sender,
    stationId: row.station_id,
    stationName: row.station_name,
    province: row.province,
    region: row.region,
    municipality: row.municipality,
    message: row.message,
    receivedAt: row.received_at,
    gatewayMessageId: row.gateway_message_id,
    status: row.status,
    createdAt: row.created_at,
  };
}

function loadInboxPage(limit = 100, offset = 0) {
  const db = getDatabase();
  const safeLimit = Math.min(Math.max(Number(limit) || 100, 1), 500);
  const safeOffset = Math.max(Number(offset) || 0, 0);
  const inbox = db
    .prepare(`
      SELECT
        id,
        sender,
        station_id,
        station_name,
        province,
        region,
        municipality,
        message,
        received_at,
        gateway_message_id,
        status,
        created_at
      FROM sms_inbox
      ORDER BY received_at DESC, created_at DESC
      LIMIT ? OFFSET ?
    `)
    .all(safeLimit, safeOffset)
    .map(inboxFromRow);
  const total = db.prepare("SELECT COUNT(*) AS count FROM sms_inbox").get().count;
  return { inbox, total };
}

function loadInbox() {
  return loadInboxPage(100, 0).inbox;
}

function getSlmsData() {
  const rows = getDatabase().prepare("SELECT * FROM sms_inbox ORDER BY received_at DESC, created_at DESC").all();
  const seen = new Set();
  const readings = [];
  for (const row of rows) {
    const parsed = parseSlmsMessage(row.message);
    if (!parsed) continue;
    const key = JSON.stringify([row.station_id || normalizePhoneForMatch(row.sender), String(row.message || "").trim()]);
    if (seen.has(key)) continue;
    seen.add(key);
    readings.push({ ...inboxFromRow(row), ...parsed });
  }
  readings.sort((first, second) => second.readingTime.localeCompare(first.readingTime));
  return { ok: true, readings };
}

async function exportSlmsPdf(_event, payload) {
  const rows = Array.isArray(payload?.rows) ? payload.rows : [];
  if (!rows.length) return { ok: false, detail: "No readings to export." };
  const escape = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
  const cells = ["readingTime", "stationName", "sender", "waterLevel", "battery", "batteryBoost", "dry", "wet1", "wet2", "wet3", "page", "receivedAt", "message"];
  const tableRows = rows.map((row) => `<tr>${cells.map((key) => `<td>${escape(row[key])}</td>`).join("")}</tr>`).join("");
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>@page { size: A4 landscape; margin: 12mm; } body { font: 9px Arial, sans-serif; color: #172234; } h1 { font-size: 18px; margin: 0 0 5px; } p { color: #526174; margin: 0 0 14px; } table { width: 100%; border-collapse: collapse; table-layout: fixed; } th, td { border: 1px solid #d8e1eb; padding: 5px; text-align: left; overflow-wrap: anywhere; vertical-align: top; } th { background: #eaf1f8; } th:last-child { width: 24%; } thead { display: table-header-group; } tr { break-inside: avoid; }</style></head><body><h1>SLMS Data</h1><p>Filtered inbox readings · ${rows.length} records · ${escape(payload?.filters || "")}</p><table><thead><tr><th>Reading date / time</th><th>Station</th><th>Sender</th><th>Level (m)</th><th>Battery</th><th>Battery boost</th><th>Dry</th><th>Wet 1</th><th>Wet 2</th><th>Wet 3</th><th>Page</th><th>SMS received</th><th>Original message</th></tr></thead><tbody>${tableRows}</tbody></table></body></html>`;
  const page = encodeURIComponent(html);
  if (page.length > 1500000) return { ok: false, detail: "Too many readings for one PDF. Narrow the date or station filters and try again." };
  const printWindow = new BrowserWindow({ show: false, webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false } });
  try {
    await printWindow.loadURL(`data:text/html;charset=utf-8,${page}`);
    const pdf = await printWindow.webContents.printToPDF({ landscape: true, printBackground: true, pageSize: "A4" });
    return { ok: true, data: pdf.toString("base64") };
  } finally {
    if (!printWindow.isDestroyed()) printWindow.destroy();
  }
}

function loadAllInboxForReport() {
  return loadInboxPage(5000, 0).inbox;
}

function findStationForSender(db, sender) {
  const normalizedSender = normalizePhoneForMatch(sender);
  return db
    .prepare("SELECT * FROM stations")
    .all()
    .find((station) => normalizePhoneForMatch(station.phone) === normalizedSender);
}

function normalizeReceivedSms(raw) {
  const sender = String(raw.sender || raw.from || raw.phone || raw.address || "").trim();
  const message = String(raw.message || raw.body || raw.text || "").trim();
  const rawReceivedAt = String(raw.receivedAt || raw.received_at || raw.timestamp || raw.date || "").trim();
  const receivedAt = rawReceivedAt || localTimestamp();
  const gatewayMessageId = String(raw.id || raw.messageId || raw.message_id || "").trim();
  if (!sender || !message) {
    return null;
  }

  const contentSeed = gatewayMessageId
    ? `gateway:${gatewayMessageId}`
    : rawReceivedAt
      ? `${normalizePhoneForMatch(sender)}|${message}|${rawReceivedAt}`
      : `${normalizePhoneForMatch(sender)}|${message}`;
  return {
    id: `inbox-${createHash("sha256").update(contentSeed).digest("hex")}`,
    sender,
    message,
    receivedAt,
    gatewayMessageId,
    hasSourceTimestamp: Boolean(rawReceivedAt),
  };
}

function inboxSource(id) {
  if (String(id || "").startsWith("rx-")) return "receiver";
  if (String(id || "").startsWith("device-inbox-")) return "device";
  return "";
}

function inboxPairMatches(first, second) {
  const firstSource = inboxSource(first.gateway_message_id || first.gatewayMessageId);
  const secondSource = inboxSource(second.gateway_message_id || second.gatewayMessageId);
  const firstTime = Date.parse(first.received_at || first.receivedAt || "");
  const secondTime = Date.parse(second.received_at || second.receivedAt || "");
  const sender = normalizePhoneForMatch(first.sender);
  return Boolean(firstSource && secondSource && firstSource !== secondSource && sender &&
    sender === normalizePhoneForMatch(second.sender) &&
    String(first.message || "").trim() === String(second.message || "").trim() &&
    Number.isFinite(firstTime) && Number.isFinite(secondTime) && Math.abs(firstTime - secondTime) <= 10000);
}

function dedupeSmsInbox(db = getDatabase()) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const rows = db.prepare("SELECT * FROM sms_inbox ORDER BY created_at ASC, id ASC").all();
    const removed = new Set();
    const addAlias = db.prepare("INSERT OR IGNORE INTO sms_inbox_aliases (gateway_message_id, inbox_id) VALUES (?, ?)");
    const moveAliases = db.prepare("UPDATE OR IGNORE sms_inbox_aliases SET inbox_id = ? WHERE inbox_id = ?");
    const deleteRow = db.prepare("DELETE FROM sms_inbox WHERE id = ?");
    const keepRead = db.prepare("UPDATE sms_inbox SET status = 'Read', read_status = 'Read' WHERE id = ?");
    const merge = (first, second) => {
      if (first.status === "Read" || first.read_status === "Read" || second.status === "Read" || second.read_status === "Read") keepRead.run(first.id);
      moveAliases.run(first.id, second.id);
      if (second.gateway_message_id) addAlias.run(second.gateway_message_id, first.id);
      deleteRow.run(second.id);
      removed.add(second.id);
    };
    const byGatewayId = new Map();
    for (const row of rows) {
      if (!row.gateway_message_id) continue;
      const existing = byGatewayId.get(row.gateway_message_id);
      if (existing) merge(existing, row);
      else byGatewayId.set(row.gateway_message_id, row);
    }
    const remaining = rows.filter((row) => !removed.has(row.id));
    const aliasesFor = db.prepare("SELECT gateway_message_id FROM sms_inbox_aliases WHERE inbox_id = ?");
    const hasSource = (row, source) => inboxSource(row.gateway_message_id) === source || aliasesFor.all(row.id).some((alias) => inboxSource(alias.gateway_message_id) === source);
    const groups = new Map();
    for (const row of remaining) {
      const key = JSON.stringify([normalizePhoneForMatch(row.sender), String(row.message || "").trim()]);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(row);
    }
    for (const row of remaining) {
      if (removed.has(row.id)) continue;
      const group = groups.get(JSON.stringify([normalizePhoneForMatch(row.sender), String(row.message || "").trim()]));
      const matches = group.filter((candidate) => candidate.id !== row.id && !removed.has(candidate.id) && inboxPairMatches(row, candidate) && !hasSource(row, inboxSource(candidate.gateway_message_id)) && !hasSource(candidate, inboxSource(row.gateway_message_id)));
      if (matches.length !== 1) continue;
      const other = matches[0];
      const reverse = group.filter((candidate) => candidate.id !== other.id && !removed.has(candidate.id) && inboxPairMatches(other, candidate) && !hasSource(other, inboxSource(candidate.gateway_message_id)) && !hasSource(candidate, inboxSource(other.gateway_message_id)));
      if (reverse.length === 1) merge(row, other);
    }
    for (const row of remaining) {
      if (!removed.has(row.id) && row.gateway_message_id) addAlias.run(row.gateway_message_id, row.id);
    }
    db.exec("COMMIT");
    return removed.size;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

function saveInboxMessage(db, message) {
  const station = findStationForSender(db, message.sender);
  const gatewayId = message.gatewayMessageId || message.id;
  let existing =
    (message.gatewayMessageId && db.prepare("SELECT sms_inbox.* FROM sms_inbox_aliases JOIN sms_inbox ON sms_inbox.id = sms_inbox_aliases.inbox_id WHERE sms_inbox_aliases.gateway_message_id = ?").get(message.gatewayMessageId)) ||
    db
      .prepare("SELECT * FROM sms_inbox WHERE id = ? OR gateway_id = ? OR (? <> '' AND gateway_message_id = ?) LIMIT 1")
      .get(message.id, gatewayId, message.gatewayMessageId, message.gatewayMessageId);
  if (!existing && inboxSource(message.gatewayMessageId)) {
    const source = inboxSource(message.gatewayMessageId);
    const aliasesFor = db.prepare("SELECT gateway_message_id FROM sms_inbox_aliases WHERE inbox_id = ?");
    const candidates = db.prepare("SELECT * FROM sms_inbox WHERE message = ?").all(message.message)
      .filter((row) => inboxPairMatches(row, message) && !aliasesFor.all(row.id).some((alias) => inboxSource(alias.gateway_message_id) === source));
    if (candidates.length === 1) existing = candidates[0];
  }
  if (!existing && !message.gatewayMessageId && message.hasSourceTimestamp) {
    const candidates = db.prepare("SELECT * FROM sms_inbox WHERE gateway_message_id = '' AND message = ? AND received_at = ?").all(message.message, message.receivedAt)
      .filter((row) => normalizePhoneForMatch(row.sender) === normalizePhoneForMatch(message.sender));
    if (candidates.length === 1) existing = candidates[0];
  }

  if (existing) {
    const receivedAt = existing.received_at || message.receivedAt;
    db.prepare(`
      UPDATE sms_inbox
      SET
        gateway_id = COALESCE(NULLIF(?, ''), gateway_id),
        sender = ?,
        station_id = ?,
        station_name = ?,
        province = ?,
        region = ?,
        municipality = ?,
        matched_station_id = ?,
        message = ?,
        received_at = ?,
        gateway_message_id = COALESCE(NULLIF(?, ''), gateway_message_id)
      WHERE id = ?
    `).run(
      existing.gateway_id || gatewayId,
      message.sender,
      station?.id || "",
      station?.name || "",
      station?.province || "",
      station?.region || "",
      station?.municipality || "",
      station?.id || "",
      message.message,
      receivedAt,
      existing.gateway_message_id || message.gatewayMessageId,
      existing.id
    );
    if (message.gatewayMessageId) db.prepare("INSERT OR IGNORE INTO sms_inbox_aliases (gateway_message_id, inbox_id) VALUES (?, ?)").run(message.gatewayMessageId, existing.id);
    return 0;
  }

  const result = db.prepare(`
    INSERT INTO sms_inbox (
      id,
      gateway_id,
      sender,
      station_id,
      station_name,
      province,
      region,
      municipality,
      matched_station_id,
      message,
      received_at,
      gateway_message_id,
      status,
      read_status,
      created_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Unread', 'Unread', ?)
    ON CONFLICT(id) DO UPDATE SET
      gateway_id = excluded.gateway_id,
      sender = excluded.sender,
      station_id = excluded.station_id,
      station_name = excluded.station_name,
      province = excluded.province,
      region = excluded.region,
      municipality = excluded.municipality,
      matched_station_id = excluded.matched_station_id,
      message = excluded.message,
      received_at = excluded.received_at,
      gateway_message_id = excluded.gateway_message_id
  `).run(
    message.id,
    gatewayId,
    message.sender,
    station?.id || "",
    station?.name || "",
    station?.province || "",
    station?.region || "",
    station?.municipality || "",
    station?.id || "",
    message.message,
    message.receivedAt,
    message.gatewayMessageId,
    localTimestamp()
  );
  if (message.gatewayMessageId) db.prepare("INSERT OR IGNORE INTO sms_inbox_aliases (gateway_message_id, inbox_id) VALUES (?, ?)").run(message.gatewayMessageId, message.id);
  return Number(result.changes || 0);
}

function enqueueOutboxMessage(db, recipient, message, index = 0, actor = "Admin") {
  const now = Date.now();
  const timestamp = localTimestamp();
  const id = `outbox-${now}-${index + 1}-${Math.random().toString(16).slice(2, 8)}`;
  const requestId = `REQ-${now}-${index + 1}`;

  db.prepare(`
    INSERT INTO sms_outbox (id, request_id, recipient, message, status, delivery_status, sent_by, created_at, updated_at)
    VALUES (?, ?, ?, ?, 'Pending', 'Pending', ?, ?, ?)
  `).run(id, requestId, recipient, message, actor, timestamp, timestamp);

  return db.prepare("SELECT * FROM sms_outbox WHERE id = ?").get(id);
}

function updateOutboxStatus(db, id, status, extra = {}) {
  const now = localTimestamp();
  db.prepare(`
    UPDATE sms_outbox
    SET
      status = ?,
      delivery_status = ?,
      last_error = ?,
      http_status = ?,
      updated_at = ?,
      last_attempt_at = COALESCE(?, last_attempt_at)
    WHERE id = ?
  `).run(
    status,
    extra.deliveryStatus || status,
    extra.lastError || "",
    extra.httpStatus ?? null,
    now,
    extra.lastAttemptAt || null,
    id
  );
}

async function processOutboxRow(row, config = loadConfig(), actor = row.sent_by || "Admin", allowedStatuses = ["Pending", "Failed"]) {
  const db = getDatabase();
  const current = db.prepare("SELECT * FROM sms_outbox WHERE id = ?").get(row.id);
  if (!current) {
    return normalizeError("OUTBOX_NOT_FOUND", "Outbox message not found.", { id: row.id });
  }

  if (current.status === "Cancelled") {
    return normalizeError("OUTBOX_CANCELLED", "Outbox message is cancelled.", {
      outbox: outboxFromRow(current),
    });
  }

  if (!allowedStatuses.includes(current.status)) {
    return normalizeError("OUTBOX_NOT_RETRYABLE", "This Outbox message is no longer available for retry.", {
      outbox: outboxFromRow(current),
    });
  }
  if (current.status === "Pending" && current.delivery_status === "Unconfirmed") {
    return normalizeError("SMS_CONFIRMATION_PENDING", "The phone may already have sent this SMS. Check its status before retrying.", {
      outbox: outboxFromRow(current),
    });
  }
  if (current.status === "Failed" && /gateway request timed out|gateway_timeout|cannot connect to the android gateway|gateway_unreachable|gateway returned non-json|invalid_gateway_response/i.test(String(current.last_error || ""))) {
    const pendingDetail = "Previous gateway response was inconclusive. The phone may have sent this SMS; check its status before retrying.";
    updateOutboxStatus(db, current.id, "Pending", { deliveryStatus: "Unconfirmed", lastError: pendingDetail });
    logAudit("SMS_PENDING", actor, current.recipient, pendingDetail);
    scheduleOutboxStatusChecks(config, current.id);
    return normalizeError("SMS_CONFIRMATION_PENDING", pendingDetail, { pending: true, outbox: outboxFromRow({ ...current, status: "Pending", delivery_status: "Unconfirmed", last_error: pendingDetail }) });
  }

  const attempts = Number(current.attempts || 0) + 1;
  const attemptTimestamp = localTimestamp();
  db.prepare(`
    UPDATE sms_outbox
    SET status = 'Sending',
        delivery_status = 'Sending',
        attempts = ?,
        last_error = '',
        http_status = NULL,
        updated_at = ?,
        last_attempt_at = ?
    WHERE id = ?
  `).run(attempts, attemptTimestamp, attemptTimestamp, current.id);

  const result = await fetchJson(
    gatewayUrl(config, "/send-sms"),
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        request_id: current.request_id,
        recipient: current.recipient,
        message: current.message,
      }),
    },
    config.requestTimeoutMs
  );

  const sendResult = {
    id: current.id,
    recipient: current.recipient,
    status: result.status || "GATEWAY_ERROR",
    deliveryStatus: result.delivery_status || result.deliveryStatus || result.status || "GATEWAY_ERROR",
    detail: result.detail || "",
    request_id: result.request_id || current.request_id,
    httpStatus: result.httpStatus,
  };
  let finalResult = result;
  if (result.ok && isPendingDeliveryStatus(sendResult.deliveryStatus)) {
    finalResult = await waitForGatewayFinalSmsStatus(config, sendResult.request_id);
    sendResult.status = finalResult.status || sendResult.status;
    sendResult.deliveryStatus =
      finalResult.delivery_status || finalResult.deliveryStatus || sendResult.deliveryStatus;
    sendResult.detail = finalResult.detail || sendResult.detail;
    sendResult.httpStatus = finalResult.httpStatus ?? sendResult.httpStatus;
  }
  sendResult.ok = isGatewaySendAccepted(finalResult, sendResult.deliveryStatus);

  if (sendResult.ok) {
    logSmsAttempt({
      ...sendResult,
      message: current.message,
      gatewayStatus: finalResult.status || "SENT",
      deliveryStatus: sendResult.deliveryStatus,
      sentBy: actor,
      device: finalResult.device || result.device || "",
    });
    logAudit("SMS_SENT", actor, current.recipient, current.message);
    db.prepare("DELETE FROM sms_outbox WHERE id = ?").run(current.id);
    pollDeliveryStatus(config, sendResult.request_id);
    return sendResult;
  }

  const confirmedFailure = finalResult.ok && (isFailedDeliveryStatus(finalResult.delivery_status || finalResult.deliveryStatus) || isFailedDeliveryStatus(finalResult.status));
  const ambiguousRequest = !result.ok && (!result.httpStatus || result.httpStatus >= 500 || [408, 429].includes(result.httpStatus));
  if (!confirmedFailure && ((result.ok && !sendResult.ok) || ambiguousRequest)) {
    const pendingDetail = "SMS status is unconfirmed. The phone may have sent it; check the gateway before retrying.";
    updateOutboxStatus(db, current.id, "Pending", {
      deliveryStatus: "Unconfirmed",
      lastError: pendingDetail,
      httpStatus: sendResult.httpStatus,
      lastAttemptAt: localTimestamp(),
    });
    logAudit("SMS_PENDING", actor, current.recipient, pendingDetail);
    scheduleOutboxStatusChecks(config, current.id);
    return { ...sendResult, status: "SMS_CONFIRMATION_PENDING", deliveryStatus: "Unconfirmed", detail: pendingDetail, pending: true, ok: false };
  }

  updateOutboxStatus(db, current.id, "Failed", {
    deliveryStatus: "Failed",
    lastError: sendResult.detail || sendResult.status,
    httpStatus: sendResult.httpStatus,
    lastAttemptAt: localTimestamp(),
  });
  logAudit("SMS_FAILED", actor, current.recipient, sendResult.detail || sendResult.status);

  return sendResult;
}

function publicConfig(config = loadConfig()) {
  return {
    adbPath: config.adbPath,
    gatewayMode: config.gatewayMode || "legacy",
    desktopPort: config.desktopPort,
    androidPort: config.androidPort,
    deviceSerial: config.deviceSerial,
    gatewaySimNumber: config.gatewaySimNumber || "",
    gatewayHost: config.gatewayHost,
    theme: config.theme || "light",
    screensaverEnabled: config.screensaverEnabled !== false,
    maxMessageLength: config.maxMessageLength,
    requestTimeoutMs: config.requestTimeoutMs,
    aboutApplication: config.aboutApplication || DEFAULT_CONFIG.aboutApplication,
    aboutSubtitle: config.aboutSubtitle || DEFAULT_CONFIG.aboutSubtitle,
    aboutDescription: config.aboutDescription || DEFAULT_CONFIG.aboutDescription,
    aboutVersion: config.aboutVersion || DEFAULT_CONFIG.aboutVersion,
    aboutDevelopedBy: config.aboutDevelopedBy || DEFAULT_CONFIG.aboutDevelopedBy,
    aboutDevelopedFor: config.aboutDevelopedFor || DEFAULT_CONFIG.aboutDevelopedFor,
    aboutDateDeveloped: config.aboutDateDeveloped || DEFAULT_CONFIG.aboutDateDeveloped,
    aboutLastUpdated: config.aboutLastUpdated || DEFAULT_CONFIG.aboutLastUpdated,
    tokenConfigured: Boolean(config.token),
    tokenIsDefault: config.token === DEFAULT_CONFIG.token,
  };
}

function gatewayUrl(config, pathname) {
  return `http://${config.gatewayHost}:${config.desktopPort}${pathname}`;
}

function normalizeError(status, detail, extra = {}) {
  return { ok: false, status, detail, ...extra };
}

function normalizeSuccess(status, detail, extra = {}) {
  return { ok: true, status, detail, ...extra };
}

function actorFromPayload(payload) {
  return String(payload?.operator || payload?.actor || "Admin").trim() || "Admin";
}

function roleForActor(actor) {
  try {
    const row = getDatabase()
      .prepare("SELECT role FROM app_users WHERE name = ? AND status = 'Active'")
      .get(actor);
    return row?.role || "Viewer";
  } catch {
    return actor === "Admin" ? "Admin" : "Viewer";
  }
}

function authorizeActor(actor, allowedRoles) {
  const role = roleForActor(actor);
  if (!allowedRoles.includes(role)) {
    return normalizeError("UNAUTHORIZED_OPERATOR", `${role} is not allowed to perform this action.`);
  }
  return null;
}

function logAudit(eventType, actor = "Admin", target = "", detail = "") {
  try {
    const db = getDatabase();
    db.prepare(`
      INSERT INTO audit_events (event_type, actor, target, detail, created_at)
      VALUES (?, ?, ?, ?, ?)
    `).run(eventType, actor, target, detail, localTimestamp());
  } catch (error) {
    console.error("Failed to write audit event:", error);
  }
}

function loadAuditEvents(limit = 500) {
  return getDatabase()
    .prepare(`
      SELECT id, event_type AS eventType, actor, target, detail, created_at AS createdAt
      FROM audit_events
      ORDER BY created_at DESC, id DESC
      LIMIT ?
    `)
    .all(limit);
}

function loadUsers() {
  return getDatabase()
    .prepare("SELECT id, name, role, status FROM app_users ORDER BY role, name")
    .all();
}

function addMinutes(date, minutes) {
  return new Date(date.getTime() + minutes * 60 * 1000);
}

function formatLocalTimeOnly(timestamp) {
  if (!timestamp) {
    return "";
  }
  const date = new Date(String(timestamp).replace(" ", "T"));
  if (Number.isNaN(date.getTime())) {
    return timestamp;
  }
  return date.toLocaleTimeString("en-PH", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

async function sendSecurityPinAlert({ operator, attempts, lockedUntil = "", detail = "" }) {
  const config = loadConfig();
  const timestamp = localTimestamp();
  const lockText = lockedUntil ? ` Account locked until ${formatLocalTimeOnly(lockedUntil)}.` : "";
  const message =
    `CTAS SECURITY ALERT: Failed PIN attempt for operator "${operator || "Unknown"}". ` +
    `Attempts: ${attempts}/${PIN_MAX_FAILED_ATTEMPTS}. Time: ${timestamp}. PC: ${os.hostname()}.${lockText}`;

  try {
    const forwarding = await ensureForwarding(config);
    if (!forwarding.ok) {
      logAudit(
        "PIN_ALERT_SMS_FAILED",
        operator || "Unknown",
        PIN_SECURITY_ALERT_RECIPIENT,
        forwarding.detail || "ADB forwarding failed for PIN alert."
      );
      return forwarding;
    }

    const result = await fetchJson(
      gatewayUrl(config, "/send-sms"),
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${config.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          request_id: `pin-alert-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
          recipient: PIN_SECURITY_ALERT_RECIPIENT,
          message,
        }),
      },
      config.requestTimeoutMs
    );

    if (result.ok && !isFailedDeliveryStatus(result.status) && !isFailedDeliveryStatus(result.delivery_status)) {
      logAudit("PIN_ALERT_SMS_SENT", operator || "Unknown", PIN_SECURITY_ALERT_RECIPIENT, detail || message);
    } else {
      logAudit(
        "PIN_ALERT_SMS_FAILED",
        operator || "Unknown",
        PIN_SECURITY_ALERT_RECIPIENT,
        result.detail || result.status || "Gateway did not accept PIN alert SMS."
      );
    }
    return result;
  } catch (error) {
    logAudit("PIN_ALERT_SMS_FAILED", operator || "Unknown", PIN_SECURITY_ALERT_RECIPIENT, error.message);
    return normalizeError("PIN_ALERT_SMS_FAILED", error.message);
  }
}

function queueSecurityPinAlert(payload) {
  sendSecurityPinAlert(payload).catch((error) => {
    console.error("PIN security alert failed:", error);
  });
}

async function verifyOperatorPin(_event, payload = {}) {
  const operator = String(payload.operator || "").trim();
  const pinCode = String(payload.pinCode || "").trim();
  if (!operator || !pinCode) {
    return normalizeError("PIN_REQUIRED", "Operator and PIN are required.");
  }

  const db = getDatabase();
  const row = db
    .prepare(`
      SELECT name, role, status, pin_code, failed_pin_attempts, locked_until
      FROM app_users
      WHERE name = ?
    `)
    .get(operator);

  if (!row || row.status === "Inactive") {
    logAudit("PIN_FAILED", operator || "Unknown", "Operator PIN", "Invalid PIN attempt for missing or inactive operator.");
    queueSecurityPinAlert({
      operator: operator || "Unknown",
      attempts: 1,
      detail: "Invalid PIN attempt for missing or inactive operator.",
    });
    return normalizeError("PIN_INVALID", "Invalid operator PIN.");
  }

  const now = new Date();
  const nowText = localTimestamp(now);
  const lockedUntil = String(row.locked_until || "");
  if (lockedUntil && lockedUntil > nowText) {
    logAudit("PIN_LOCKED", row.name, row.role, `PIN entry blocked until ${lockedUntil}.`);
    return normalizeError(
      "PIN_LOCKED",
      `Account locked. Try again at ${formatLocalTimeOnly(lockedUntil)}.`,
      { lockedUntil }
    );
  }

  if (lockedUntil && lockedUntil <= nowText) {
    db.prepare(`
      UPDATE app_users
      SET failed_pin_attempts = 0, locked_until = ''
      WHERE name = ?
    `).run(row.name);
    row.failed_pin_attempts = 0;
    row.locked_until = "";
  }

  if (String(row.pin_code || "") !== pinCode) {
    const attempts = Number(row.failed_pin_attempts || 0) + 1;
    const shouldLock = attempts >= PIN_MAX_FAILED_ATTEMPTS;
    const nextLockedUntil = shouldLock ? localTimestamp(addMinutes(now, PIN_LOCKOUT_MINUTES)) : "";

    db.prepare(`
      UPDATE app_users
      SET failed_pin_attempts = ?,
          locked_until = ?,
          last_failed_pin_at = ?
      WHERE name = ?
    `).run(attempts, nextLockedUntil, nowText, row.name);

    const remaining = Math.max(0, PIN_MAX_FAILED_ATTEMPTS - attempts);
    logAudit(
      "PIN_FAILED",
      row.name,
      row.role,
      shouldLock
        ? `Invalid PIN. Account locked until ${nextLockedUntil}.`
        : `Invalid PIN. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`
    );
    if (shouldLock) {
      logAudit("PIN_LOCKED", row.name, row.role, `Account locked for ${PIN_LOCKOUT_MINUTES} minutes.`);
    }
    queueSecurityPinAlert({
      operator: row.name,
      attempts,
      lockedUntil: nextLockedUntil,
      detail: shouldLock
        ? `Invalid PIN. Account locked until ${nextLockedUntil}.`
        : `Invalid PIN. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`,
    });

    if (shouldLock) {
      return normalizeError(
        "PIN_LOCKED",
        `Invalid PIN. Account locked for ${PIN_LOCKOUT_MINUTES} minutes. Try again at ${formatLocalTimeOnly(nextLockedUntil)}.`,
        { attempts, lockedUntil: nextLockedUntil }
      );
    }

    return normalizeError(
      "PIN_INVALID",
      `Invalid operator PIN. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`,
      { attempts, remaining }
    );
  }

  db.prepare(`
    UPDATE app_users
    SET failed_pin_attempts = 0,
        locked_until = '',
        last_failed_pin_at = '',
        last_login_at = ?
    WHERE name = ?
  `).run(nowText, row.name);

  logAudit("PIN_VERIFIED", row.name, row.role, "Operator PIN verified.");
  const result = { operator: row.name, role: row.role };
  if (payload.purpose === "guest-send") {
    if (!["Admin", "Operator"].includes(row.role) || !_event?.sender?.id) {
      return normalizeError("UNAUTHORIZED_OPERATOR", "An authorized operator is required to send SMS.");
    }
    const nowMs = Date.now();
    for (const [token, authorization] of guestSendAuthorizations) {
      if (authorization.expiresAt <= nowMs || authorization.senderId === _event.sender.id) guestSendAuthorizations.delete(token);
    }
    const token = randomBytes(32).toString("hex");
    guestSendAuthorizations.set(token, { operator: row.name, senderId: _event.sender.id, expiresAt: nowMs + 120000 });
    result.guestAuthorizationToken = token;
  }
  return normalizeSuccess("PIN_VERIFIED", "Operator PIN verified.", result);
}

function backupDatabase(_event, payload = {}) {
  const actor = actorFromPayload(payload);
  const authorization = authorizeActor(actor, ["Admin"]);
  if (authorization) {
    return authorization;
  }

  ensureUserDataDir();
  fs.mkdirSync(getBackupDir(), { recursive: true });
  if (database) {
    database.exec("PRAGMA wal_checkpoint(TRUNCATE)");
    database.close();
    database = undefined;
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupPath = path.join(getBackupDir(), `sms_desktop-${stamp}.db`);
  fs.copyFileSync(getDatabasePath(), backupPath);
  getDatabase();
  logAudit("DATABASE_BACKUP", actor, backupPath, "Database backup created.");
  return normalizeSuccess("BACKUP_CREATED", `Backup created: ${backupPath}`, { backupPath });
}

function restoreLatestBackup(_event, payload = {}) {
  const actor = actorFromPayload(payload);
  const authorization = authorizeActor(actor, ["Admin"]);
  if (authorization) {
    return authorization;
  }

  const backups = fs.existsSync(getBackupDir())
    ? fs
        .readdirSync(getBackupDir())
        .filter((file) => file.endsWith(".db"))
        .map((file) => path.join(getBackupDir(), file))
        .sort((first, second) => fs.statSync(second).mtimeMs - fs.statSync(first).mtimeMs)
    : [];

  if (backups.length === 0) {
    return normalizeError("NO_BACKUP_FOUND", "No database backup was found.");
  }

  if (database) {
    database.close();
    database = undefined;
  }

  fs.copyFileSync(getDatabasePath(), `${getDatabasePath()}.before-restore-${Date.now()}`);
  fs.copyFileSync(backups[0], getDatabasePath());
  getDatabase();
  logAudit("DATABASE_RESTORE", actor, backups[0], "Latest database backup restored.");
  return normalizeSuccess("BACKUP_RESTORED", "Latest database backup restored. Restart the app if data looks stale.", {
    backupPath: backups[0],
  });
}

function validateSmsPayload(payload, config) {
  const recipients = normalizeSmsRecipients(payload);
  const messages = normalizeSmsMessages(payload, recipients);

  if (recipients.length < 1) {
    return normalizeError(
      "INVALID_RECIPIENT_COUNT",
      "SMS must have at least one recipient.",
      { recipients }
    );
  }

  if (!recipients.every((recipient) => /^(09\d{9}|\+639\d{9})$/.test(recipient))) {
    return normalizeError(
      "INVALID_RECIPIENT",
      "Each recipient must use 09XXXXXXXXX or +639XXXXXXXXX format.",
      { recipients }
    );
  }

  const missingMessages = recipients.filter((recipient) => !messages[recipient]);
  if (missingMessages.length > 0) {
    return normalizeError("INVALID_MESSAGE", "Message must not be empty.", { recipients: missingMessages });
  }

  const longMessages = recipients.filter((recipient) => messages[recipient].length > config.maxMessageLength);
  if (longMessages.length > 0) {
    return normalizeError(
      "MESSAGE_TOO_LONG",
      `Message must not exceed ${config.maxMessageLength} characters.`,
      { recipients: longMessages }
    );
  }

  return null;
}

function normalizeSmsRecipients(payload) {
  if (Array.isArray(payload?.recipients)) {
    return payload.recipients.map((recipient) => String(recipient || "").trim()).filter(Boolean);
  }

  return String(payload?.recipient || "")
    .split(/[\n,;]+/)
    .map((recipient) => recipient.trim())
    .filter(Boolean);
}

function normalizeSmsMessages(payload, recipients = normalizeSmsRecipients(payload)) {
  const fallback = String(payload?.message || "").trim();
  const source = payload?.messages && typeof payload.messages === "object" ? payload.messages : {};

  return recipients.reduce((messages, recipient) => {
    messages[recipient] = String(source[recipient] || fallback).trim();
    return messages;
  }, {});
}

function selectedDeviceArgs(config, device) {
  const serial = config.deviceSerial || device?.serial;
  return serial ? ["-s", serial] : [];
}

async function runAdb(args, config = loadConfig()) {
  try {
    const { stdout, stderr } = await execFileAsync(config.adbPath, args, {
      windowsHide: true,
      timeout: 10000,
    });
    return normalizeSuccess("ADB_OK", "ADB command completed.", { stdout, stderr });
  } catch (error) {
    return normalizeError(
      "ADB_ERROR",
      error.stderr || error.message || "ADB command failed.",
      {
        stdout: error.stdout || "",
        stderr: error.stderr || "",
      }
    );
  }
}

async function readAndroidDeviceDetails(config = loadConfig(), device) {
  const args = selectedDeviceArgs(config, device);
  const [model, version, battery] = await Promise.all([
    runAdb([...args, "shell", "getprop", "ro.product.model"], config),
    runAdb([...args, "shell", "getprop", "ro.build.version.release"], config),
    runAdb([...args, "shell", "dumpsys", "battery"], config),
  ]);

  const levelMatch = battery.stdout?.match(/level:\s*(\d+)/i);
  const statusMatch = battery.stdout?.match(/status:\s*(\d+)/i);
  const statusMap = {
    2: "Charging",
    3: "Discharging",
    4: "Not charging",
    5: "Full",
  };

  return {
    model: model.ok ? model.stdout.trim() : "",
    androidVersion: version.ok ? version.stdout.trim() : "",
    batteryLevel: levelMatch ? `${levelMatch[1]}%` : "",
    batteryStatus: statusMatch ? statusMap[Number(statusMatch[1])] || "" : "",
  };
}

function parseAdbDevices(stdout) {
  return stdout
    .split(/\r?\n/)
    .slice(1)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [serial, state] = line.split(/\s+/);
      return { serial, state };
    });
}

async function getSelectedDevice(config = loadConfig()) {
  const adbResult = await runAdb(["devices"], config);
  if (!adbResult.ok) {
    return adbResult;
  }

  const devices = parseAdbDevices(adbResult.stdout);
  const authorized = devices.filter((device) => device.state === "device");
  const unauthorized = devices.filter((device) => device.state === "unauthorized");

  if (unauthorized.length > 0) {
    return normalizeError(
      "ADB_UNAUTHORIZED",
      "USB debugging is not authorized on the Android device.",
      { devices }
    );
  }

  if (config.deviceSerial) {
    const configured = authorized.find((device) => device.serial === config.deviceSerial);
    if (!configured) {
      return normalizeError(
        "ADB_DEVICE_NOT_FOUND",
        `Configured Android device ${config.deviceSerial} is not connected.`,
        { devices }
      );
    }
    return normalizeSuccess("ADB_DEVICE_READY", "Configured Android device is ready.", {
      device: configured,
      devices,
    });
  }

  if (authorized.length === 0) {
    return normalizeError("ADB_NO_DEVICE", "No authorized Android device is connected.", { devices });
  }

  if (authorized.length > 1) {
    return normalizeError(
      "ADB_MULTIPLE_DEVICES",
      "Multiple Android devices are connected. Set deviceSerial in config.json.",
      { devices }
    );
  }

  return normalizeSuccess("ADB_DEVICE_READY", "Android device is ready.", {
    device: authorized[0],
    devices,
  });
}

async function fetchJson(url, options, timeoutMs) {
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
        return normalizeError("INVALID_GATEWAY_RESPONSE", "Gateway returned non-JSON data.");
      }
    }

    return {
      ok: response.ok,
      httpStatus: response.status,
      ...body,
    };
  } catch (error) {
    if (error.name === "AbortError") {
      return normalizeError("GATEWAY_TIMEOUT", "Android gateway request timed out.");
    }

    return normalizeError(
      "GATEWAY_UNREACHABLE",
      "Cannot connect to the Android gateway. Check ADB forwarding and the gateway app."
    );
  } finally {
    clearTimeout(timeout);
  }
}

async function testAdb() {
  const config = loadConfig();
  const device = await getSelectedDevice(config);
  if (!device.ok) {
    return device;
  }

  const details = await readAndroidDeviceDetails(config, device.device);
  return normalizeSuccess("ADB_READY", "Android device is connected and authorized.", {
    device: device.device,
    devices: device.devices,
    details,
  });
}

async function startForwarding() {
  const config = loadConfig();
  const device = await getSelectedDevice(config);
  if (!device.ok) {
    return device;
  }

  const args = [
    ...selectedDeviceArgs(config, device.device),
    "forward",
    `tcp:${config.desktopPort}`,
    `tcp:${config.androidPort}`,
  ];
  const result = await runAdb(args, config);

  if (!result.ok) {
    return result;
  }

  return normalizeSuccess(
    "ADB_FORWARD_READY",
    `Forwarding desktop port ${config.desktopPort} to Android port ${config.androidPort}.`,
    { device: device.device }
  );
}

async function ensureForwarding(config = loadConfig()) {
  const device = await getSelectedDevice(config);
  if (!device.ok) {
    return device;
  }

  const args = [
    ...selectedDeviceArgs(config, device.device),
    "forward",
    `tcp:${config.desktopPort}`,
    `tcp:${config.androidPort}`,
  ];
  const result = await runAdb(args, config);
  if (!result.ok) {
    return result;
  }

  return normalizeSuccess(
    "ADB_FORWARD_READY",
    `Forwarding desktop port ${config.desktopPort} to Android port ${config.androidPort}.`,
    { device: device.device }
  );
}

async function testGateway(options = {}) {
  const config = loadConfig();
  const forwarding = await ensureForwarding(config);
  if (!forwarding.ok) {
    return normalizeError(
      forwarding.status || "ADB_FORWARD_ERROR",
      forwarding.detail || "ADB forwarding could not be started.",
      forwarding
    );
  }

  const result = await fetchJson(
    gatewayUrl(config, "/health"),
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${config.token}`,
      },
    },
    config.requestTimeoutMs
  );

  const healthStatus = String(result.status || result.gatewayStatus || result.gateway_status || "").trim().toUpperCase();
  const gatewayHealthy =
    result.ok &&
    (!healthStatus ||
      ["OK", "READY", "RUNNING", "ONLINE", "HEALTHY"].includes(healthStatus) ||
      result.ready === true ||
      result.running === true);

  if (gatewayHealthy) {
    if (options.syncInbox !== false && (config.gatewayMode || "legacy") === "v2") {
      syncInboxFromGateway(config).catch((error) => {
        console.warn("Gateway V2 inbox background sync failed:", error.message);
      });
    }
    return normalizeSuccess("GATEWAY_READY", "Android gateway is reachable.", result);
  }

  return normalizeError(
    result.status || "GATEWAY_ERROR",
    result.detail || "Android gateway is not ready.",
    result
  );
}

async function sendSms(_event, payload) {
  let actor = actorFromPayload(payload);
  const isGuest = actor === "__guest__";
  if (isGuest) {
    const token = String(payload?.guestAuthorizationToken || "");
    const guestAuthorization = guestSendAuthorizations.get(token);
    guestSendAuthorizations.delete(token);
    if (!guestAuthorization || guestAuthorization.senderId !== _event?.sender?.id || guestAuthorization.expiresAt <= Date.now()) {
      return normalizeError("GUEST_CONFIRMATION_REQUIRED", "Confirm this send with an authorized operator PIN.");
    }
    actor = guestAuthorization.operator;
  }
  const authorization = authorizeActor(actor, ["Admin", "Operator"]);
  if (authorization) {
    return authorization;
  }

  const config = loadConfig();
  const validation = validateSmsPayload(payload, config);
  if (validation) {
    return validation;
  }

  const forwarding = await ensureForwarding(config);
  if (!forwarding.ok) {
    return normalizeError(
      forwarding.status || "ADB_FORWARD_ERROR",
      forwarding.detail || "ADB forwarding could not be started."
    );
  }

  const recipients = normalizeSmsRecipients(payload);
  const messages = normalizeSmsMessages(payload, recipients);
  const db = getDatabase();
  const sendActor = isGuest ? `${actor} (Guest)` : actor;
  const outboxRows = recipients.map((recipient, index) =>
    enqueueOutboxMessage(db, recipient, messages[recipient], index, sendActor)
  );
  const results = [];
  const clientRequestId = String(payload?.clientRequestId || "").trim();
  const emitProgress = (stage, extra = {}) => {
    if (!_event?.sender || !clientRequestId) {
      return;
    }
    _event.sender.send("send-sms-progress", {
      clientRequestId,
      stage,
      total: recipients.length,
      ...extra,
    });
  };

  emitProgress("queued", {
    current: 0,
    sent: 0,
    failed: 0,
    detail: `Queued ${recipients.length} recipient${recipients.length === 1 ? "" : "s"} for sending.`,
  });

  for (const [index, row] of outboxRows.entries()) {
    emitProgress("sending", {
      current: index,
      recipient: row.recipient,
      detail: `Sending to ${row.recipient}...`,
    });
    const result = await processOutboxRow(row, config, sendActor);
    results.push(result);
    const sent = results.filter((item) => item.ok).length;
    const pending = results.filter((item) => item.pending).length;
    const failed = results.length - sent - pending;
    emitProgress(result.ok ? "sent" : result.pending ? "pending" : "failed", {
      current: index + 1,
      recipient: row.recipient,
      sent,
      failed,
      pending,
      detail: result.ok
        ? `Sent to ${row.recipient}.`
        : `Retained in Outbox: ${row.recipient}. ${result.detail || result.status || ""}`.trim(),
    });
  }
  logAudit("SMS_ENQUEUED", sendActor, `${recipients.length} recipient(s)`, "Queued CTAS command message(s)");

  const queued = results.filter((result) => result.ok);
  if (queued.length === results.length) {
    emitProgress("complete", {
      current: recipients.length,
      sent: queued.length,
      failed: 0,
      detail: "All SMS requests completed.",
    });
    return normalizeSuccess(
      recipients.length === 1 ? "QUEUED" : "BATCH_QUEUED",
      recipients.length === 1
        ? "SMS sent and moved to logs."
        : "SMS batch sent and moved to logs.",
      {
        request_id: queued[0]?.request_id,
        queued_count: queued.length,
        total_count: recipients.length,
        results,
        outbox: loadOutbox(),
      }
    );
  }

  emitProgress("partial", {
    current: results.length,
    sent: queued.length,
    failed: results.filter((result) => !result.ok && !result.pending).length,
    pending: results.filter((result) => result.pending).length,
    detail: "One or more SMS requests stayed in Outbox.",
  });
  return normalizeError("BATCH_PARTIAL_OR_FAILED", "One or more SMS requests stayed in Outbox.", {
    queued_count: queued.length,
    pending_count: results.filter((result) => result.pending).length,
    total_count: recipients.length,
    results,
    outbox: loadOutbox(),
  });
}

let statusCheckInFlight;

async function getStatus() {
  const request = statusCheckInFlight ||= (async () => {
    const [adb, gateway] = await Promise.all([testAdb(), testGateway({ syncInbox: false })]);
    return {
      ok: adb.ok && gateway.ok,
      adb,
      gateway,
      config: publicConfig(),
    };
  })();
  try {
    return await request;
  } finally {
    if (statusCheckInFlight === request) statusCheckInFlight = null;
  }
}

async function parseAdvisory(payload = {}) {
  const defaultAdvisoryUrl = "https://tsunami.phivolcs.dost.gov.ph/";
  let url = String(payload.url || "").trim() || defaultAdvisoryUrl;
  if (!/^https?:\/\//i.test(url)) {
    url = `https://${url}`;
  }
  let parsedUrl;
  try {
    parsedUrl = new URL(url);
  } catch {
    url = defaultAdvisoryUrl;
    parsedUrl = new URL(url);
  }
  const hostname = parsedUrl.hostname.toLowerCase();
  if (parsedUrl.protocol !== "https:" || !(hostname === "phivolcs.dost.gov.ph" || hostname.endsWith(".phivolcs.dost.gov.ph"))) {
    url = defaultAdvisoryUrl;
  }
  if (url === defaultAdvisoryUrl) {
    const latestPage = await new Promise((resolve, reject) => {
      const request = net.request({ method: "GET", url: defaultAdvisoryUrl });
      let body = "";
      request.on("response", (response) => {
        response.on("data", (chunk) => { body += chunk.toString(); });
        response.on("end", () => response.statusCode >= 200 && response.statusCode < 300 ? resolve(body) : reject(new Error(`PHIVOLCS latest page failed (${response.statusCode}).`)));
      });
      request.on("error", reject);
      request.end();
    });
    const candidateUrls = [...latestPage.matchAll(/href=["']([^"']*Tsunami_Information[^"']*(?:Advisory|Information)[^"']*)["']/gi)]
      .map((match) => new URL(match[1], defaultAdvisoryUrl).href)
      .filter((candidate, index, list) => list.indexOf(candidate) === index);
    if (candidateUrls.length === 0) throw new Error("No PHIVOLCS tsunami advisories were found.");
    const latestAdvisoryHtml = await new Promise((resolve) => {
      const request = net.request({ method: "GET", url: candidateUrls[0] });
      let body = "";
      request.on("response", (response) => {
        response.on("data", (chunk) => { body += chunk.toString(); });
        response.on("end", () => resolve(body));
      });
      request.on("error", () => resolve(""));
      request.end();
    });
    const latestAdvisoryText = latestAdvisoryHtml.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/\s+/g, " ").trim();
    const latestAdvisory = {
      url: candidateUrls[0],
      dateTime: latestAdvisoryText.match(/Date and Time\s*:\s*([^|]+?)(?=Location\s*:)/i)?.[1]?.trim() || "Unknown",
      location: latestAdvisoryText.match(/Location\s*:\s*([^|]+?)(?=Depth\s*\()/i)?.[1]?.trim() || "Unknown",
      depth: latestAdvisoryText.match(/Depth\s*\(km\)\s*:\s*([0-9]+)/i)?.[1] || "Unknown",
      magnitude: latestAdvisoryText.match(/Magnitude\s*:\s*([0-9.]+)/i)?.[1] || "Unknown",
      label: /NO\s+TSUNAMI\s+THREAT/i.test(latestAdvisoryText) ? "No Tsunami Threat" : /TSUNAMI\s+WARNING/i.test(latestAdvisoryText) ? "Tsunami Warning" : "Tsunami Information",
    };
    let warningHtml = "";
    for (const candidate of candidateUrls.slice(0, 30)) {
      const candidateHtml = await new Promise((resolve, reject) => {
        const request = net.request({ method: "GET", url: candidate });
        let body = "";
        request.on("response", (response) => {
          response.on("data", (chunk) => { body += chunk.toString(); });
          response.on("end", () => response.statusCode >= 200 && response.statusCode < 300 ? resolve(body) : resolve(""));
        });
        request.on("error", () => resolve(""));
        request.end();
      });
      const candidateText = candidateHtml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
      if (/TSUNAMI\s+WARNING/i.test(candidateText) && !/NO\s+TSUNAMI\s+THREAT/i.test(candidateText)) {
        url = candidate;
        warningHtml = candidateHtml;
        break;
      }
    }
    if (!url || url === defaultAdvisoryUrl) throw new Error("No current tsunami warning advisory was found.");
    if (warningHtml) {
      const html = warningHtml;
      const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/\s+/g, " ").trim();
      const earthquake = {
        dateTime: text.match(/Date and Time\s*:\s*([^|]+?)(?=Location\s*:)/i)?.[1]?.trim() || "Unknown",
        location: text.match(/Location\s*:\s*([^|]+?)(?=Depth\s*\()/i)?.[1]?.trim() || "Unknown",
        depth: text.match(/Depth\s*\(km\)\s*:\s*([0-9]+)/i)?.[1] || "Unknown",
        magnitude: text.match(/Magnitude\s*:\s*([0-9.]+)/i)?.[1] || "Unknown",
      };
      const advisoryLabel = /NO\s+TSUNAMI\s+THREAT/i.test(text) ? "No Tsunami Threat" : /TSUNAMI\s+WARNING/i.test(text) ? "Tsunami Warning" : "Tsunami Information";
      const provinceNames = ["Sarangani", "Davao Occidental", "Tawi-tawi", "Sulu", "Basilan", "Zamboanga Del Sur", "Zamboanga Sibugay", "Sultan Kudarat", "South Cotabato", "Davao Oriental", "Davao del Sur", "Davao del Norte", "Zamboanga del Norte", "Maguindanao del Norte", "Maguindanao del Sur", "Lanao del Sur", "Lanao del Norte", "Surigao del Sur", "Surigao del Norte", "Dinagat Islands", "Agusan del Sur", "Agusan del Norte", "Compostela Valley", "Misamis Oriental", "Misamis Occidental", "Camiguin", "Bukidnon", "Cotabato"];
      const evacuationText = text.match(/(?:strongly advised|immediately evacuate)[\s\S]{0,1600}/i)?.[0] || text;
      const evacuated = provinceNames.filter((name) => new RegExp(`\\b${name.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&")}\\b`, "i").test(evacuationText));
      const contacts = loadContacts();
      const normalize = (value) => String(value || "").toLowerCase().replace(/^province of\s+/, "").replace(/\b(del|de)\b/g, "").replace(/[^a-z0-9]/g, "");
      const covered = evacuated.filter((province) => contacts.some((contact) => normalize(contact.station) === normalize(province) && contact.phone));
      return normalizeSuccess("ADVISORY_PARSED", "Latest tsunami advisory and warning parsed.", { url, warning: true, advisoryLabel, earthquake, latestAdvisory, evacuated, covered, uncovered: evacuated.filter((province) => !covered.includes(province)), contacts: contacts.filter((contact) => covered.some((province) => normalize(contact.station) === normalize(province) && contact.phone)) });
    }
  }
  const html = await new Promise((resolve, reject) => {
    const request = net.request({ method: "GET", url });
    request.setHeader("User-Agent", "CTAS-SMS-Desktop/1.0");
    let body = "";
    request.on("response", (response) => {
      response.on("data", (chunk) => { body += chunk.toString(); });
      response.on("end", () => {
        if (response.statusCode < 200 || response.statusCode >= 300) {
          reject(new Error(`PHIVOLCS advisory request failed (${response.statusCode}).`));
        } else {
          resolve(body);
        }
      });
    });
    request.on("error", (error) => reject(new Error(`Unable to load PHIVOLCS advisory: ${error.message}`)));
    request.end();
  });
  const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/\s+/g, " ").trim();
  const provinceNames = ["Sarangani", "Davao Occidental", "Tawi-tawi", "Sulu", "Basilan", "Zamboanga Del Sur", "Zamboanga Sibugay", "Sultan Kudarat", "South Cotabato", "Davao Oriental", "Davao del Sur", "Davao del Norte", "Zamboanga del Norte", "Maguindanao del Norte", "Maguindanao del Sur", "Lanao del Sur", "Lanao del Norte", "Surigao del Sur", "Surigao del Norte", "Dinagat Islands", "Agusan del Sur", "Agusan del Norte", "Compostela Valley", "Misamis Oriental", "Misamis Occidental", "Camiguin", "Bukidnon", "Cotabato"];
  const evacuationText = text.match(/(?:strongly advised|immediately evacuate)[\s\S]{0,1600}/i)?.[0] || text;
  const evacuated = provinceNames.filter((name) => new RegExp(`\\b${name.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&")}\\b`, "i").test(evacuationText));
  const contacts = loadContacts();
  const normalize = (value) => String(value || "").toLowerCase().replace(/^province of\s+/, "").replace(/\b(del|de)\b/g, "").replace(/[^a-z0-9]/g, "");
  const covered = evacuated.filter((province) => contacts.some((contact) => normalize(contact.station) === normalize(province) && contact.phone));
  const earthquake = {
    dateTime: text.match(/Date and Time\s*:\s*([^|]+?)(?=Location\s*:)/i)?.[1]?.trim() || "Unknown",
    location: text.match(/Location\s*:\s*([^|]+?)(?=Depth\s*\()/i)?.[1]?.trim() || "Unknown",
    depth: text.match(/Depth\s*\(km\)\s*:\s*([0-9]+)/i)?.[1] || "Unknown",
    magnitude: text.match(/Magnitude\s*:\s*([0-9.]+)/i)?.[1] || "Unknown",
  };
  const advisoryLabel = /NO\s+TSUNAMI\s+THREAT/i.test(text) ? "No Tsunami Threat" : /TSUNAMI\s+WARNING/i.test(text) ? "Tsunami Warning" : "Tsunami Information";
  return normalizeSuccess("ADVISORY_PARSED", "PHIVOLCS advisory parsed.", { url, warning: /TSUNAMI\s+WARNING/i.test(text), advisoryLabel, earthquake, evacuated, covered, uncovered: evacuated.filter((province) => !covered.includes(province)), contacts: contacts.filter((contact) => covered.some((province) => normalize(contact.station) === normalize(province) && contact.phone)) });
}

function getContacts() {
  return normalizeSuccess("CONTACTS_LOADED", "Stations loaded.", {
    contacts: loadContacts(),
  });
}

async function checkStationSource() {
  const parsed = await parseContactsProvincesWorkbook();
  if (!parsed.ok) {
    return parsed;
  }

  return normalizeSuccess("STATION_SOURCE_CHECKED", "contacts_provinces.xlsx checked.", {
    sourcePath: parsed.sourcePath,
    modifiedAt: parsed.modifiedAt,
    totalRows: parsed.totalRows,
    validRows: parsed.rows.length,
    invalidRows: parsed.invalidRows,
    sampleRows: parsed.rows.slice(0, 8),
    invalidSample: parsed.invalidRows.slice(0, 12),
  });
}

async function applyStationSource(_event, payload = {}) {
  const actor = actorFromPayload(payload);
  const authorization = authorizeActor(actor, ["Admin", "Operator"]);
  if (authorization) {
    return authorization;
  }

  const compared = await compareStationSource();
  if (!compared.ok) {
    return compared;
  }

  const db = getDatabase();
  fs.mkdirSync(getBackupDir(), { recursive: true });
  const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
  const backupPath = path.join(getBackupDir(), `sms_desktop-before-station-sync-${stamp}.db`);
  fs.copyFileSync(getDatabasePath(), backupPath);

  const nowSeed = Date.now();
  const rowsToApply = [
    ...compared.updatedRows.map((item) => ({ ...item.station, id: item.station.id })),
    ...compared.newRows.map((item, index) => ({
      ...item.station,
      id: `station-sync-${nowSeed}-${item.rowNumber}-${index}`,
    })),
  ];

  db.exec("BEGIN IMMEDIATE");
  try {
    rowsToApply.forEach((station) => upsertStation(db, station));
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }

  logAudit(
    "STATION_SOURCE_SYNCED",
    actor,
    "contacts_provinces.xlsx",
    `${compared.updatedRows.length} updated, ${compared.newRows.length} added, ${compared.invalidRows.length} invalid. Backup: ${backupPath}`
  );

  return normalizeSuccess(
    "STATION_SOURCE_APPLIED",
    `Station sync applied. ${compared.updatedRows.length} updated, ${compared.newRows.length} added, ${compared.invalidRows.length} invalid skipped.`,
    {
      backupPath,
      applied: rowsToApply.length,
      updated: compared.updatedRows.length,
      added: compared.newRows.length,
      skipped: compared.invalidRows.length,
      contacts: loadContacts(),
      comparison: {
        summary: compared.summary,
        invalidRows: compared.invalidRows,
      },
    }
  );
}

function saveContact(_event, payload) {
  const actor = actorFromPayload(payload);
  const authorization = authorizeActor(actor, ["Admin", "Operator"]);
  if (authorization) {
    return authorization;
  }

  const contact = normalizeContact(payload);
  contact.station = canonicalAdministrativeArea(contact.station) || contact.station;
  const db = getDatabase();
  const validation = validateContact(contact, db);
  if (validation) {
    return validation;
  }

  const existing = db.prepare("SELECT * FROM stations WHERE id = ?").get(contact.id);
  let auditDetail = contact.phone;
  if (existing) {
    const previous = stationFromRow(existing);
    const fields = [
      ["name", "Station name"], ["phone", "Phone"], ["station", "Province / HUC / ICC"],
      ["region", "Region"], ["municipality", "Municipality"], ["role", "Activate command"],
      ["deactivateCommand", "Deactivate command"], ["group", "Latitude"], ["longitude", "Longitude"], ["status", "Status"],
    ];
    const changes = fields
      .filter(([field]) => previous[field] !== contact[field])
      .map(([field, label]) => `${label}: ${JSON.stringify(previous[field])} → ${JSON.stringify(contact[field])}`);
    auditDetail = changes.length ? changes.join("; ") : "Saved without changes.";
  }
  db.exec("BEGIN IMMEDIATE");
  try {
    upsertStation(db, contact);
    db.prepare("INSERT INTO audit_events (event_type, actor, target, detail, created_at) VALUES (?, ?, ?, ?, ?)")
      .run(existing ? "STATION_UPDATED" : "STATION_ADDED", actor, contact.name, auditDetail, localTimestamp());
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
  const contacts = loadContacts();
  return normalizeSuccess(
    existing ? "CONTACT_UPDATED" : "CONTACT_ADDED",
    existing ? "Station updated." : "Station added.",
    { contact, contacts }
  );
}

function deleteContact(_event, payload) {
  const contactId = String(payload?.id || payload || "");
  const actor = actorFromPayload(payload);
  const authorization = authorizeActor(actor, ["Admin", "Operator"]);
  if (authorization) {
    return authorization;
  }
  const db = getDatabase();
  const row = db.prepare("SELECT * FROM stations WHERE id = ?").get(contactId);

  if (!row) {
    return normalizeError("CONTACT_NOT_FOUND", "Station not found.", { contacts: loadContacts() });
  }

  const contact = stationFromRow(row);
  db.prepare("DELETE FROM stations WHERE id = ?").run(contactId);
  logAudit("STATION_DELETED", actor, contact.name, contact.phone);
  return normalizeSuccess("CONTACT_DELETED", "Station deleted.", {
    contact,
    contacts: loadContacts(),
  });
}

function getTemplates() {
  return normalizeSuccess("TEMPLATES_LOADED", "Message templates loaded.", {
    templates: loadTemplates(),
  });
}

function pagePayload(payload) {
  return {
    limit: Math.min(Math.max(Number(payload?.limit || 100), 1), 500),
    offset: Math.max(Number(payload?.offset || 0), 0),
  };
}

function getSmsLogs(_event, payload) {
  const page = pagePayload(payload);
  const result = loadSmsLogsPage(page.limit, page.offset);
  return normalizeSuccess("SMS_LOGS_LOADED", "SMS logs loaded.", {
    logs: result.logs,
    total: result.total,
    limit: page.limit,
    offset: page.offset,
  });
}

async function refreshDeliveryStatuses(_event, payload = {}) {
  const actor = actorFromPayload(payload);
  const authorization = actor === "__guest__" ? null : authorizeActor(actor, ["Admin", "Operator"]);
  if (authorization) {
    return authorization;
  }

  const config = loadConfig();
  const forwarding = await ensureForwarding(config);
  if (!forwarding.ok) {
    return normalizeError(
      forwarding.status || "ADB_FORWARD_ERROR",
      forwarding.detail || "ADB forwarding could not be started.",
      { logs: loadSmsLogs() }
    );
  }

  const db = getDatabase();
  const logRows = db
    .prepare(`
      SELECT request_id, delivery_status
      FROM sms_logs
      WHERE request_id <> ''
      ORDER BY created_at DESC, id DESC
      LIMIT 200
    `)
    .all()
    .filter((row) => !["Delivered", "Failed", "Cancelled"].includes(row.delivery_status));
  const outboxRows = db
    .prepare(`
      SELECT *
      FROM sms_outbox
      WHERE request_id <> '' AND status IN ('Pending', 'Sending', 'Failed')
      ORDER BY updated_at DESC, created_at DESC
      LIMIT 200
    `)
    .all();
  const results = [];
  for (const row of logRows) {
    results.push(await refreshDeliveryStatusForLog(row, config));
  }
  for (const row of outboxRows) {
    results.push(await refreshDeliveryStatusForOutbox(row, config));
  }

  const updated = results.filter((result) => result?.ok).length;
  const moved = results.filter((result) => result?.movedToOutbox).length;
  const movedToLogs = results.filter((result) => result?.movedToLogs).length;
  logAudit("DELIVERY_STATUS_REFRESHED", actor === "__guest__" ? "Guest" : actor, `${logRows.length + outboxRows.length} message(s)`, `${updated} updated, ${moved} moved to Outbox, ${movedToLogs} moved to Logs.`);
  return normalizeSuccess("DELIVERY_STATUS_REFRESHED", `Delivery status refreshed. ${updated} updated, ${moved} moved to Outbox, ${movedToLogs} moved to Logs.`, {
    checked: logRows.length + outboxRows.length,
    updated,
    moved_to_outbox: moved,
    moved_to_logs: movedToLogs,
    results,
    logs: loadSmsLogs(),
    outbox: loadOutbox(),
  });
}

function getOutbox(_event, payload) {
  const page = pagePayload(payload);
  const result = loadOutboxPage(page.limit, page.offset);
  return normalizeSuccess("OUTBOX_LOADED", "Outbox loaded.", {
    outbox: result.outbox,
    total: result.total,
    limit: page.limit,
    offset: page.offset,
  });
}

function getStationConversation(_event, payload = {}) {
  const stationId = String(payload.stationId || "").trim();
  const db = getDatabase();
  const station = stationId
    ? db.prepare("SELECT * FROM stations WHERE id = ?").get(stationId)
    : null;

  if (!station) {
    return normalizeError("STATION_NOT_FOUND", "Select a valid station.", { messages: [] });
  }

  const stationPhone = normalizePhoneForMatch(station.phone);
  const sent = db
    .prepare(`
      SELECT id, request_id, recipient, message, status, delivery_status, detail, sent_by, created_at
      FROM sms_logs
      ORDER BY created_at DESC, id DESC
      LIMIT 1000
    `)
    .all()
    .filter((item) => normalizePhoneForMatch(item.recipient) === stationPhone)
    .map((item) => ({
      type: "Sent",
      id: `sent-${item.id}`,
      timestamp: item.created_at,
      message: item.message,
      status: item.delivery_status || item.status,
      detail: item.detail || item.request_id,
      operator: item.sent_by || "Admin",
    }));
  const received = db
    .prepare(`
      SELECT id, sender, message, status, received_at
      FROM sms_inbox
      ORDER BY received_at DESC, created_at DESC
      LIMIT 1000
    `)
    .all()
    .filter((item) => normalizePhoneForMatch(item.sender) === stationPhone)
    .map((item) => ({
      type: "Received",
      id: `inbox-${item.id}`,
      timestamp: item.received_at,
      message: item.message,
      status: item.status || "Unread",
      detail: item.sender,
      operator: "Station",
    }));

  const messages = [...sent, ...received].sort((a, b) => String(b.timestamp).localeCompare(String(a.timestamp)));
  return normalizeSuccess("CONVERSATION_LOADED", "Station conversation loaded.", {
    station: stationFromRow(station),
    messages,
  });
}

function csvEscape(value) {
  const text = String(value ?? "");
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function buildCsv(headers, rows) {
  return [
    headers.join(","),
    ...rows.map((row) => headers.map((header) => csvEscape(row[header])).join(",")),
  ].join("\r\n");
}

function exportIncidentReport(_event, payload = {}) {
  const actor = actorFromPayload(payload);
  const authorization = authorizeActor(actor, ["Admin", "Operator", "Viewer"]);
  if (authorization) {
    return authorization;
  }

  const dateFrom = String(payload.dateFrom || "").trim();
  const dateTo = String(payload.dateTo || "").trim();
  const logs = loadAllSmsLogsForReport().filter((log) => {
    const date = String(log.createdAt || "").slice(0, 10);
    return (!dateFrom || date >= dateFrom) && (!dateTo || date <= dateTo);
  });
  const inbox = loadAllInboxForReport().filter((item) => {
    const date = String(item.receivedAt || "").slice(0, 10);
    return (!dateFrom || date >= dateFrom) && (!dateTo || date <= dateTo);
  });

  const headers = [
    "Type",
    "Date/Time",
    "Station",
    "Province / HUC / ICC",
    "Region",
    "Phone",
    "Message",
    "Status",
    "Detail",
    "Operator",
  ];
  const rows = [
    ...logs.map((log) => ({
      Type: "Sent",
      "Date/Time": log.createdAt,
      Station: log.stationName || "",
      "Province / HUC / ICC": log.province || "",
      Region: log.region || "",
      Phone: log.recipient,
      Message: log.message,
      Status: log.deliveryStatus || log.status,
      Detail: log.detail || log.request_id,
      Operator: log.sentBy || "Admin",
    })),
    ...inbox.map((item) => ({
      Type: "Received",
      "Date/Time": item.receivedAt,
      Station: item.stationName || "",
      "Province / HUC / ICC": item.province || "",
      Region: item.region || "",
      Phone: item.sender,
      Message: item.message,
      Status: item.status,
      Detail: item.gatewayMessageId,
      Operator: "Station",
    })),
  ].sort((a, b) => String(b["Date/Time"]).localeCompare(String(a["Date/Time"])));

  const csv = buildCsv(headers, rows);
  logAudit("INCIDENT_REPORT_EXPORTED", actor, `${rows.length} row(s)`, `${dateFrom || "start"} to ${dateTo || "latest"}`);
  return normalizeSuccess("INCIDENT_REPORT_READY", `Incident report ready. ${rows.length} row(s).`, {
    csv,
    rows: rows.length,
    fileName: `incident-report-${dateFrom || "all"}-${dateTo || formatDateForFile(new Date())}.csv`,
  });
}

async function getGatewayDiagnostics() {
  const config = loadConfig();
  const [adb, gateway] = await Promise.all([testAdb(), testGateway()]);
  const db = getDatabase();
  const counts = {
    stations: db.prepare("SELECT COUNT(*) AS count FROM stations").get().count,
    logs: db.prepare("SELECT COUNT(*) AS count FROM sms_logs").get().count,
    inbox: db.prepare("SELECT COUNT(*) AS count FROM sms_inbox").get().count,
    outbox: db.prepare("SELECT COUNT(*) AS count FROM sms_outbox").get().count,
    failedOutbox: db.prepare("SELECT COUNT(*) AS count FROM sms_outbox WHERE status = 'Failed'").get().count,
  };
  const latestInbox = db.prepare("SELECT received_at FROM sms_inbox ORDER BY received_at DESC LIMIT 1").get();
  const latestLog = db.prepare("SELECT created_at FROM sms_logs ORDER BY created_at DESC LIMIT 1").get();

  return normalizeSuccess("DIAGNOSTICS_LOADED", "Gateway diagnostics loaded.", {
    config: publicConfig(config),
    adb,
    gateway,
    counts,
    latestInboxAt: latestInbox?.received_at || "",
    latestSentAt: latestLog?.created_at || "",
    databasePath: getDatabasePath(),
  });
}

async function syncInboxFromGateway(config = loadConfig()) {
  if ((config.gatewayMode || "legacy") !== "v2") {
    return normalizeSuccess("INBOX_LEGACY_MODE", "Inbox sync is available when Gateway V2 is selected.", {
      synced: 0,
      inbox: loadInbox(),
    });
  }

  const forwarding = await ensureForwarding(config);
  if (!forwarding.ok) {
    return normalizeError(
      forwarding.status || "ADB_FORWARD_ERROR",
      forwarding.detail || "ADB forwarding could not be started.",
      { inbox: loadInbox() }
    );
  }

  const result = await fetchJson(
    gatewayUrl(config, "/received-sms"),
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${config.token}`,
      },
    },
    config.requestTimeoutMs
  );

  if (!result.ok) {
    return normalizeError(
      result.status || "INBOX_SYNC_FAILED",
      result.detail || "Received SMS endpoint is not available on the gateway.",
      { ...result, inbox: loadInbox() }
    );
  }

  const rawMessages = Array.isArray(result.messages)
    ? result.messages
    : Array.isArray(result.received)
      ? result.received
      : Array.isArray(result.sms)
        ? result.sms
        : [];
  const fetched = rawMessages.length;
  const db = getDatabase();
  dedupeSmsInbox(db);
  let synced = 0;
  rawMessages
    .map(normalizeReceivedSms)
    .filter(Boolean)
    .forEach((message) => {
      synced += saveInboxMessage(db, message);
    });
  const removedDuplicates = dedupeSmsInbox(db);

  if (synced > 0) {
    logAudit("INBOX_SYNCED", "System", `${synced} received message(s)`, "Gateway V2 inbox sync.");
  }

  return normalizeSuccess("INBOX_SYNCED", `Inbox synced. ${synced} new of ${fetched} gateway message(s).`, {
    fetched,
    synced,
    removedDuplicates,
    inbox: loadInbox(),
  });
}

async function syncInbox(_event, payload) {
  const sync = await syncInboxFromGateway(loadConfig());
  const page = pagePayload(payload);
  const result = loadInboxPage(page.limit, page.offset);
  return {
    ...sync,
    inbox: result.inbox,
    total: result.total,
    limit: page.limit,
    offset: page.offset,
  };
}

async function getInbox(_event, payload) {
  const page = pagePayload(payload);
  const sync = payload?.sync === false ? null : await syncInboxFromGateway(loadConfig());
  const result = loadInboxPage(page.limit, page.offset);
  return {
    ...(sync || normalizeSuccess("INBOX_LOADED", "Inbox loaded.")),
    inbox: result.inbox,
    total: result.total,
    limit: page.limit,
    offset: page.offset,
  };
}

function markInboxRead(_event, payload) {
  const inboxId = String(payload?.id || payload || "");
  const actor = actorFromPayload(payload);
  const authorization = authorizeActor(actor, ["Admin", "Operator"]);
  if (authorization) {
    return authorization;
  }

  const db = getDatabase();
  const row = db.prepare("SELECT * FROM sms_inbox WHERE id = ?").get(inboxId);
  if (!row) {
    return normalizeError("INBOX_NOT_FOUND", "Inbox message not found.", { inbox: loadInbox() });
  }

  db.prepare("UPDATE sms_inbox SET status = 'Read', read_status = 'Read' WHERE id = ?").run(inboxId);
  logAudit("INBOX_MARKED_READ", actor, row.sender, row.message);
  return normalizeSuccess("INBOX_MARKED_READ", "Inbox message marked as read.", { inbox: loadInbox() });
}

function deleteInboxMessage(_event, payload) {
  const inboxId = String(payload?.id || payload || "");
  const actor = actorFromPayload(payload);
  const authorization = authorizeActor(actor, ["Admin", "Operator"]);
  if (authorization) {
    return authorization;
  }

  const db = getDatabase();
  const row = db.prepare("SELECT * FROM sms_inbox WHERE id = ?").get(inboxId);
  if (!row) {
    return normalizeError("INBOX_NOT_FOUND", "Inbox message not found.", { inbox: loadInbox() });
  }

  db.prepare("DELETE FROM sms_inbox WHERE id = ?").run(inboxId);
  logAudit("INBOX_DELETED", actor, row.sender, row.message);
  return normalizeSuccess("INBOX_DELETED", "Inbox message deleted.", { inbox: loadInbox() });
}

function deleteAllInboxMessages(_event, payload) {
  const actor = actorFromPayload(payload);
  const authorization = authorizeActor(actor, ["Admin", "Operator"]);
  if (authorization) {
    return authorization;
  }

  const db = getDatabase();
  const count = db.prepare("SELECT COUNT(*) AS count FROM sms_inbox").get().count;
  db.prepare("DELETE FROM sms_inbox").run();
  logAudit("INBOX_DELETE_ALL", actor, `${count} Inbox messages`, "Deleted all Inbox messages");
  return normalizeSuccess("INBOX_DELETE_ALL", `${count} Inbox message(s) deleted.`, {
    inbox: [],
    total: 0,
  });
}

async function retryOutboxMessage(_event, payload) {
  const outboxId = String(payload?.id || payload || "");
  const actor = actorFromPayload(payload);
  const isGuest = actor === "__guest__";
  const authorization = isGuest ? null : authorizeActor(actor, ["Admin", "Operator"]);
  if (authorization) {
    return authorization;
  }
  const db = getDatabase();
  const row = db.prepare("SELECT * FROM sms_outbox WHERE id = ?").get(outboxId);
  if (!row) {
    return normalizeError("OUTBOX_NOT_FOUND", "Outbox message not found.", { outbox: loadOutbox() });
  }

  if (isGuest && row.status !== "Failed") {
    return normalizeError("GUEST_RETRY_FAILED_ONLY", "Guest access can retry failed messages only.", { outbox: loadOutbox() });
  }

  const auditActor = isGuest ? "Guest" : actor;
  logAudit("OUTBOX_RETRY", auditActor, row.recipient, row.message);
  const result = await processOutboxRow(row, loadConfig(), auditActor, isGuest ? ["Failed"] : undefined);
  return {
    ...result,
    detail: result.ok ? "Outbox message sent and moved to logs." : result.detail || "Retry failed.",
    outbox: loadOutbox(),
    logs: loadSmsLogs(),
  };
}

async function retryAllFailedOutbox(_event, payload) {
  const actor = actorFromPayload(payload);
  const isGuest = actor === "__guest__";
  const authorization = isGuest ? null : authorizeActor(actor, ["Admin", "Operator"]);
  if (authorization) {
    return authorization;
  }
  const db = getDatabase();
  const rows = db
    .prepare(isGuest
      ? "SELECT * FROM sms_outbox WHERE status = 'Failed' ORDER BY created_at ASC, id ASC"
      : "SELECT * FROM sms_outbox WHERE status IN ('Pending', 'Failed') AND NOT (status = 'Pending' AND delivery_status = 'Unconfirmed') ORDER BY created_at ASC, id ASC")
    .all();
  const results = [];
  const auditActor = isGuest ? "Guest" : actor;

  for (const row of rows) {
    results.push(await processOutboxRow(row, loadConfig(), auditActor, isGuest ? ["Failed"] : undefined));
  }

  logAudit("OUTBOX_RETRY_ALL", auditActor, `${rows.length} message(s)`, "");
  const sent = results.filter((result) => result.ok).length;
  return normalizeSuccess("OUTBOX_RETRY_ALL_DONE", `Retried ${rows.length} message(s). ${sent} sent.`, {
    retried_count: rows.length,
    sent_count: sent,
    failed_count: rows.length - sent,
    results,
    outbox: loadOutbox(),
    logs: loadSmsLogs(),
  });
}

function cancelOutboxMessage(_event, payload) {
  const outboxId = String(payload?.id || payload || "");
  const actor = actorFromPayload(payload);
  const authorization = authorizeActor(actor, ["Admin", "Operator"]);
  if (authorization) {
    return authorization;
  }
  const db = getDatabase();
  const row = db.prepare("SELECT * FROM sms_outbox WHERE id = ?").get(outboxId);
  if (!row) {
    return normalizeError("OUTBOX_NOT_FOUND", "Outbox message not found.", { outbox: loadOutbox() });
  }

  if (row.status === "Sending") {
    return normalizeError("OUTBOX_SENDING", "Message is currently sending and cannot be cancelled.", {
      outbox: loadOutbox(),
    });
  }

  updateOutboxStatus(db, outboxId, "Cancelled", { lastError: "Cancelled by operator" });
  logAudit("OUTBOX_CANCELLED", actor, row.recipient, row.message);
  return normalizeSuccess("OUTBOX_CANCELLED", "Outbox message cancelled.", {
    outbox: loadOutbox(),
  });
}

function deleteOutboxMessage(_event, payload) {
  const outboxId = String(payload?.id || payload || "");
  const actor = actorFromPayload(payload);
  const authorization = authorizeActor(actor, ["Admin", "Operator"]);
  if (authorization) {
    return authorization;
  }
  const db = getDatabase();
  const row = db.prepare("SELECT * FROM sms_outbox WHERE id = ?").get(outboxId);
  if (!row) {
    return normalizeError("OUTBOX_NOT_FOUND", "Outbox message not found.", { outbox: loadOutbox() });
  }

  if (row.status === "Sending") {
    return normalizeError("OUTBOX_SENDING", "Message is currently sending and cannot be deleted.", {
      outbox: loadOutbox(),
    });
  }

  db.prepare("DELETE FROM sms_outbox WHERE id = ?").run(outboxId);
  logAudit("OUTBOX_DELETED", actor, row.recipient, row.message);
  return normalizeSuccess("OUTBOX_DELETED", "Outbox message deleted.", {
    outbox: loadOutbox(),
  });
}

function getAuditEvents(_event, payload = {}) {
  const page = pagePayload(payload);
  const stationOnly = payload.activity === "stations";
  const query = String(payload.search || "").trim().toLowerCase();
  const conditions = [];
  const parameters = [];
  if (stationOnly) {
    conditions.push("event_type IN ('STATION_ADDED', 'STATION_UPDATED', 'STATION_DELETED', 'STATION_SOURCE_SYNCED')");
  }
  if (query) {
    conditions.push("(lower(event_type) LIKE ? ESCAPE '\\' OR lower(actor) LIKE ? ESCAPE '\\' OR lower(target) LIKE ? ESCAPE '\\' OR lower(detail) LIKE ? ESCAPE '\\')");
    const pattern = `%${query.replace(/[\\%_]/g, "\\$&")}%`;
    parameters.push(pattern, pattern, pattern, pattern);
  }
  const where = conditions.length ? ` WHERE ${conditions.join(" AND ")}` : "";
  const db = getDatabase();
  const total = db.prepare(`SELECT COUNT(*) AS count FROM audit_events${where}`).get(...parameters).count;
  const events = db.prepare(`SELECT id, event_type AS eventType, actor, target, detail, created_at AS createdAt
    FROM audit_events${where} ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`)
    .all(...parameters, page.limit, page.offset);
  return normalizeSuccess("AUDIT_LOADED", "Audit events loaded.", {
    events,
    total,
    limit: page.limit,
    offset: page.offset,
  });
}

function getUsers() {
  return normalizeSuccess("USERS_LOADED", "Operators loaded.", {
    users: loadUsers(),
  });
}

function saveUser(_event, payload = {}) {
  const actor = actorFromPayload(payload);
  const authorization = authorizeActor(actor, ["Admin"]);
  if (authorization) {
    return authorization;
  }

  const user = {
    id: String(payload.id || `user-${Date.now()}`).trim(),
    name: String(payload.name || "").trim(),
    role: ["Admin", "Operator", "Viewer"].includes(String(payload.role)) ? String(payload.role) : "Viewer",
    status: payload.status === "Inactive" ? "Inactive" : "Active",
    pinCode: String(payload.pinCode || "").trim(),
  };
  if (!user.name) {
    return normalizeError("INVALID_USER", "Operator name is required.", { users: loadUsers() });
  }
  const db = getDatabase();
  const existing = db.prepare("SELECT id FROM app_users WHERE id = ?").get(user.id);
  if (!existing && !user.pinCode) {
    user.pinCode = "1234";
  }
  if (user.pinCode && !/^\d{4,12}$/.test(user.pinCode)) {
    return normalizeError("INVALID_PIN", "PIN must be 4 to 12 digits.", { users: loadUsers() });
  }

  if (existing && !user.pinCode) {
    db.prepare(`
      UPDATE app_users
      SET name = ?, role = ?, status = ?
      WHERE id = ?
    `).run(user.name, user.role, user.status, user.id);
  } else {
    db.prepare(`
      INSERT INTO app_users (id, name, role, status, pin_code, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        role = excluded.role,
        status = excluded.status,
        pin_code = excluded.pin_code
    `).run(user.id, user.name, user.role, user.status, user.pinCode, localTimestamp());
  }
  logAudit(existing ? "USER_UPDATED" : "USER_ADDED", actor, user.name, user.role);
  return normalizeSuccess(existing ? "USER_UPDATED" : "USER_ADDED", existing ? "Operator updated." : "Operator added.", {
    user: { id: user.id, name: user.name, role: user.role, status: user.status },
    users: loadUsers(),
  });
}

function deleteUser(_event, payload = {}) {
  const actor = actorFromPayload(payload);
  const authorization = authorizeActor(actor, ["Admin"]);
  if (authorization) {
    return authorization;
  }

  const userId = String(payload.id || payload || "").trim();
  const db = getDatabase();
  const row = db.prepare("SELECT * FROM app_users WHERE id = ?").get(userId);
  if (!row) {
    return normalizeError("USER_NOT_FOUND", "Operator not found.", { users: loadUsers() });
  }
  if (row.name === "Admin") {
    return normalizeError("ADMIN_REQUIRED", "Default Admin cannot be deleted.", { users: loadUsers() });
  }

  db.prepare("DELETE FROM app_users WHERE id = ?").run(userId);
  logAudit("USER_DELETED", actor, row.name, row.role);
  return normalizeSuccess("USER_DELETED", "Operator deleted.", { users: loadUsers() });
}

function saveTemplate(_event, payload) {
  const actor = actorFromPayload(payload);
  const authorization = authorizeActor(actor, ["Admin", "Operator"]);
  if (authorization) {
    return authorization;
  }

  const template = normalizeTemplate(payload);
  const validation = validateTemplate(template);
  if (validation) {
    return validation;
  }

  const db = getDatabase();
  const existing = db.prepare("SELECT id FROM message_templates WHERE id = ?").get(template.id);
  upsertTemplate(db, template);
  logAudit(existing ? "TEMPLATE_UPDATED" : "TEMPLATE_ADDED", actor, template.name, "");
  const templates = loadTemplates();
  return normalizeSuccess(
    existing ? "TEMPLATE_UPDATED" : "TEMPLATE_ADDED",
    existing ? "Template updated." : "Template added.",
    { template, templates }
  );
}

function deleteTemplate(_event, payload) {
  const templateId = String(payload?.id || payload || "");
  const actor = actorFromPayload(payload);
  const authorization = authorizeActor(actor, ["Admin", "Operator"]);
  if (authorization) {
    return authorization;
  }
  const db = getDatabase();
  const row = db.prepare("SELECT id, name, message FROM message_templates WHERE id = ?").get(templateId);

  if (!row) {
    return normalizeError("TEMPLATE_NOT_FOUND", "Template not found.", { templates: loadTemplates() });
  }

  const template = normalizeTemplate(row);
  db.prepare("DELETE FROM message_templates WHERE id = ?").run(templateId);
  logAudit("TEMPLATE_DELETED", actor, template.name, "");
  return normalizeSuccess("TEMPLATE_DELETED", "Template deleted.", {
    template,
    templates: loadTemplates(),
  });
}

function createWindow() {
  const appIcon = path.join(__dirname, "..", "assets", "app-icon.png");
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 840,
    minWidth: 1024,
    minHeight: 720,
    autoHideMenuBar: true,
    icon: fs.existsSync(appIcon) ? appIcon : undefined,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.setMenu(null);
  mainWindow.loadFile(path.join(app.getAppPath(), "index.html"));
}

app.whenReady().then(() => {
  ensureUserConfig();
  getDatabase();
  ipcMain.handle("get-config", () => publicConfig());
  ipcMain.handle("save-config", saveConfigValues);
  ipcMain.handle("backup-database", backupDatabase);
  ipcMain.handle("restore-latest-backup", restoreLatestBackup);
  ipcMain.handle("test-adb", testAdb);
  ipcMain.handle("adb-forward", startForwarding);
  ipcMain.handle("test-gateway", testGateway);
  ipcMain.handle("parse-advisory", parseAdvisory);
  ipcMain.handle("get-gateway-diagnostics", getGatewayDiagnostics);
  ipcMain.handle("get-status", getStatus);
  ipcMain.handle("send-sms", async (event, payload) => {
    try {
      return await sendSms(event, payload);
    } catch (error) {
      console.error("Unhandled desktop SMS send error:", error);
      const actor = actorFromPayload(payload);
      logAudit("SMS_SEND_PROCESSING_ERROR", actor, "Desktop send", error.message || "Unexpected desktop send error.");
      return normalizeError(
        "SEND_PROCESSING_ERROR",
        `Desktop app could not finalize the send result: ${error.message || "Unexpected error."}`,
        { outbox: loadOutbox() }
      );
    }
  });
  ipcMain.handle("get-sms-logs", getSmsLogs);
  ipcMain.handle("refresh-delivery-statuses", refreshDeliveryStatuses);
  ipcMain.handle("get-station-conversation", getStationConversation);
  ipcMain.handle("export-incident-report", exportIncidentReport);
  ipcMain.handle("get-outbox", getOutbox);
  ipcMain.handle("get-inbox", getInbox);
  ipcMain.handle("get-slms-data", getSlmsData);
  ipcMain.handle("export-slms-pdf", exportSlmsPdf);
  ipcMain.handle("sync-inbox", syncInbox);
  ipcMain.handle("mark-inbox-read", markInboxRead);
  ipcMain.handle("delete-inbox-message", deleteInboxMessage);
  ipcMain.handle("delete-all-inbox-messages", deleteAllInboxMessages);
  ipcMain.handle("retry-outbox-message", retryOutboxMessage);
  ipcMain.handle("retry-all-failed-outbox", retryAllFailedOutbox);
  ipcMain.handle("cancel-outbox-message", cancelOutboxMessage);
  ipcMain.handle("delete-outbox-message", deleteOutboxMessage);
  ipcMain.handle("get-audit-events", getAuditEvents);
  ipcMain.handle("get-users", getUsers);
  ipcMain.handle("verify-operator-pin", verifyOperatorPin);
  ipcMain.handle("save-user", saveUser);
  ipcMain.handle("delete-user", deleteUser);
  ipcMain.handle("get-contacts", getContacts);
  ipcMain.handle("check-station-source", checkStationSource);
  ipcMain.handle("compare-station-source", compareStationSource);
  ipcMain.handle("apply-station-source", applyStationSource);
  ipcMain.handle("save-contact", saveContact);
  ipcMain.handle("delete-contact", deleteContact);
  ipcMain.handle("get-templates", getTemplates);
  ipcMain.handle("save-template", saveTemplate);
  ipcMain.handle("delete-template", deleteTemplate);

  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("before-quit", () => {
  if (database) {
    database.close();
    database = undefined;
  }
});
