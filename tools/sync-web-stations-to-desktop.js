const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

const ROOT = path.resolve(__dirname, "..");
const SOURCE_PATH = path.join(ROOT, "sms_web_app", "data", "web-db.json");
const DATA_DIR = path.join(process.env.APPDATA || "", "tews-sms-desktop");
const DATABASE_PATH = path.join(DATA_DIR, "sms_desktop.db");
const BACKUP_DIR = path.join(DATA_DIR, "backups");

function timestamp() {
  const date = new Date();
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

function readSourceStations() {
  const source = JSON.parse(fs.readFileSync(SOURCE_PATH, "utf8"));
  if (!Array.isArray(source.stations) || source.stations.length === 0) {
    throw new Error("The web app source does not contain stations.");
  }

  const ids = new Set();
  return source.stations.map((station, index) => {
    const id = String(station.id || "").trim();
    const name = String(station.name || "").trim();
    const phone = String(station.phone || "").trim();
    const province = String(station.station || station.province || "").trim();
    if (!id || !name || !phone || !province) {
      throw new Error(`Invalid web station at index ${index}.`);
    }
    if (ids.has(id)) {
      throw new Error(`Duplicate web station ID: ${id}`);
    }
    ids.add(id);
    return {
      id,
      name,
      phone,
      province,
      municipality: String(station.municipality || "").trim(),
      command: String(station.role || station.command || "").trim(),
      deactivateCommand: String(station.deactivateCommand || station.deactivate_command || "").trim(),
      latitude: String(station.group || station.latitude || "").trim(),
      longitude: String(station.longitude || "").trim(),
      status: station.status === "Inactive" ? "Inactive" : "Active",
      region: String(station.region || "").trim(),
    };
  });
}

if (!fs.existsSync(DATABASE_PATH)) {
  throw new Error(`Desktop database not found: ${DATABASE_PATH}`);
}

const stations = readSourceStations();
fs.mkdirSync(BACKUP_DIR, { recursive: true });
const backupPath = path.join(BACKUP_DIR, `sms_desktop-before-web-station-sync-${timestamp()}.db`);
const checkpointDatabase = new DatabaseSync(DATABASE_PATH);
try {
  checkpointDatabase.exec("PRAGMA wal_checkpoint(TRUNCATE)");
} finally {
  checkpointDatabase.close();
}
fs.copyFileSync(DATABASE_PATH, backupPath);

const database = new DatabaseSync(DATABASE_PATH);
try {
  const before = Number(database.prepare("SELECT COUNT(*) AS count FROM stations").get().count);
  const now = new Date().toISOString().slice(0, 19).replace("T", " ");
  const insert = database.prepare(`
    INSERT INTO stations (
      id, name, phone, province, municipality, command, deactivate_command,
      latitude, longitude, status, region, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  database.exec("BEGIN IMMEDIATE");
  try {
    database.exec("DELETE FROM stations");
    for (const station of stations) {
      insert.run(
        station.id,
        station.name,
        station.phone,
        station.province,
        station.municipality,
        station.command,
        station.deactivateCommand,
        station.latitude,
        station.longitude,
        station.status,
        station.region,
        now,
        now
      );
    }
    database.exec("COMMIT");
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }

  const after = Number(database.prepare("SELECT COUNT(*) AS count FROM stations").get().count);
  if (after !== stations.length) {
    throw new Error(`Station count mismatch after sync: expected ${stations.length}, found ${after}.`);
  }

  process.stdout.write(`${JSON.stringify({ before, after, backupPath, sourcePath: SOURCE_PATH })}\n`);
} finally {
  database.close();
}
