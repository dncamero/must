const DEFAULT_ROLE_PERMISSIONS = {
  Admin: [
    "all",
    "dashboard.view",
    "config.view",
    "config.manage",
    "gateway.manage",
    "sms.send",
    "stations.manage",
    "templates.manage",
    "users.view",
    "users.manage",
    "audit.view",
    "database.backup",
  ],
  User: [
    "dashboard.view",
    "config.view",
    "gateway.manage",
    "sms.send",
    "stations.manage",
    "templates.manage",
    "users.view",
    "audit.view",
    "database.backup",
  ],
  Viewer: ["dashboard.view", "config.view", "users.view", "audit.view"],
};

function normalizeUserRole(role) {
  return role === "Admin" ? "Admin" : role === "Viewer" ? "Viewer" : "User";
}

function getUserPermissions(user = {}) {
  const role = normalizeUserRole(user.role);
  const rolePermissions = DEFAULT_ROLE_PERMISSIONS[role] || DEFAULT_ROLE_PERMISSIONS.Viewer;
  const explicitPermissions = Array.isArray(user.permissions) ? user.permissions : [];
  return Array.from(new Set([...rolePermissions, ...explicitPermissions]));
}

function hasPermission(user = {}, permission) {
  if (!permission) return true;
  const permissions = getUserPermissions(user);
  return permissions.includes(permission) || permissions.includes("all");
}

module.exports = {
  DEFAULT_ROLE_PERMISSIONS,
  normalizeUserRole,
  getUserPermissions,
  hasPermission,
};
