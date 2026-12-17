(function () {
  async function request(path, options = {}) {
    const response = await fetch(path, {
      method: options.method || "GET",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
    const text = await response.text();
    const payload = text ? JSON.parse(text) : {};
    if (response.status === 401 || payload.status === "AUTH_REQUIRED") {
      window.location.href = "/login.html";
      return payload;
    }
    if (!response.ok && !payload.status) {
      return {
        ok: false,
        status: "HTTP_ERROR",
        detail: payload.detail || response.statusText || "Request failed.",
      };
    }
    return payload;
  }

  const get = (path, params) => {
    const url = new URL(path, window.location.origin);
    Object.entries(params || {}).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, value);
      }
    });
    return request(`${url.pathname}${url.search}`);
  };

  const post = (path, body) => request(path, { method: "POST", body });
  const del = (path, body) => request(path, { method: "DELETE", body });

  function displayRole(role) {
    return ["Operator", "Viewer"].includes(role) ? "User" : role || "User";
  }

  function initialsFromName(name) {
    const parts = String(name || "User")
      .replace(/[^a-zA-Z0-9\s._-]/g, " ")
      .split(/[\s._-]+/)
      .filter(Boolean);
    if (!parts.length) return "U";
    return parts.slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join("");
  }

  async function installAuthChrome() {
    if (window.location.pathname.endsWith("/login.html")) return;
    const session = await get("/api/auth/session");
    if (!session.ok) return;
    const user = session.user || {};
    const profile = document.querySelector("#session-profile");
    const button = document.querySelector("#profile-menu-button");
    const dropdown = document.querySelector("#profile-dropdown");
    const logoutButton = document.querySelector("#profile-logout-button");
    const avatar = document.querySelector("#profile-avatar");
    const name = document.querySelector("#profile-display-name");
    const roleLabel = document.querySelector("#profile-display-role");
    const dropdownName = document.querySelector("#profile-dropdown-name");
    const dropdownRole = document.querySelector("#profile-dropdown-role");

    const logout = async () => {
      await post("/api/auth/logout", {});
      window.location.href = "/login.html";
    };

    if (profile && button && dropdown && logoutButton) {
      const displayName = user.name || user.username || "Signed in";
      const role = displayRole(user.role);
      if (avatar) avatar.textContent = initialsFromName(displayName);
      if (name) name.textContent = displayName;
      if (roleLabel) roleLabel.textContent = role;
      if (dropdownName) dropdownName.textContent = displayName;
      if (dropdownRole) dropdownRole.textContent = role;
      profile.hidden = false;

      button.addEventListener("click", (event) => {
        event.stopPropagation();
        const isOpen = !dropdown.hidden;
        dropdown.hidden = isOpen;
        button.setAttribute("aria-expanded", String(!isOpen));
      });
      logoutButton.addEventListener("click", logout);
      document.addEventListener("click", (event) => {
        if (!profile.contains(event.target)) {
          dropdown.hidden = true;
          button.setAttribute("aria-expanded", "false");
        }
      });
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          dropdown.hidden = true;
          button.setAttribute("aria-expanded", "false");
        }
      });
      return;
    }

    const bar = document.createElement("div");
    bar.className = "web-session-chip";
    bar.innerHTML = `
      <span class="profile-avatar" aria-hidden="true">${initialsFromName(user.name || user.username)}</span>
      <span>${user.name || "Signed in"}</span>
      <button type="button">Logout</button>
    `;
    bar.querySelector("button").addEventListener("click", logout);
    document.body.appendChild(bar);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installAuthChrome);
  } else {
    installAuthChrome();
  }

  window.tews = {
    getSession: () => get("/api/auth/session"),
    logout: () => post("/api/auth/logout", {}),
    getConfig: () => get("/api/config"),
    saveConfig: (config) => post("/api/config", config),
    backupDatabase: (payload) => post("/api/database/backup", payload),
    restoreLatestBackup: (payload) => post("/api/database/restore-latest", payload),
    getStatus: () => get("/api/status"),
    testAdb: () => post("/api/adb/test"),
    startForwarding: () => post("/api/adb/forward"),
    testGateway: () => post("/api/gateway/test"),
    getGatewayDiagnostics: () => get("/api/gateway/diagnostics"),
    getSmsLogs: (payload) => get("/api/sms-logs", payload),
    refreshDeliveryStatuses: (payload) => post("/api/sms-logs/refresh-delivery", payload),
    getStationConversation: (payload) => get("/api/station-conversation", payload),
    exportIncidentReport: (payload) => post("/api/reports/incident", payload),
    getOutbox: (payload) => get("/api/outbox", payload),
    getInbox: (payload) => get("/api/inbox", payload),
    syncInbox: (payload) => post("/api/inbox/sync", payload),
    markInboxRead: (payload) => post("/api/inbox/read", payload),
    deleteInboxMessage: (payload) => del("/api/inbox/message", payload),
    deleteAllInboxMessages: (payload) => del("/api/inbox", payload),
    retryOutboxMessage: (payload) => post("/api/outbox/retry", payload),
    retryAllFailedOutbox: (payload) => post("/api/outbox/retry-all", payload),
    cancelOutboxMessage: (payload) => post("/api/outbox/cancel", payload),
    deleteOutboxMessage: (payload) => del("/api/outbox/message", payload),
    getAuditEvents: () => get("/api/audit"),
    getUsers: () => get("/api/users"),
    verifyOperatorPin: (payload) => post("/api/users/verify-pin", payload),
    saveUser: (payload) => post("/api/users", payload),
    deleteUser: (payload) => del("/api/users", payload),
    getContacts: () => get("/api/contacts"),
    checkStationSource: () => get("/api/station-source/check"),
    compareStationSource: () => get("/api/station-source/compare"),
    applyStationSource: (payload) => post("/api/station-source/apply", payload),
    getTemplates: () => get("/api/templates"),
    saveTemplate: (payload) => post("/api/templates", payload),
    deleteTemplate: (payload) => del("/api/templates", payload),
    saveContact: (payload) => post("/api/contacts", payload),
    deleteContact: (payload) => del("/api/contacts", payload),
    sendSms: (payload) => post("/api/send-sms", payload),
    onSendSmsProgress: () => () => {},
  };
})();
