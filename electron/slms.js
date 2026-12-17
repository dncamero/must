function parseSlmsMessage(message) {
  const parts = String(message || "").trim().split("+").map((part) => part.trim());
  if (parts.length !== 15 || parts.slice(0, 14).some((part) => !/^-?\d+(?:\.\d+)?$/.test(part))) return null;
  if (parts.slice(1, 5).some((part) => part !== "0" && part !== "1")) return null;
  if (!/^\d+$/.test(parts[13]) || !/^\d{6}\/\d{6}$/.test(parts[14])) return null;
  const stamp = parts[14];
  const year = 2000 + Number(stamp.slice(0, 2));
  const month = Number(stamp.slice(2, 4));
  const day = Number(stamp.slice(4, 6));
  const hour = Number(stamp.slice(7, 9));
  const minute = Number(stamp.slice(9, 11));
  const second = Number(stamp.slice(11, 13));
  const date = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day || hour > 23 || minute > 59 || second > 59) return null;
  if (parts.slice(0, 14).some((part) => !Number.isFinite(Number(part)))) return null;
  return {
    readingTime: `${year}-${stamp.slice(2, 4)}-${stamp.slice(4, 6)} ${stamp.slice(7, 9)}:${stamp.slice(9, 11)}:${stamp.slice(11, 13)}`,
    waterLevel: parts[0],
    dry: parts[1], wet1: parts[2], wet2: parts[3], wet3: parts[4],
    battery: parts[7], batteryBoost: parts[8],
    page: parts[13],
  };
}

module.exports = { parseSlmsMessage };
