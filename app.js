const navItems = document.querySelectorAll(".nav-item");
const screens = document.querySelectorAll(".screen");
const lastAction = document.querySelector("#last-action");
const clock = document.querySelector("#clock");
const templateSelect = document.querySelector("#template-select");
const message = document.querySelector("#message");
const recipientTypeInputs = document.querySelectorAll('input[name="recipientType"]');
const recipient = document.querySelector("#recipient");
const recipientStations = document.querySelector("#recipient-stations");
const recipientContactSearch = document.querySelector("#recipient-contact-search");
const addRecipientContactButton = document.querySelector("#add-recipient-contact");
const parseAdvisoryButton = document.querySelector("#parse-advisory-button");
const advisoryDialog = document.querySelector("#advisory-dialog");
const advisorySummary = document.querySelector("#advisory-summary");
const advisoryCoveredList = document.querySelector("#advisory-covered-list");
const advisoryUncoveredList = document.querySelector("#advisory-uncovered-list");
const advisoryApply = document.querySelector("#advisory-apply");
const advisoryParserPanel = document.querySelector(".advisory-parser-panel");
const advisoryMiniMap = document.querySelector("#advisory-mini-map");
let advisoryLeafletMap;
let advisoryMarkerLayer;
const selectedRecipientContacts = document.querySelector("#selected-recipient-contacts");
const recipientHelp = document.querySelector("#recipient-help");
const messageModeHelp = document.querySelector("#message-mode-help");
const charCount = document.querySelector("#char-count");
const smsForm = document.querySelector("#sms-form");
const previewButton = document.querySelector("#preview-button");
const clearButton = document.querySelector("#clear-button");
const sendSubmitButton = document.querySelector("#send-submit-button");
const previewDialog = document.querySelector("#preview-dialog");
const previewRecipient = document.querySelector("#preview-recipient");
const previewMessage = document.querySelector("#preview-message");
const previewMode = document.querySelector("#preview-mode");
const previewTotal = document.querySelector("#preview-total");
const previewModeCard = document.querySelector("#preview-mode-card");
const previewCommandList = document.querySelector("#preview-command-list");
const confirmSend = document.querySelector("#confirm-send");
const previewCancel = document.querySelector("#preview-cancel");
const exportActivationReportButton = document.querySelector("#export-activation-report");
const activationSafetyDelay = document.querySelector("#activation-safety-delay");
const activationSafetyTitle = document.querySelector("#activation-safety-title");
const activationSafetyDetail = document.querySelector("#activation-safety-detail");
const activationSafetyCount = document.querySelector("#activation-safety-count");
const previewSendProgress = document.querySelector("#preview-send-progress");
const previewSendProgressTitle = document.querySelector("#preview-send-progress-title");
const previewSendProgressCount = document.querySelector("#preview-send-progress-count");
const previewSendProgressFill = document.querySelector("#preview-send-progress-fill");
const previewSendProgressBar = document.querySelector(".preview-send-progress-bar");
const previewSendProgressDetail = document.querySelector("#preview-send-progress-detail");
const sendProgress = document.querySelector("#send-progress");
const toast = document.querySelector("#toast");
const phoneStatus = document.querySelector("#phone-status");
const gatewayStatus = document.querySelector("#gateway-status");
const signalStatus = document.querySelector("#signal-status");
const portStatus = document.querySelector("#port-status");
const sendGatewayStatus = document.querySelector("#send-gateway-status");
const metricPhone = document.querySelector("#metric-phone");
const metricPhoneDetail = document.querySelector("#metric-phone-detail");
const metricGateway = document.querySelector("#metric-gateway");
const metricGatewayDetail = document.querySelector("#metric-gateway-detail");
const metricSentToday = document.querySelector("#metric-sent-today");
const metricSentDetail = document.querySelector("#metric-sent-detail");
const metricFailedSms = document.querySelector("#metric-failed-sms");
const metricPendingSms = document.querySelector("#metric-pending-sms");
const metricBattery = document.querySelector("#metric-battery");
const metricBatteryDetail = document.querySelector("#metric-battery-detail");
const qualityCoordinates = document.querySelector("#quality-coordinates");
const qualityCommands = document.querySelector("#quality-commands");
const qualityRegion = document.querySelector("#quality-region");
const qualityDuplicates = document.querySelector("#quality-duplicates");
const qualitySummary = document.querySelector("#quality-summary");
const replyStatusCount = document.querySelector("#reply-status-count");
const replyBatteryCount = document.querySelector("#reply-battery-count");
const replyFirmwareCount = document.querySelector("#reply-firmware-count");
const replyAlarmCount = document.querySelector("#reply-alarm-count");
const replyParserSummary = document.querySelector("#reply-parser-summary");
const detailDevice = document.querySelector("#detail-device");
const detailGateway = document.querySelector("#detail-gateway");
const detailLastSync = document.querySelector("#detail-last-sync");
const settingsDevice = document.querySelector("#settings-device");
const settingsGateway = document.querySelector("#settings-gateway");
const refreshStatusButton = document.querySelector("#refresh-status");
const dashboardRefreshStatusButton = document.querySelector("#dashboard-refresh-status");
const dashboardWarningStatus = document.querySelector("#dashboard-warning-status");
const dashboardWarningDot = document.querySelector("#dashboard-warning-dot");
const dashboardWarningDetail = document.querySelector("#dashboard-warning-detail");
const dashboardWarningProvinces = document.querySelector("#dashboard-warning-provinces");
const dashboardWarningDateTime = document.querySelector("#dashboard-warning-datetime");
const dashboardWarningMagnitude = document.querySelector("#dashboard-warning-magnitude");
const dashboardWarningDepth = document.querySelector("#dashboard-warning-depth");
const dashboardWarningLocation = document.querySelector("#dashboard-warning-location");
const dashboardAdvisoryStatus = document.querySelector("#dashboard-advisory-status");
const dashboardAdvisoryDateTime = document.querySelector("#dashboard-advisory-datetime");
const dashboardAdvisoryMagnitude = document.querySelector("#dashboard-advisory-magnitude");
const dashboardAdvisoryDepth = document.querySelector("#dashboard-advisory-depth");
const dashboardAdvisoryLocation = document.querySelector("#dashboard-advisory-location");
const testAdbButton = document.querySelector("#test-adb");
const startForwardingButton = document.querySelector("#start-forwarding");
const testGatewayButton = document.querySelector("#test-gateway");
const adbPathInput = document.querySelector("#adb-path");
const gatewayModeInput = document.querySelector("#gateway-mode");
const desktopPortInput = document.querySelector("#desktop-port");
const androidPortInput = document.querySelector("#android-port");
const gatewayHostInput = document.querySelector("#gateway-host");
const deviceSerialInput = document.querySelector("#device-serial");
const gatewaySimNumberInput = document.querySelector("#gateway-sim-number");
const themeModeInput = document.querySelector("#theme-mode");
const screensaverEnabledInput = document.querySelector("#screensaver-enabled");
const ctasScreensaver = document.querySelector("#ctas-screensaver");
const dismissCtasScreensaverButton = document.querySelector("#dismiss-ctas-screensaver");
const previewCtasScreensaverButton = document.querySelector("#preview-ctas-screensaver");
const ctasTutorialSteps = document.querySelectorAll("[data-ctas-tutorial-step]");
const ctasTutorialStepLabel = document.querySelector("#ctas-tutorial-step-label");
const ctasTutorialProgressFill = document.querySelector("#ctas-tutorial-progress-fill");
const securityTokenInput = document.querySelector("#security-token");
const maxMessageLengthInput = document.querySelector("#max-message-length");
const requestTimeoutInput = document.querySelector("#request-timeout-ms");
const settingsTabs = document.querySelectorAll("[data-settings-tab]");
const settingsTabPanels = document.querySelectorAll("[data-settings-panel]");
const stationLogTabs = document.querySelectorAll("[data-station-log-tab]");
const stationLogPanels = document.querySelectorAll("[data-station-log-panel]");
const aboutApplicationInput = document.querySelector("#about-application-input");
const aboutSubtitleInput = document.querySelector("#about-subtitle-input");
const aboutDescriptionInput = document.querySelector("#about-description-input");
const aboutVersionInput = document.querySelector("#about-version-input");
const aboutDevelopedByInput = document.querySelector("#about-developed-by-input");
const aboutDevelopedForInput = document.querySelector("#about-developed-for-input");
const aboutDateDevelopedInput = document.querySelector("#about-date-developed-input");
const aboutLastUpdatedInput = document.querySelector("#about-last-updated-input");
const aboutApplicationTitle = document.querySelector("#about-application-title");
const aboutSubtitle = document.querySelector("#about-subtitle");
const aboutDescription = document.querySelector("#about-description");
const aboutApplicationDetail = document.querySelector("#about-application-detail");
const aboutVersion = document.querySelector("#about-version");
const aboutDevelopedBy = document.querySelector("#about-developed-by");
const aboutDevelopedFor = document.querySelector("#about-developed-for");
const aboutDateDeveloped = document.querySelector("#about-date-developed");
const aboutLastUpdated = document.querySelector("#about-last-updated");
const saveSettingsButton = document.querySelector("#save-settings");
const backupDatabaseButton = document.querySelector("#backup-database");
const restoreDatabaseButton = document.querySelector("#restore-database");
const settingsAndroidVersion = document.querySelector("#settings-android-version");
const settingsBattery = document.querySelector("#settings-battery");
const checkStationSourceButton = document.querySelector("#check-station-source");
const compareStationSourceButton = document.querySelector("#compare-station-source");
const applyStationSourceButton = document.querySelector("#apply-station-source");
const stationSyncSource = document.querySelector("#station-sync-source");
const stationSyncModified = document.querySelector("#station-sync-modified");
const stationSyncTotal = document.querySelector("#station-sync-total");
const stationSyncNew = document.querySelector("#station-sync-new");
const stationSyncUpdated = document.querySelector("#station-sync-updated");
const stationSyncUnchanged = document.querySelector("#station-sync-unchanged");
const stationSyncInvalid = document.querySelector("#station-sync-invalid");
const stationSyncStatus = document.querySelector("#station-sync-status");
const stationSyncTableBody = document.querySelector("#station-sync-table-body");
const stationSyncProgress = document.querySelector("#station-sync-progress");
const stationSyncProgressTitle = document.querySelector("#station-sync-progress-title");
const stationSyncProgressCount = document.querySelector("#station-sync-progress-count");
const stationSyncProgressFill = document.querySelector("#station-sync-progress-fill");
const stationSyncProgressBar = document.querySelector(".station-sync-progress-bar");
const stationSyncProgressDetail = document.querySelector("#station-sync-progress-detail");
const templateSettingsForm = document.querySelector("#template-settings-form");
const settingsTemplateSelect = document.querySelector("#settings-template-select");
const settingsTemplateId = document.querySelector("#settings-template-id");
const settingsTemplateName = document.querySelector("#settings-template-name");
const settingsTemplateMessage = document.querySelector("#settings-template-message");
const newTemplateButton = document.querySelector("#new-template");
const deleteTemplateButton = document.querySelector("#delete-template");
const addContactButton = document.querySelector("#add-contact");
const contactSearch = document.querySelector("#contact-search");
const contactGroupFilter = document.querySelector("#contact-group-filter");
const contactStationFilter = document.querySelector("#contact-station-filter");
const contactRegionFilter = document.querySelector("#contact-region-filter");
const contactsTableBody = document.querySelector("#contacts-table-body");
const contactDialog = document.querySelector("#contact-dialog");
const contactForm = document.querySelector("#contact-form");
const contactDialogTitle = document.querySelector("#contact-dialog-title");
const contactId = document.querySelector("#contact-id");
const contactName = document.querySelector("#contact-name");
const contactPhone = document.querySelector("#contact-phone");
const contactStation = document.querySelector("#contact-station");
const contactRegion = document.querySelector("#contact-region");
const contactMunicipality = document.querySelector("#contact-municipality");
const contactRole = document.querySelector("#contact-role");
const contactDeactivateCommand = document.querySelector("#contact-deactivate-command");
const contactGroup = document.querySelector("#contact-group");
const contactLongitude = document.querySelector("#contact-longitude");
const contactStatus = document.querySelector("#contact-status");
const cancelContactButton = document.querySelector("#cancel-contact");
const recentLogsTableBody = document.querySelector("#recent-logs-table-body");
const logsTableBody = document.querySelector("#logs-table-body");
const logDateFrom = document.querySelector("#log-date-from");
const logDateTo = document.querySelector("#log-date-to");
const logStatusFilter = document.querySelector("#log-status-filter");
const logSearch = document.querySelector("#log-search");
const exportLogsCsvButton = document.querySelector("#export-logs-csv");
const refreshDeliveryStatusesButton = document.querySelector("#refresh-delivery-statuses");
const exportIncidentReportButton = document.querySelector("#export-incident-report");
const logsPrevPageButton = document.querySelector("#logs-prev-page");
const logsNextPageButton = document.querySelector("#logs-next-page");
const logsPageInfo = document.querySelector("#logs-page-info");
const outboxTableBody = document.querySelector("#outbox-table-body");
const outboxStatusFilter = document.querySelector("#outbox-status-filter");
const outboxSearch = document.querySelector("#outbox-search");
const refreshOutboxButton = document.querySelector("#refresh-outbox");
const outboxPrevPageButton = document.querySelector("#outbox-prev-page");
const outboxNextPageButton = document.querySelector("#outbox-next-page");
const outboxPageInfo = document.querySelector("#outbox-page-info");
const outboxSelectAll = document.querySelector("#outbox-select-all");
const outboxSelectedCount = document.querySelector("#outbox-selected-count");
const retrySelectedOutboxButton = document.querySelector("#retry-selected-outbox");
const cancelSelectedOutboxButton = document.querySelector("#cancel-selected-outbox");
const deleteSelectedOutboxButton = document.querySelector("#delete-selected-outbox");
const inboxTableBody = document.querySelector("#inbox-table-body");
const inboxStatusFilter = document.querySelector("#inbox-status-filter");
const inboxSearch = document.querySelector("#inbox-search");
const refreshInboxButton = document.querySelector("#refresh-inbox");
const deleteAllInboxButton = document.querySelector("#delete-all-inbox");
const inboxPrevPageButton = document.querySelector("#inbox-prev-page");
const inboxNextPageButton = document.querySelector("#inbox-next-page");
const inboxPageInfo = document.querySelector("#inbox-page-info");
const retryAllFailedButton = document.querySelector("#retry-all-failed");
const autoRetryToggle = document.querySelector("#auto-retry-toggle");
const operatorSelect = document.querySelector("#operator-select");
const operatorProfile = document.querySelector("#operator-profile");
const sessionStatus = document.querySelector("#session-status");
const sessionLogin = document.querySelector("#session-login");
const sessionLogout = document.querySelector("#session-logout");
const loginCancel = document.querySelector("#login-cancel");
const loginDialog = document.querySelector("#login-dialog");
const loginForm = document.querySelector("#login-form");
const loginOperator = document.querySelector("#login-operator");
const loginPin = document.querySelector("#login-pin");
const loginError = document.querySelector("#login-error");
const sensitiveActionDialog = document.querySelector("#sensitive-action-dialog");
const sensitiveActionForm = document.querySelector("#sensitive-action-form");
const sensitiveActionTitle = document.querySelector("#sensitive-action-title");
const sensitiveActionDetail = document.querySelector("#sensitive-action-detail");
const sensitiveActionOperator = document.querySelector("#sensitive-action-operator");
const sensitiveActionPin = document.querySelector("#sensitive-action-pin");
const sensitiveActionError = document.querySelector("#sensitive-action-error");
const sensitiveActionCancel = document.querySelector("#sensitive-action-cancel");
const sensitiveActionSubmit = document.querySelector("#sensitive-action-submit");
const auditTableBody = document.querySelector("#audit-table-body");
const auditSearch = document.querySelector("#audit-search");
const auditActivity = document.querySelector("#audit-activity");
const auditPrevPage = document.querySelector("#audit-prev-page");
const auditNextPage = document.querySelector("#audit-next-page");
const auditPageInfo = document.querySelector("#audit-page-info");
const refreshAuditButton = document.querySelector("#refresh-audit");
const conversationStation = document.querySelector("#conversation-station");
const conversationTableBody = document.querySelector("#conversation-table-body");
const refreshConversationButton = document.querySelector("#refresh-conversation");
const refreshDiagnosticsButton = document.querySelector("#refresh-diagnostics");
const diagAdb = document.querySelector("#diag-adb");
const diagAdbDetail = document.querySelector("#diag-adb-detail");
const diagGateway = document.querySelector("#diag-gateway");
const diagGatewayDetail = document.querySelector("#diag-gateway-detail");
const diagInbox = document.querySelector("#diag-inbox");
const diagInboxDetail = document.querySelector("#diag-inbox-detail");
const diagOutbox = document.querySelector("#diag-outbox");
const diagOutboxDetail = document.querySelector("#diag-outbox-detail");
const diagGatewayMode = document.querySelector("#diag-gateway-mode");
const diagPort = document.querySelector("#diag-port");
const diagLastSent = document.querySelector("#diag-last-sent");
const diagLastReply = document.querySelector("#diag-last-reply");
const diagDb = document.querySelector("#diag-db");
const userRoleForm = document.querySelector("#user-role-form");
const userRoleId = document.querySelector("#user-role-id");
const userRoleName = document.querySelector("#user-role-name");
const userRoleSelect = document.querySelector("#user-role-select");
const userRoleStatus = document.querySelector("#user-role-status");
const userRolePin = document.querySelector("#user-role-pin");
const profileCurrentOperator = document.querySelector("#profile-current-operator");
const profileCurrentRole = document.querySelector("#profile-current-role");
const profileCurrentStatus = document.querySelector("#profile-current-status");
const newUserRoleButton = document.querySelector("#new-user-role");
const deleteUserRoleButton = document.querySelector("#delete-user-role");
const userRolesTableBody = document.querySelector("#user-roles-table-body");
const stationMap = document.querySelector("#station-map");
const stationMapSummary = document.querySelector("#station-map-summary");
const stationMapTableBody = document.querySelector("#station-map-table-body");
const stationMapSearch = document.querySelector("#station-map-search");
const stationMapStations = document.querySelector("#station-map-stations");
const activateMiniMap = document.querySelector("#activate-mini-map");
const activateMapSummary = document.querySelector("#activate-map-summary");
const stationImportReport = document.querySelector("#station-import-report");
const stationImportReportBody = document.querySelector("#station-import-report-body");
const previewWarning = document.querySelector("#preview-warning");
const importStationsCsvButton = document.querySelector("#import-stations-csv");
const exportStationsCsvButton = document.querySelector("#export-stations-csv");
const importTemplatesCsvButton = document.querySelector("#import-templates-csv");
const exportTemplatesCsvButton = document.querySelector("#export-templates-csv");

const electronApi = window.tews;
const contactsStorageKey = "tews.contacts";
const templatesStorageKey = "tews.messageTemplates";
const philippineProvinces = [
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
const philippineIndependentCities = [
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
const philippineProvinceAreas = [...philippineProvinces, ...philippineIndependentCities];
function normalizeAdministrativeAreaName(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/\([^)]*\)/g, "")
    .replace(/ñ/g, "n")
    .replace(/^province of\s+/, "")
    .replace(/^city of\s+/, "")
    .replace(/\bcity\b/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function administrativeAreaAliases(name) {
  const value = String(name || "").trim();
  const normalized = normalizeAdministrativeAreaName(value);
  const aliases = new Set([normalized]);
  const cityOfMatch = value.match(/^City of\s+(.+)$/i);
  const citySuffixMatch = value.match(/^(.+?)\s+City$/i);

  if (cityOfMatch?.[1]) {
    aliases.add(normalizeAdministrativeAreaName(`${cityOfMatch[1]} City`));
    aliases.add(normalizeAdministrativeAreaName(cityOfMatch[1]));
  }
  if (citySuffixMatch?.[1]) {
    aliases.add(normalizeAdministrativeAreaName(`City of ${citySuffixMatch[1]}`));
    aliases.add(normalizeAdministrativeAreaName(citySuffixMatch[1]));
  }

  return [...aliases].filter(Boolean);
}

const administrativeAreaLookup = philippineProvinceAreas.reduce((lookup, area) => {
  administrativeAreaAliases(area).forEach((alias) => {
    if (!lookup.has(alias)) {
      lookup.set(alias, area);
    }
  });
  return lookup;
}, new Map());

function canonicalAdministrativeArea(value) {
  const exact = philippineProvinceAreas.find((area) => area.toLowerCase() === String(value || "").trim().toLowerCase());
  if (exact) {
    return exact;
  }
  return administrativeAreaLookup.get(normalizeAdministrativeAreaName(value)) || "";
}
let maxMessageLength = 480;
let contacts = defaultContacts();
let messageTemplates = defaultMessageTemplates();
let smsLogs = [];
let smsOutbox = [];
let smsInbox = [];
let slmsReadings = [];
let slmsOffset = 0;
let auditEvents = [];
let auditOffset = 0;
let auditTotal = 0;
let auditRequestSequence = 0;
let auditSearchTimer;
let operators = [{ name: "Admin", role: "Admin" }];
let stationSyncComparison = null;
let stationSyncApplying = false;
let stationSyncProgressTimer = null;
let recipientBoundarySelections = [];
let lastDuplicateRecipients = [];
let lastActivationReport = null;
let authenticatedOperator = "";
let statusCheckSequence = 0;
const publicScreens = new Set(["dashboard", "send", "inbox", "outbox", "contacts", "map"]);
let previousOperatorValue = "Admin";
let selectedOutboxIds = new Set();
const pageSize = 100;
let logsOffset = 0;
let logsTotal = 0;
let outboxOffset = 0;
let outboxTotal = 0;
let inboxOffset = 0;
let inboxTotal = 0;
let stationLeafletMap;
const SCREENSAVER_IDLE_MS = 10 * 60 * 1000;
let screensaverEnabled = true;
let screensaverTimer = null;
let lastScreensaverActivityAt = 0;
let ctasTutorialStep = 0;
let ctasTutorialTimer = null;
let stationLeafletLayer;
let activateLeafletMap;
let activateBoundaryLayer;
let activateMunicipalityLayer;
let activateMarkerLayer;
let leafletLoadPromise;
let provinceBoundaryPromise;
let municipalityBoundaryPromise;
let tewsMapMarkerIcon;
const stationMapLayers = new Map();

function on(element, eventName, handler) {
  if (element) {
    element.addEventListener(eventName, handler);
  }
}

function getTewsMapMarkerIcon() {
  if (!window.L) {
    return null;
  }

  tewsMapMarkerIcon ||= L.icon({
    alt: "TEWS station",
    className: "tews-map-marker-icon",
    iconAnchor: [13, 13],
    iconSize: [26, 26],
    iconUrl: "assets/tews-map-marker.png",
    popupAnchor: [0, -13],
    tooltipAnchor: [0, -13],
  });

  return tewsMapMarkerIcon;
}

function defaultContacts() {
  return [];
}

function defaultMessageTemplates() {
  return [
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
}

function loadLocalContacts() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(contactsStorageKey));
    return Array.isArray(saved) ? saved : defaultContacts();
  } catch {
    return defaultContacts();
  }
}

function saveLocalContacts() {
  window.localStorage.setItem(contactsStorageKey, JSON.stringify(contacts));
}

function loadLocalTemplates() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(templatesStorageKey));
    return Array.isArray(saved) ? saved : defaultMessageTemplates();
  } catch {
    return defaultMessageTemplates();
  }
}

function saveLocalTemplates() {
  window.localStorage.setItem(templatesStorageKey, JSON.stringify(messageTemplates));
}

function renderMessageTemplates(selectedId = "") {
  if (templateSelect) {
    const selectedValue = templateSelect.value;
    const options = [
      new Option("Select template", ""),
      ...messageTemplates.map((template) => new Option(template.name, template.message)),
    ];
    templateSelect.replaceChildren(...options);
    templateSelect.value = messageTemplates.some((template) => template.message === selectedValue)
      ? selectedValue
      : "";
  }

  if (settingsTemplateSelect) {
    const options = messageTemplates.map((template) => new Option(template.name, template.id));
    settingsTemplateSelect.replaceChildren(...options);
    if (messageTemplates.length > 0) {
      settingsTemplateSelect.value =
        selectedId && messageTemplates.some((template) => template.id === selectedId)
          ? selectedId
          : messageTemplates[0].id;
      loadTemplateIntoSettings(settingsTemplateSelect.value);
    } else {
      clearTemplateSettings();
    }
  }
}

function clearTemplateSettings() {
  if (settingsTemplateId) {
    settingsTemplateId.value = "";
  }
  if (settingsTemplateName) {
    settingsTemplateName.value = "";
  }
  if (settingsTemplateMessage) {
    settingsTemplateMessage.value = "";
  }
}

function loadTemplateIntoSettings(id) {
  const template = messageTemplates.find((item) => item.id === id);
  if (!template) {
    clearTemplateSettings();
    return;
  }

  settingsTemplateId.value = template.id;
  settingsTemplateName.value = template.name;
  settingsTemplateMessage.value = template.message;
}

async function initializeMessageTemplates() {
  if (!electronApi?.getTemplates) {
    messageTemplates = loadLocalTemplates();
    renderMessageTemplates();
    return;
  }

  try {
    const result = await electronApi.getTemplates();
    messageTemplates = Array.isArray(result.templates) ? result.templates : defaultMessageTemplates();
    renderMessageTemplates();
  } catch (error) {
    console.error(error);
    messageTemplates = loadLocalTemplates();
    renderMessageTemplates();
    showToast("Message templates failed to load. Using local templates.");
  }
}

async function saveMessageTemplate(template) {
  if (electronApi?.saveTemplate) {
    const result = await electronApi.saveTemplate({ ...template, operator: currentOperator() });
    if (!result.ok) {
      throw new Error(result.detail || "Template was not saved.");
    }
    messageTemplates = Array.isArray(result.templates) ? result.templates : messageTemplates;
    return result;
  }

  const existingIndex = messageTemplates.findIndex((item) => item.id === template.id);
  if (existingIndex >= 0) {
    messageTemplates[existingIndex] = template;
  } else {
    messageTemplates.push(template);
  }

  saveLocalTemplates();
  return {
    ok: true,
    status: existingIndex >= 0 ? "TEMPLATE_UPDATED" : "TEMPLATE_ADDED",
    detail: existingIndex >= 0 ? "Template updated." : "Template added.",
    templates: messageTemplates,
  };
}

async function deleteMessageTemplate(id) {
  if (electronApi?.deleteTemplate) {
    const result = await electronApi.deleteTemplate({ id, operator: currentOperator() });
    if (!result.ok) {
      throw new Error(result.detail || "Template was not deleted.");
    }
    messageTemplates = Array.isArray(result.templates) ? result.templates : messageTemplates;
    return result;
  }

  messageTemplates = messageTemplates.filter((template) => template.id !== id);
  saveLocalTemplates();
  return {
    ok: true,
    status: "TEMPLATE_DELETED",
    detail: "Template deleted.",
    templates: messageTemplates,
  };
}

function stationOptionLabel(contact) {
  return [contact.phone, contact.municipality, contact.station, contact.region].filter(Boolean).join(" - ");
}

function updateRecipientStationOptions() {
  hideRecipientStationSuggestions();
  renderSelectedRecipientContacts();
  renderActivateMiniMap();
}

function provinceRecipientGroups() {
  const groups = new Map();

  contacts
    .filter((contact) => contact.station && contact.phone)
    .forEach((contact) => {
      const group = groups.get(contact.station) || { province: contact.station, phones: new Set() };
      group.phones.add(contact.phone);
      groups.set(contact.station, group);
    });

  return Array.from(groups.values())
    .map((group) => ({
      province: group.province,
      phones: Array.from(group.phones),
      count: group.phones.size,
    }))
    .sort((first, second) => first.province.localeCompare(second.province));
}

function municipalityRecipientGroups() {
  const groups = new Map();

  contacts
    .filter((contact) => contact.municipality && contact.phone)
    .forEach((contact) => {
      const key = `${contact.municipality}||${contact.station || ""}`;
      const group = groups.get(key) || {
        municipality: contact.municipality,
        province: contact.station || "",
        phones: new Set(),
      };
      group.phones.add(contact.phone);
      groups.set(key, group);
    });

  return Array.from(groups.values())
    .map((group) => ({
      municipality: group.municipality,
      province: group.province,
      label: [group.municipality, group.province].filter(Boolean).join(", "),
      phones: Array.from(group.phones),
      count: group.phones.size,
    }))
    .sort((first, second) => first.label.localeCompare(second.label));
}

function regionRecipientGroups() {
  const groups = new Map();

  contacts
    .filter((contact) => contact.region && contact.phone)
    .forEach((contact) => {
      const group = groups.get(contact.region) || { region: contact.region, phones: new Set() };
      group.phones.add(contact.phone);
      groups.set(contact.region, group);
    });

  return Array.from(groups.values())
    .map((group) => ({
      region: group.region,
      phones: Array.from(group.phones),
      count: group.phones.size,
    }))
    .sort((first, second) => first.region.localeCompare(second.region));
}

function findContactByStationName(stationName) {
  const normalized = stationName.trim().toLowerCase();
  return contacts.find((contact) => contact.name.toLowerCase() === normalized);
}

function recipientStationSuggestions(query, limit = 8) {
  const text = query.trim().toLowerCase();
  const provinceSuggestions = provinceRecipientGroups()
    .filter((group) => {
      if (!text) {
        return true;
      }

      return group.province.toLowerCase().includes(text);
    })
    .sort((first, second) => {
      const firstProvince = first.province.toLowerCase();
      const secondProvince = second.province.toLowerCase();
      const firstStartsWith = firstProvince.startsWith(text);
      const secondStartsWith = secondProvince.startsWith(text);
      if (firstStartsWith !== secondStartsWith) {
        return firstStartsWith ? -1 : 1;
      }

      return first.province.localeCompare(second.province);
    })
    .map((group) => ({ group, type: "province" }));

  const regionSuggestions = regionRecipientGroups()
    .filter((group) => {
      if (!text) {
        return true;
      }

      return group.region.toLowerCase().includes(text);
    })
    .sort((first, second) => {
      const firstRegion = first.region.toLowerCase();
      const secondRegion = second.region.toLowerCase();
      const firstStartsWith = firstRegion.startsWith(text);
      const secondStartsWith = secondRegion.startsWith(text);
      if (firstStartsWith !== secondStartsWith) {
        return firstStartsWith ? -1 : 1;
      }

      return first.region.localeCompare(second.region);
    })
    .map((group) => ({ group, type: "region" }));

  const municipalitySuggestions = municipalityRecipientGroups()
    .filter((group) => {
      if (!text) {
        return true;
      }

      return [group.municipality, group.province, group.label].some((value) =>
        String(value || "").toLowerCase().includes(text)
      );
    })
    .sort((first, second) => {
      const firstLabel = first.label.toLowerCase();
      const secondLabel = second.label.toLowerCase();
      const firstStartsWith = firstLabel.startsWith(text);
      const secondStartsWith = secondLabel.startsWith(text);
      if (firstStartsWith !== secondStartsWith) {
        return firstStartsWith ? -1 : 1;
      }

      return first.label.localeCompare(second.label);
    })
    .map((group) => ({ group, type: "municipality" }));

  const stationSuggestions = contacts
    .filter((contact) => contact.name && contact.phone)
    .filter((contact) => {
      if (!text) {
        return true;
      }

      return [contact.name, contact.station, contact.region, contact.municipality, contact.phone].some((value) =>
        String(value || "").toLowerCase().includes(text)
      );
    })
    .sort((first, second) => first.name.localeCompare(second.name))
    .map((contact) => ({ contact, type: "station" }));

  return [...provinceSuggestions, ...municipalitySuggestions, ...regionSuggestions, ...stationSuggestions].slice(0, limit);
}

function hideRecipientStationSuggestions() {
  if (!recipientStations) {
    return;
  }

  recipientStations.hidden = true;
  recipientStations.textContent = "";
}

function renderRecipientStationSuggestions() {
  if (!recipientStations || !recipientContactSearch) {
    return;
  }

  const query = recipientContactSearch.value.trim();
  const suggestions = recipientStationSuggestions(query);
  recipientStations.textContent = "";

  if (!query || suggestions.length === 0) {
    hideRecipientStationSuggestions();
    return;
  }

  suggestions.forEach((suggestion) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "recipient-search-option";

    if (suggestion.type === "station") {
      const { contact } = suggestion;
      button.dataset.value = contact.name;
      button.innerHTML = `<span>${escapeHtml(contact.name)}</span><small>${escapeHtml(stationOptionLabel(contact))}</small>`;
    } else if (suggestion.type === "province") {
      const { group } = suggestion;
      button.dataset.value = group.province;
      button.innerHTML = `<span>${escapeHtml(group.province)}</span><small>Province / HUC / ICC - ${group.count} station${group.count === 1 ? "" : "s"}</small>`;
    } else if (suggestion.type === "municipality") {
      const { group } = suggestion;
      button.dataset.value = group.label;
      button.innerHTML = `<span>${escapeHtml(group.municipality)}</span><small>Municipality/City - ${group.province ? `${escapeHtml(group.province)} - ` : ""}${group.count} station${group.count === 1 ? "" : "s"}</small>`;
    } else {
      const { group } = suggestion;
      button.dataset.value = group.region;
      button.innerHTML = `<span>${escapeHtml(group.region)}</span><small>Region - ${group.count} station${group.count === 1 ? "" : "s"}</small>`;
    }

    button.addEventListener("click", () => {
      recipientContactSearch.value = button.dataset.value;
      hideRecipientStationSuggestions();
      addRecipientContactFromSearch();
    });
    recipientStations.append(button);
  });

  recipientStations.hidden = false;
}

function findContactByStationSearch(searchText) {
  const normalized = searchText.trim().toLowerCase();
  if (!normalized) {
    return null;
  }

  const exactMatch = contacts.find((contact) => contact.name.toLowerCase() === normalized);
  if (exactMatch) {
    return exactMatch;
  }

  const partialMatches = contacts.filter((contact) => contact.name.toLowerCase().includes(normalized));
  return partialMatches.length === 1 ? partialMatches[0] : null;
}

function findProvinceRecipientGroup(searchText) {
  const normalized = searchText.trim().toLowerCase();
  if (!normalized) {
    return null;
  }

  const groups = provinceRecipientGroups();
  const exactMatch = groups.find((group) => group.province.toLowerCase() === normalized);
  if (exactMatch) {
    return exactMatch;
  }

  const partialMatches = groups.filter((group) => group.province.toLowerCase().includes(normalized));
  return partialMatches.length === 1 ? partialMatches[0] : null;
}

function findMunicipalityRecipientGroup(searchText) {
  const normalized = searchText.trim().toLowerCase();
  if (!normalized) {
    return null;
  }

  const groups = municipalityRecipientGroups();
  const exactMatch = groups.find((group) =>
    [group.label, group.municipality].some((value) => String(value || "").toLowerCase() === normalized)
  );
  if (exactMatch) {
    return exactMatch;
  }

  const partialMatches = groups.filter((group) =>
    [group.label, group.municipality, group.province].some((value) =>
      String(value || "").toLowerCase().includes(normalized)
    )
  );
  return partialMatches.length === 1 ? partialMatches[0] : null;
}

function findRegionRecipientGroup(searchText) {
  const normalized = searchText.trim().toLowerCase();
  if (!normalized) {
    return null;
  }

  const groups = regionRecipientGroups();
  const exactMatch = groups.find((group) => group.region.toLowerCase() === normalized);
  if (exactMatch) {
    return exactMatch;
  }

  const partialMatches = groups.filter((group) => group.region.toLowerCase().includes(normalized));
  return partialMatches.length === 1 ? partialMatches[0] : null;
}

function boundarySelectionKey(selection) {
  return [
    selection?.type || "",
    normalizeBoundaryName(selection?.value || ""),
    normalizeBoundaryName(selection?.province || ""),
  ].join("|");
}

function addRecipientBoundarySelection(selection) {
  if (!selection?.type || !selection.value) {
    return;
  }
  const key = boundarySelectionKey(selection);
  if (!recipientBoundarySelections.some((item) => boundarySelectionKey(item) === key)) {
    recipientBoundarySelections.push(selection);
  }
}

function boundarySelectionsFromEntries(entries) {
  return entries
    .map((entry) => {
      const provinceGroup = findProvinceRecipientGroup(entry);
      if (provinceGroup) {
        return { type: "province", value: provinceGroup.province };
      }
      const municipalityGroup = findMunicipalityRecipientGroup(entry);
      if (municipalityGroup) {
        return {
          type: "municipality",
          value: municipalityGroup.municipality,
          province: municipalityGroup.province,
        };
      }
      const regionGroup = findRegionRecipientGroup(entry);
      if (regionGroup) {
        return { type: "region", value: regionGroup.region };
      }
      return null;
    })
    .filter(Boolean);
}

function activeRecipientBoundarySelections(selectedContacts = selectedRecipientContactsForMap()) {
  return recipientBoundarySelections.filter((selection) => {
    const value = normalizeBoundaryName(selection.value);
    const province = normalizeBoundaryName(selection.province || "");
    return selectedContacts.some((contact) => {
      if (selection.type === "province") {
        return normalizeBoundaryName(contact.station) === value;
      }
      if (selection.type === "municipality") {
        return (
          normalizeBoundaryName(contact.municipality) === value &&
          (!province || normalizeBoundaryName(contact.station) === province)
        );
      }
      if (selection.type === "region") {
        return normalizeBoundaryName(contact.region) === value;
      }
      return false;
    });
  });
}

function pruneRecipientBoundarySelections() {
  recipientBoundarySelections = activeRecipientBoundarySelections();
}

function splitRecipientEntries(value) {
  return value
    .split(/[\n,;]+/)
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function resolveRecipientEntry(entry) {
  const contact = findContactByStationName(entry);
  if (contact) {
    return [contact.phone];
  }

  const provinceGroup = findProvinceRecipientGroup(entry);
  if (provinceGroup) {
    return provinceGroup.phones;
  }

  const municipalityGroup = findMunicipalityRecipientGroup(entry);
  if (municipalityGroup) {
    return municipalityGroup.phones;
  }

  const regionGroup = findRegionRecipientGroup(entry);
  if (regionGroup) {
    return regionGroup.phones;
  }

  return [entry];
}

function recipientNumbers() {
  return [...new Set(splitRecipientEntries(recipient.value).flatMap(resolveRecipientEntry))];
}

function resizeRecipientField() {
  if (!recipient) {
    return;
  }

  recipient.style.height = "auto";
  recipient.style.height = `${Math.max(56, recipient.scrollHeight)}px`;
}

function renderSelectedRecipientContacts() {
  if (!selectedRecipientContacts) {
    return;
  }

  const selectedNumbers = new Set(recipientNumbers());
  const selectedContacts = contacts.filter((contact) => selectedNumbers.has(contact.phone));
  selectedRecipientContacts.textContent = "";

  if (selectedContacts.length === 0) {
    const empty = document.createElement("span");
    empty.className = "selected-empty";
    empty.textContent = "No CTAS stations selected.";
    selectedRecipientContacts.append(empty);
    return;
  }

  selectedContacts.forEach((contact) => {
    const item = document.createElement("span");
    const text = document.createElement("span");
    const name = document.createElement("strong");
    const meta = document.createElement("small");
    const removeButton = document.createElement("button");

    item.className = "recipient-chip";
    text.className = "recipient-chip-text";
    name.textContent = contact.name;
    meta.textContent = [contact.station, contact.region].filter(Boolean).join(" - ");
    removeButton.type = "button";
    removeButton.setAttribute("aria-label", `Remove ${contact.name}`);
    removeButton.title = `Remove ${contact.name}`;
    removeButton.textContent = "×";
    removeButton.addEventListener("click", () => removeRecipientNumber(contact.phone));
    text.append(name, meta);
    item.append(text, removeButton);
    selectedRecipientContacts.append(item);
  });

  renderActivateMiniMap({ skipResize: true });
}

function setRecipientNumbers(numbers, options = {}) {
  recipient.value = [...new Set(numbers)].join(", ");
  if (options.clearBoundarySelections) {
    recipientBoundarySelections = [];
  }
  if (options.boundarySelection) {
    addRecipientBoundarySelection(options.boundarySelection);
  }
  pruneRecipientBoundarySelections();
  resizeRecipientField();
  validateRecipient();
  renderSelectedRecipientContacts();
  renderActivateMiniMap();
}

let pendingAdvisoryContacts = [];
let pendingAdvisoryProvinces = [];

function renderAdvisoryList(element, values, emptyText) {
  if (!element) return;
  element.textContent = "";
  (values.length ? values : [emptyText]).forEach((value) => {
    const item = document.createElement("li");
    item.textContent = value;
    if (!values.length) item.className = "empty";
    element.append(item);
  });
}

async function renderAdvisoryMap(stations) {
  if (!advisoryMiniMap) return;
  try { await ensureLeafletLoaded(); } catch { return; }
  if (!window.L) return;
  if (!advisoryLeafletMap) {
    advisoryLeafletMap = L.map(advisoryMiniMap, { zoomControl: true, scrollWheelZoom: false }).setView([12.8797, 122.5], 6);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap contributors", maxZoom: 18 }).addTo(advisoryLeafletMap);
    advisoryMarkerLayer = L.layerGroup().addTo(advisoryLeafletMap);
  }
  advisoryMarkerLayer.clearLayers();
  const bounds = [];
  stations.forEach((station) => {
    const point = stationCoordinates(station);
    if (!point) return;
    bounds.push([point.lat, point.lng]);
    L.circleMarker([point.lat, point.lng], { radius: 7, color: "#1f7a55", fillColor: "#5ad39b", fillOpacity: .95, weight: 2 })
      .bindPopup(`<strong>${escapeHtml(station.name || "CTAS Station")}</strong><br>${escapeHtml(station.station || "")}`)
      .addTo(advisoryMarkerLayer);
  });
  requestAnimationFrame(() => {
    advisoryLeafletMap.invalidateSize({ animate: false });
    if (bounds.length) advisoryLeafletMap.fitBounds(bounds, { padding: [24, 24], maxZoom: 9, animate: false });
  });
}

async function parseAndShowAdvisory() {
  if (!electronApi?.parseAdvisory) {
    showToast("Open this app with Electron to parse an advisory.");
    return;
  }
  setBusy(parseAdvisoryButton, true, "Parsing...");
  try {
    const result = await electronApi.parseAdvisory();
    if (!result.ok) throw new Error(result.detail || "Advisory could not be parsed.");
    pendingAdvisoryContacts = result.contacts || [];
    pendingAdvisoryProvinces = result.covered || [];
    advisorySummary.textContent = `${result.covered.length} province${result.covered.length === 1 ? "" : "s"} with CTAS stations matched the latest tsunami warning.`;
    renderAdvisoryList(advisoryCoveredList, result.covered, "No matching CTAS province found.");
    renderAdvisoryList(advisoryUncoveredList, result.uncovered, "All evacuation provinces have CTAS stations.");
    await renderAdvisoryMap(pendingAdvisoryContacts);
    advisoryDialog?.showModal();
    setLastAction("PHIVOLCS advisory parsed");
  } catch (error) {
    showToast(error.message || "Advisory parsing failed.");
  } finally {
    setBusy(parseAdvisoryButton, false);
  }
}

function applyAdvisoryRecipients() {
  setRecipientNumbers(pendingAdvisoryContacts.map((contact) => contact.phone).filter(Boolean), { clearBoundarySelections: true });
  recipientBoundarySelections = pendingAdvisoryProvinces.map((province) => ({
    type: "province",
    value: province,
    province,
  }));
  renderSelectedRecipientContacts();
  renderActivateMiniMap();
  const activateInput = Array.from(recipientTypeInputs).find((input) => input.value === "activate");
  if (activateInput) {
    activateInput.checked = true;
    updateRecipientModeUi();
  }
  advisoryDialog?.close();
  showToast(`${pendingAdvisoryContacts.length} CTAS station${pendingAdvisoryContacts.length === 1 ? "" : "s"} selected. Ready to Activate CTAS.`);
}

function addRecipientContactFromSearch() {
  const searchText = recipientContactSearch?.value || "";
  const contact = findContactByStationSearch(searchText);
  const provinceGroup = contact ? null : findProvinceRecipientGroup(searchText);
  const municipalityGroup = contact || provinceGroup ? null : findMunicipalityRecipientGroup(searchText);
  const regionGroup = contact || provinceGroup || municipalityGroup ? null : findRegionRecipientGroup(searchText);
  const phonesToAdd = contact ? [contact.phone] : provinceGroup?.phones || municipalityGroup?.phones || regionGroup?.phones || [];
  const label = contact ? contact.name : provinceGroup?.province || municipalityGroup?.label || regionGroup?.region;
  const boundarySelection = provinceGroup
    ? { type: "province", value: provinceGroup.province }
    : municipalityGroup
      ? { type: "municipality", value: municipalityGroup.municipality, province: municipalityGroup.province }
      : regionGroup
        ? { type: "region", value: regionGroup.region }
        : null;

  if (phonesToAdd.length === 0) {
    showToast("Select one CTAS station, province, municipality/city, or region to add.");
    return;
  }

  const currentNumbers = recipientNumbers();
  const newPhones = phonesToAdd.filter((phone) => !currentNumbers.includes(phone));
  if (newPhones.length === 0) {
    showToast(`${label} is already in the recipient list.`);
    return;
  }

  setRecipientNumbers([...currentNumbers, ...newPhones], { boundarySelection });
  recipientContactSearch.value = "";
  hideRecipientStationSuggestions();
  setLastAction(`Recipient added: ${label}`);
}

function removeRecipientNumber(phone) {
  setRecipientNumbers(recipientNumbers().filter((number) => number !== phone));
}

function resolveRecipientStations(updateDuplicateMemory = true) {
  const entries = splitRecipientEntries(recipient.value);
  if (entries.length === 0) {
    return false;
  }

  const expanded = entries.flatMap(resolveRecipientEntry);
  const seen = new Set();
  const duplicates = [];
  expanded.forEach((phone) => {
    if (seen.has(phone) && !duplicates.includes(phone)) {
      duplicates.push(phone);
    }
    seen.add(phone);
  });
  if (updateDuplicateMemory) {
    lastDuplicateRecipients = duplicates;
  } else if (duplicates.length > 0) {
    lastDuplicateRecipients = duplicates;
  }
  const resolved = [...new Set(expanded)];
  const changed = resolved.join(", ") !== entries.join(", ");
  if (changed) {
    recipient.value = resolved.join(", ");
    resizeRecipientField();
    renderSelectedRecipientContacts();
  }

  return changed;
}

function resolveRecipientStation() {
  const contact = findContactByStationName(recipient.value);
  if (!contact) {
    return false;
  }

  recipient.value = contact.phone;
  resizeRecipientField();
  validateRecipient();
  setLastAction(`Recipient selected: ${contact.name}`);
  return true;
}

function populateProvinceSelects() {
  if (contactStation) {
    contactStation.replaceChildren(
      new Option("Select Province / HUC / ICC", ""),
      ...philippineProvinceAreas.map((province) => new Option(province))
    );
  }

  if (contactStationFilter) {
    contactStationFilter.replaceChildren(
      new Option("All"),
      ...philippineProvinceAreas.map((province) => new Option(province))
    );
  }
}

async function initializeContacts() {
  if (!electronApi?.getContacts) {
    contacts = loadLocalContacts();
    updateRecipientStationOptions();
    populateConversationStations();
    renderContacts();
    renderStationMap();
    return;
  }

  try {
    const localContactsRaw = window.localStorage.getItem(contactsStorageKey);
    let result = await electronApi.getContacts();

    if (localContactsRaw && electronApi.saveContact) {
      const localContacts = loadLocalContacts();
      for (const contact of localContacts) {
        result = await electronApi.saveContact(contact);
      }
      window.localStorage.removeItem(contactsStorageKey);
    }

    contacts = Array.isArray(result.contacts) ? result.contacts : defaultContacts();
    updateRecipientStationOptions();
    populateConversationStations();
    renderContacts();
    renderStationMap();
  } catch (error) {
    console.error(error);
    contacts = loadLocalContacts();
    updateRecipientStationOptions();
    populateConversationStations();
    renderContacts();
    renderStationMap();
    showToast("Station database failed to load. Using local stations.");
  }
}

async function saveContact(contact) {
  if (electronApi?.saveContact) {
    const result = await electronApi.saveContact({ ...contact, operator: currentOperator() });
    if (!result.ok) {
      throw new Error(result.detail || "Station was not saved.");
    }
    contacts = Array.isArray(result.contacts) ? result.contacts : contacts;
    updateRecipientStationOptions();
    populateConversationStations();
    return result;
  }

  const existingIndex = contacts.findIndex((item) => item.id === contact.id);
  if (existingIndex >= 0) {
    contacts[existingIndex] = contact;
  } else {
    contacts.push(contact);
  }

  saveLocalContacts();
  updateRecipientStationOptions();
  populateConversationStations();
  return {
    ok: true,
    status: existingIndex >= 0 ? "CONTACT_UPDATED" : "CONTACT_ADDED",
    detail: existingIndex >= 0 ? "Station updated." : "Station added.",
  };
}

function setStationSyncProgress({
  visible = true,
  title = "Updating CTAS station database...",
  count = "Preparing",
  detail = "Please wait while the station source is applied.",
  percent = 0,
  state = "neutral",
  indeterminate = false,
} = {}) {
  if (!stationSyncProgress) {
    return;
  }

  stationSyncProgress.hidden = !visible;
  stationSyncProgress.classList.remove("good", "warn", "neutral", "indeterminate");
  stationSyncProgress.classList.add(state);
  stationSyncProgress.classList.toggle("indeterminate", indeterminate);
  if (stationSyncProgressTitle) stationSyncProgressTitle.textContent = title;
  if (stationSyncProgressCount) stationSyncProgressCount.textContent = count;
  if (stationSyncProgressDetail) stationSyncProgressDetail.textContent = detail;
  const normalizedPercent = Math.max(0, Math.min(100, Number(percent) || 0));
  if (stationSyncProgressFill) {
    stationSyncProgressFill.style.width = indeterminate ? "42%" : `${normalizedPercent}%`;
  }
  if (stationSyncProgressBar) {
    stationSyncProgressBar.setAttribute("aria-valuenow", String(Math.round(normalizedPercent)));
  }
}

function startStationSyncProgress(summary = {}) {
  clearInterval(stationSyncProgressTimer);
  let percent = 12;
  const totalChanges = Number(summary.new || 0) + Number(summary.updated || 0);
  setStationSyncProgress({
    percent,
    count: totalChanges ? `0 of ${totalChanges} records` : "Preparing",
    detail: "Creating backup and preparing station records.",
    indeterminate: true,
  });

  stationSyncProgressTimer = setInterval(() => {
    percent = Math.min(86, percent + (percent < 55 ? 7 : 3));
    setStationSyncProgress({
      percent,
      count: totalChanges ? `Applying ${totalChanges} record${totalChanges === 1 ? "" : "s"}` : "Applying",
      detail: "Updating the station database. Forms may be temporarily unavailable.",
      indeterminate: percent < 86,
    });
  }, 700);
}

function finishStationSyncProgress({ ok, detail = "" } = {}) {
  clearInterval(stationSyncProgressTimer);
  stationSyncProgressTimer = null;
  setStationSyncProgress({
    percent: 100,
    title: ok ? "CTAS station database updated" : "CTAS station update failed",
    count: ok ? "Complete" : "Needs review",
    detail: detail || (ok ? "Station records are ready." : "Review the error message and try again."),
    state: ok ? "good" : "warn",
    indeterminate: false,
  });
}

function stationSyncActionRows(result) {
  const rows = [];
  (result?.newRows || []).forEach((item) =>
    rows.push({ action: "New", station: item.station, notes: `Row ${item.rowNumber}` })
  );
  (result?.updatedRows || []).forEach((item) =>
    rows.push({ action: "Update", station: item.station, notes: `Row ${item.rowNumber}` })
  );
  (result?.invalidRows || []).forEach((item) =>
    rows.push({ action: "Invalid", station: item.station, notes: `Row ${item.rowNumber}: ${item.issues.join("; ")}` })
  );
  return rows.slice(0, 80);
}

function renderStationSync(result = stationSyncComparison) {
  const summary = result?.summary || {
    total: Number(result?.totalRows || 0),
    new: Number(result?.newRows?.length || 0),
    updated: Number(result?.updatedRows?.length || 0),
    unchanged: Number(result?.unchangedRows?.length || 0),
    invalid: Number(result?.invalidRows?.length || 0),
  };

  if (stationSyncSource) {
    stationSyncSource.textContent = result?.sourcePath || "Not checked";
  }
  if (stationSyncModified) {
    stationSyncModified.textContent = result?.modifiedAt ? formatLogDate(result.modifiedAt) : "Unknown";
  }
  if (stationSyncTotal) stationSyncTotal.textContent = String(summary.total || 0);
  if (stationSyncNew) stationSyncNew.textContent = String(summary.new || 0);
  if (stationSyncUpdated) stationSyncUpdated.textContent = String(summary.updated || 0);
  if (stationSyncUnchanged) stationSyncUnchanged.textContent = String(summary.unchanged || 0);
  if (stationSyncInvalid) stationSyncInvalid.textContent = String(summary.invalid || 0);
  if (applyStationSourceButton) {
    applyStationSourceButton.disabled =
      stationSyncApplying || !result?.ok || ((summary.new || 0) + (summary.updated || 0) === 0);
  }

  if (!stationSyncTableBody) {
    return;
  }

  stationSyncTableBody.textContent = "";
  const rows = stationSyncActionRows(result);
  if (rows.length === 0) {
    const row = document.createElement("tr");
    const cell = createTableCell(result ? "No new or updated station records found." : "Run Compare Data to preview station changes.");
    cell.colSpan = 6;
    cell.className = "empty-cell";
    row.append(cell);
    stationSyncTableBody.append(row);
    return;
  }

  rows.forEach((item) => {
    const row = document.createElement("tr");
    row.append(
      createTableCell(item.action),
      createTableCell(item.station?.name || ""),
      createTableCell(item.station?.station || ""),
      createTableCell(item.station?.region || ""),
      createTableCell(item.station?.phone || ""),
      createTableCell(item.notes || "")
    );
    stationSyncTableBody.append(row);
  });
}

async function checkStationSource() {
  if (!electronApi?.checkStationSource) {
    showToast("Open this app with Electron to check station source.");
    return;
  }

  setBusy(checkStationSourceButton, true, "Checking...");
  try {
    const result = await electronApi.checkStationSource();
    stationSyncComparison = null;
    renderStationSync({
      ok: result.ok,
      sourcePath: result.sourcePath,
      modifiedAt: result.modifiedAt,
      totalRows: result.totalRows,
      invalidRows: result.invalidSample || [],
      summary: {
        total: result.totalRows || 0,
        new: 0,
        updated: 0,
        unchanged: 0,
        invalid: Array.isArray(result.invalidRows) ? result.invalidRows.length : Number(result.invalidRows || 0),
      },
    });
    if (stationSyncStatus) {
      stationSyncStatus.textContent = result.ok
        ? `Source checked: ${result.validRows || 0} valid, ${Array.isArray(result.invalidRows) ? result.invalidRows.length : result.invalidRows || 0} invalid.`
        : result.detail || "Source check failed.";
    }
    showToast(result.detail || "Station source checked.");
  } catch (error) {
    console.error(error);
    showToast("Station source check failed.");
  } finally {
    setBusy(checkStationSourceButton, false);
  }
}

async function compareStationSource() {
  if (!electronApi?.compareStationSource) {
    showToast("Open this app with Electron to compare station source.");
    return;
  }

  setBusy(compareStationSourceButton, true, "Comparing...");
  try {
    const result = await electronApi.compareStationSource();
    stationSyncComparison = result;
    renderStationSync(result);
    if (stationSyncStatus) {
      stationSyncStatus.textContent = result.ok
        ? `${result.summary.new} new, ${result.summary.updated} updated, ${result.summary.unchanged} unchanged, ${result.summary.invalid} invalid.`
        : result.detail || "Station comparison failed.";
    }
    showToast(result.detail || "Station source compared.");
  } catch (error) {
    console.error(error);
    showToast("Station source comparison failed.");
  } finally {
    setBusy(compareStationSourceButton, false);
  }
}

async function applyStationSource() {
  if (!electronApi?.applyStationSource) {
    showToast("Open this app with Electron to apply station source.");
    return;
  }

  if (!stationSyncComparison?.ok) {
    await compareStationSource();
    if (!stationSyncComparison?.ok) {
      return;
    }
  }

  if (!window.confirm("Apply station updates from contacts_provinces.xlsx? A database backup will be created first.")) {
    return;
  }

  stationSyncApplying = true;
  setBusy(applyStationSourceButton, true, "Applying...");
  setBusy(checkStationSourceButton, true, "Please wait...");
  setBusy(compareStationSourceButton, true, "Please wait...");
  startStationSyncProgress(stationSyncComparison?.summary || {});
  if (stationSyncStatus) {
    stationSyncStatus.textContent = "Applying CTAS station updates. Please wait until the database update is complete.";
  }
  await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));

  try {
    const result = await electronApi.applyStationSource({ operator: currentOperator() });
    if (!result.ok) {
      finishStationSyncProgress({ ok: false, detail: result.detail || "Station sync was not applied." });
      showToast(result.detail || "Station sync was not applied.");
      return;
    }
    contacts = Array.isArray(result.contacts) ? result.contacts : contacts;
    updateRecipientStationOptions();
    populateConversationStations();
    renderContacts();
    if (document.querySelector("#map")?.classList.contains("active")) {
      renderStationMap();
    }
    stationSyncComparison = {
      ok: true,
      sourcePath: stationSyncSource?.textContent || "",
      summary: {
        total: result.updated + result.added + result.skipped,
        new: result.added,
        updated: result.updated,
        unchanged: 0,
        invalid: result.skipped,
      },
      newRows: [],
      updatedRows: [],
      invalidRows: result.comparison?.invalidRows || [],
    };
    renderStationSync(stationSyncComparison);
    if (stationSyncStatus) {
      stationSyncStatus.textContent = `${result.detail} Backup: ${result.backupPath}`;
    }
    finishStationSyncProgress({ ok: true, detail: result.detail || "Station sync applied." });
    showToast(result.detail || "Station sync applied.");
    setLastAction("CTAS station source applied");
  } catch (error) {
    console.error(error);
    finishStationSyncProgress({ ok: false, detail: error.message || "Station sync apply failed." });
    showToast("Station sync apply failed.");
  } finally {
    stationSyncApplying = false;
    setBusy(applyStationSourceButton, false);
    setBusy(checkStationSourceButton, false);
    setBusy(compareStationSourceButton, false);
    renderStationSync(stationSyncComparison);
  }
}

async function deleteContact(id) {
  if (electronApi?.deleteContact) {
    const result = await electronApi.deleteContact({ id, operator: currentOperator() });
    if (!result.ok) {
      throw new Error(result.detail || "Station was not deleted.");
    }
    contacts = Array.isArray(result.contacts) ? result.contacts : contacts;
    updateRecipientStationOptions();
    populateConversationStations();
    return result;
  }

  const existingContact = contacts.find((contact) => contact.id === id);
  contacts = contacts.filter((contact) => contact.id !== id);
  saveLocalContacts();
  updateRecipientStationOptions();
  populateConversationStations();
  return {
    ok: true,
    status: "CONTACT_DELETED",
    detail: "Station deleted.",
    contact: existingContact,
  };
}

async function confirmDeleteContact(contact) {
  const confirmed = window.confirm(`Delete station "${contact.name}"?`);
  if (!confirmed) {
    return;
  }

  try {
    const result = await deleteContact(contact.id);
    renderContacts();
    renderStationMap();
    showToast(result.detail);
    setLastAction(`Station deleted: ${contact.name}`);
  } catch (error) {
    console.error(error);
    showToast(error.message || "Station was not deleted.");
  }
}

function setLastAction(text) {
  lastAction.textContent = `Last action: ${text}`;
}

function padDatePart(value) {
  return String(value).padStart(2, "0");
}

function formatLocalDate(date) {
  return [
    date.getFullYear(),
    padDatePart(date.getMonth() + 1),
    padDatePart(date.getDate()),
  ].join("-");
}

function normalizeTimestampForDisplay(value) {
  const text = String(value || "").trim();
  if (!text) {
    return "";
  }

  if (/[zZ]$|[+-]\d{2}:?\d{2}$/.test(text)) {
    return text;
  }

  return text.includes("T") ? text : text.replace(" ", "T");
}

function updateClock() {
  const now = new Date();
  const date = formatLocalDate(now);
  const time = now.toLocaleTimeString("en-PH", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  clock.textContent = `${date} ${time}`;
}

function showScreen(screenId) {
  if (screenId === "audit") {
    screenId = "dashboard";
  }
  if (screenId === "logs") {
    screenId = "conversations";
  }
  if (!authenticatedOperator && !publicScreens.has(screenId)) {
    showLoginDialog();
    return;
  }
  screens.forEach((screen) => screen.classList.toggle("active", screen.id === screenId));
  navItems.forEach((item) => item.classList.toggle("active", item.dataset.screen === screenId));
  const label = document.querySelector(`[data-screen="${screenId}"]`)?.textContent.trim() || "Screen";
  setLastAction(`${label} opened`);
  if (screenId === "dashboard") {
    refreshDashboardLiveData({ silent: true });
  }
  if (screenId === "outbox") {
    refreshOutbox();
  }
  if (screenId === "inbox") {
    refreshInbox();
  }
  if (screenId === "slms-data") {
    refreshSlmsData();
  }
  if (screenId === "conversations") {
    populateConversationStations();
    refreshSmsLogs();
    refreshConversation();
  }
  if (screenId === "diagnostics") {
    refreshDiagnostics();
  }
  if (screenId === "send") {
    setPill(phoneStatus, "Checking phone...", "neutral");
    setPill(gatewayStatus, "Checking gateway...", "neutral");
    refreshStatus({ silent: true });
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => renderActivateMiniMap());
    });
  }
  if (screenId === "map") {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => renderStationMap());
    });
  }
  if (screenId === "audit") {
    refreshAudit();
  }
}

function showSettingsTab(tabId) {
  settingsTabs.forEach((tab) => {
    const active = tab.dataset.settingsTab === tabId;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", active ? "true" : "false");
  });
  settingsTabPanels.forEach((panel) => {
    panel.classList.toggle("active", panel.dataset.settingsPanel === tabId);
  });
  if (saveSettingsButton) {
    saveSettingsButton.hidden = !["gateway", "about-info"].includes(tabId);
  }
}

function showStationLogTab(tabId) {
  stationLogTabs.forEach((tab) => {
    const active = tab.dataset.stationLogTab === tabId;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", active ? "true" : "false");
  });
  stationLogPanels.forEach((panel) => {
    panel.classList.toggle("active", panel.dataset.stationLogPanel === tabId);
  });

  if (tabId === "station-history") {
    populateConversationStations();
    refreshConversation();
  } else if (tabId === "audit-trail") {
    refreshAudit();
  } else {
    refreshSmsLogs();
  }
}

function updateCharCount() {
  const count = message.value.length;
  charCount.textContent = `${count} / ${maxMessageLength}`;
  charCount.classList.toggle("over", count > maxMessageLength);
}

function validateRecipient() {
  const numbers = recipientNumbers();
  const valid =
    numbers.length >= 1 &&
    numbers.every((number) => /^(09\d{9}|\+639\d{9})$/.test(number));
  recipient.closest(".field").classList.toggle("invalid", !valid);
  recipientHelp.textContent = valid
    ? `${numbers.length} recipient${numbers.length === 1 ? "" : "s"} ready.`
    : "Enter valid numbers separated by comma, or select station, Province / HUC / ICC, municipality, or region names.";
  return valid;
}

function validateMessage() {
  return message.value.trim().length > 0 && message.value.trim().length <= maxMessageLength;
}

function showToast(text) {
  toast.textContent = text;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2600);
}

function createTableCell(text) {
  const cell = document.createElement("td");
  cell.textContent = text;
  return cell;
}

function formatLogDate(value) {
  if (!value) {
    return "";
  }

  const normalized = normalizeTimestampForDisplay(value);
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleString("en-PH", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function formatLogTime(value) {
  if (!value) {
    return "";
  }

  const normalized = normalizeTimestampForDisplay(value);
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleTimeString("en-PH", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function logBadgeClass(status) {
  const normalized = String(status || "").toUpperCase();
  if (normalized === "QUEUED" || normalized === "SENT" || normalized === "DELIVERED") {
    return "badge sent";
  }

  if (normalized.includes("TIMEOUT") || normalized.includes("ERROR") || normalized.includes("FAILED")) {
    return "badge failed";
  }

  return "badge queued";
}

function createStatusCell(status) {
  const cell = document.createElement("td");
  const badge = document.createElement("span");
  badge.className = logBadgeClass(status);
  badge.textContent = status || "Unknown";
  cell.append(badge);
  return cell;
}

function filteredSmsLogs() {
  const query = logSearch?.value.trim().toLowerCase() || "";
  const status = logStatusFilter?.value || "All";
  const dateFrom = logDateFrom?.value || "";
  const dateTo = logDateTo?.value || "";

  return smsLogs.filter((log) => {
    const createdAt = String(log.createdAt || "");
    const datePart = createdAt.slice(0, 10);
    const statusLabel = String(log.status || "").replace(/_/g, " ");
    const matchesStatus =
      status === "All" || statusLabel.toLowerCase() === status.toLowerCase();
    const matchesFrom = !dateFrom || datePart >= dateFrom;
    const matchesTo = !dateTo || datePart <= dateTo;
    const matchesQuery = [
      log.request_id,
      log.recipient,
      log.message,
      log.status,
      log.detail,
      log.gatewayStatus,
    ]
      .join(" ")
      .toLowerCase()
      .includes(query);

    return matchesStatus && matchesFrom && matchesTo && matchesQuery;
  });
}

function renderRecentSmsLogs() {
  if (!recentLogsTableBody) {
    return;
  }

  recentLogsTableBody.textContent = "";
  const recentLogs = smsLogs.slice(0, 5);
  if (recentLogs.length === 0) {
    const row = document.createElement("tr");
    const cell = createTableCell("No SMS logs yet.");
    cell.colSpan = 4;
    cell.className = "empty-cell";
    row.append(cell);
    recentLogsTableBody.append(row);
    return;
  }

  recentLogs.forEach((log) => {
    const row = document.createElement("tr");
    row.append(
      createTableCell(formatLogTime(log.createdAt)),
      createTableCell(log.recipient || ""),
      createStatusCell(log.status),
      createTableCell((log.message || "").slice(0, 32))
    );
    recentLogsTableBody.append(row);
  });
}

function renderSmsLogs() {
  if (!logsTableBody) {
    return;
  }

  logsTableBody.textContent = "";
  const visibleLogs = filteredSmsLogs();
  if (visibleLogs.length === 0) {
    const row = document.createElement("tr");
    const cell = createTableCell("No SMS logs found.");
    cell.colSpan = 9;
    cell.className = "empty-cell";
    row.append(cell);
    logsTableBody.append(row);
    return;
  }

  visibleLogs.forEach((log) => {
    const row = document.createElement("tr");
    row.append(
      createTableCell(log.request_id || ""),
      createTableCell(formatLogDate(log.createdAt)),
      createTableCell(log.recipient || ""),
      createTableCell(log.message || ""),
      createTableCell("Gateway"),
      createStatusCell(log.status),
      createStatusCell(log.deliveryStatus || log.status),
      createTableCell(log.sentBy || "Admin"),
      createTableCell(log.device || (log.httpStatus ? `HTTP ${log.httpStatus}` : log.detail || ""))
    );
    logsTableBody.append(row);
  });
}

function renderAllLogs() {
  renderRecentSmsLogs();
  renderSmsLogs();
  updateDashboardMetrics();
  renderStationDataQuality();
  renderReplyParserSummary();
}

function currentOperator() {
  return authenticatedOperator || "__guest__";
}

function currentOperatorRole() {
  if (!authenticatedOperator) return "Viewer";
  return operators.find((operator) => operator.name === currentOperator())?.role || "Viewer";
}

function activeOperators() {
  return operators.filter((operator) => operator.status !== "Inactive");
}

async function verifyOperatorPin(operator, pinCode, options = {}) {
  if (!electronApi?.verifyOperatorPin) {
    return { ok: false, detail: "Open the desktop app to sign in." };
  }
  return electronApi.verifyOperatorPin({ operator, pinCode, purpose: options.purpose });
}

function fillOperatorSelects(selectedOperator = currentOperator()) {
  const options = activeOperators().map((operator) => new Option(`${operator.name} (${operator.role})`, operator.name));
  if (operatorSelect) {
    operatorSelect.replaceChildren(...options.map((option) => option.cloneNode(true)));
    operatorSelect.value = activeOperators().some((operator) => operator.name === selectedOperator) ? selectedOperator : "Admin";
  }
  if (loginOperator) {
    loginOperator.replaceChildren(...options);
    loginOperator.value = activeOperators().some((operator) => operator.name === selectedOperator) ? selectedOperator : "Admin";
  }
}

function showLoginDialog() {
  if (!loginDialog || !loginOperator || loginDialog.open) return;
  fillOperatorSelects(window.localStorage.getItem("tews.operator") || "Admin");
  loginPin.value = "";
  loginError.hidden = true;
  loginDialog.showModal();
}

function updateSessionUi() {
  const signedIn = Boolean(authenticatedOperator);
  navItems.forEach((item) => {
    const screen = item.dataset.screen;
    item.hidden = screen === "logs" || screen === "audit" || (!signedIn && !publicScreens.has(screen));
  });
  if (operatorProfile) operatorProfile.hidden = !signedIn;
  if (sessionStatus) sessionStatus.textContent = signedIn ? `Signed in: ${authenticatedOperator}` : "Guest access";
  if (sessionLogin) sessionLogin.hidden = signedIn;
  if (sessionLogout) sessionLogout.hidden = !signedIn;
  updateOperatorPermissions();
  renderContacts();
  renderInbox();
  renderOutbox();
}

async function requireSensitivePin(actionLabel, recipientCount) {
  const guestAction = !authenticatedOperator;
  if (!sensitiveActionDialog || !sensitiveActionForm) {
    if (guestAction) {
      showToast("Operator confirmation is unavailable. Open the desktop app to continue.");
      return null;
    }
    const pinCode = window.prompt(
      `${actionLabel} requires operator PIN.\n\nRecipients: ${recipientCount}\nOperator: ${currentOperator()}`
    );
    if (pinCode === null) {
      return null;
    }
    const result = await verifyOperatorPin(currentOperator(), pinCode);
    if (!result.ok) {
      showToast(result.detail || "Invalid operator PIN.");
      return null;
    }
    return { operator: currentOperator() };
  }

  if (previewDialog?.open) {
    previewDialog.close("pin");
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = (allowed) => {
      if (settled) {
        return;
      }
      settled = true;
      sensitiveActionForm.removeEventListener("submit", handleSubmit);
      sensitiveActionCancel?.removeEventListener("click", handleCancel);
      sensitiveActionDialog.removeEventListener("cancel", handleCancel);
      if (sensitiveActionPin) sensitiveActionPin.value = "";
      resolve(allowed);
    };
    const handleCancel = (event) => {
      event?.preventDefault();
      sensitiveActionDialog.close("cancel");
      finish(null);
    };
    const handleSubmit = async (event) => {
      event.preventDefault();
      sensitiveActionError.hidden = true;
      setBusy(sensitiveActionSubmit, true, "Checking...");
      try {
        const operator = sensitiveActionOperator.value;
        const result = await verifyOperatorPin(operator, sensitiveActionPin.value, { purpose: guestAction ? "guest-send" : undefined });
        if (!result.ok) {
          sensitiveActionError.textContent = result.detail || "Invalid operator PIN.";
          sensitiveActionError.hidden = false;
          sensitiveActionPin.select();
          return;
        }
        if (guestAction && !result.guestAuthorizationToken) {
          sensitiveActionError.textContent = "Guest send confirmation is unavailable. Please try again.";
          sensitiveActionError.hidden = false;
          return;
        }
        sensitiveActionDialog.close("confirm");
        finish({ operator: result.operator || operator, guestAuthorizationToken: result.guestAuthorizationToken || "" });
      } catch (error) {
        console.error(error);
        sensitiveActionError.textContent = "PIN verification failed.";
        sensitiveActionError.hidden = false;
      } finally {
        setBusy(sensitiveActionSubmit, false);
      }
    };

    if (sensitiveActionTitle) {
      sensitiveActionTitle.textContent = actionLabel;
    }
    if (sensitiveActionDetail) {
      sensitiveActionDetail.textContent = `${recipientCount} recipient${recipientCount === 1 ? "" : "s"} will receive CTAS command SMS. Enter your operator PIN to continue.`;
    }
    if (sensitiveActionOperator) {
      const available = guestAction
        ? activeOperators().filter((operator) => ["Admin", "Operator"].includes(operator.role))
        : activeOperators().filter((operator) => operator.name === authenticatedOperator);
      sensitiveActionOperator.replaceChildren(...available.map((operator) => new Option(`${operator.name} (${operator.role})`, operator.name)));
      sensitiveActionOperator.disabled = !guestAction;
      if (!available.length) {
        showToast("No authorized operator is available for confirmation.");
        finish(null);
        return;
      }
    }
    if (sensitiveActionPin) {
      sensitiveActionPin.value = "";
    }
    if (sensitiveActionError) {
      sensitiveActionError.hidden = true;
    }

    sensitiveActionForm.addEventListener("submit", handleSubmit);
    sensitiveActionCancel?.addEventListener("click", handleCancel);
    sensitiveActionDialog.addEventListener("cancel", handleCancel);
    sensitiveActionDialog.showModal();
    window.requestAnimationFrame(() => sensitiveActionPin?.focus());
  });
}

function updateOperatorPermissions() {
  const role = currentOperatorRole();
  const canOperate = ["Admin", "Operator"].includes(role);
  const canAdmin = role === "Admin";
  const controls = [
    addContactButton,
    deleteAllInboxButton,
    importStationsCsvButton,
    importTemplatesCsvButton,
    document.querySelector("#save-template"),
    deleteTemplateButton,
    cancelSelectedOutboxButton,
    deleteSelectedOutboxButton,
    saveSettingsButton,
    backupDatabaseButton,
    restoreDatabaseButton,
    applyStationSourceButton,
    userRoleForm?.querySelector('button[type="submit"]'),
    deleteUserRoleButton,
  ].filter(Boolean);

  controls.forEach((control) => {
    const needsAdmin = [
      saveSettingsButton,
      backupDatabaseButton,
      restoreDatabaseButton,
      applyStationSourceButton,
      userRoleForm?.querySelector('button[type="submit"]'),
      deleteUserRoleButton,
    ].includes(control);
    control.disabled = needsAdmin ? !canAdmin : !canOperate;
    control.title = control.disabled ? (authenticatedOperator ? `${role} is not allowed to use this action.` : "Log in to use this action.") : "";
  });
  if (sendSubmitButton) {
    sendSubmitButton.disabled = Boolean(authenticatedOperator) && !canOperate;
    sendSubmitButton.title = sendSubmitButton.disabled ? `${role} is not allowed to send commands.` : "";
  }
  if (retryAllFailedButton) {
    retryAllFailedButton.disabled = Boolean(authenticatedOperator) && !canOperate;
    retryAllFailedButton.title = retryAllFailedButton.disabled ? `${role} is not allowed to retry messages.` : "";
  }
  if (autoRetryToggle) {
    autoRetryToggle.disabled = !canOperate;
    autoRetryToggle.title = autoRetryToggle.disabled ? "Log in as an authorized operator to use automatic retry." : "";
  }
  updateProfileSummary();
}

function updateProfileSummary() {
  const operatorName = currentOperator();
  const operator = operators.find((item) => item.name === operatorName) || { role: "Viewer", status: "Active" };
  if (profileCurrentOperator) profileCurrentOperator.textContent = operatorName;
  if (profileCurrentRole) profileCurrentRole.textContent = operator.role || "Viewer";
  if (profileCurrentStatus) profileCurrentStatus.textContent = operator.status || "Active";
}

function updateDashboardMetrics() {
  const today = formatLocalDate(new Date());
  const sentToday = smsLogs.filter((log) => String(log.createdAt || "").slice(0, 10) === today);
  const failedOutbox = smsOutbox.filter((item) => item.status === "Failed");
  const pendingOutbox = smsOutbox.filter((item) => ["Pending", "Sending"].includes(item.status));

  if (metricSentToday) {
    metricSentToday.textContent = String(sentToday.length);
  }
  if (metricSentDetail) {
    metricSentDetail.textContent = sentToday[0]
      ? `Last sent ${formatLogTime(sentToday[0].createdAt)}`
      : "No sent messages today";
  }
  if (metricFailedSms) {
    metricFailedSms.textContent = String(failedOutbox.length);
  }
  if (metricPendingSms) {
    metricPendingSms.textContent = String(pendingOutbox.length);
  }
}

function stationDataQuality() {
  const phoneCounts = contacts.reduce((counts, contact) => {
    if (contact.phone) counts.set(contact.phone, (counts.get(contact.phone) || 0) + 1);
    return counts;
  }, new Map());
  const missingCoordinates = contacts.filter((contact) => !stationCoordinates(contact)).length;
  const missingCommands = contacts.filter((contact) => !contact.role?.trim() || !contact.deactivateCommand?.trim()).length;
  const missingRegion = contacts.filter((contact) => !contact.region?.trim()).length;
  const duplicatePhones = [...phoneCounts.values()].filter((count) => count > 1).reduce((sum, count) => sum + count, 0);
  return { missingCoordinates, missingCommands, missingRegion, duplicatePhones };
}

function renderStationDataQuality() {
  const quality = stationDataQuality();
  if (qualityCoordinates) qualityCoordinates.textContent = String(quality.missingCoordinates);
  if (qualityCommands) qualityCommands.textContent = String(quality.missingCommands);
  if (qualityRegion) qualityRegion.textContent = String(quality.missingRegion);
  if (qualityDuplicates) qualityDuplicates.textContent = String(quality.duplicatePhones);
  const issueCount = quality.missingCoordinates + quality.missingCommands + quality.missingRegion + quality.duplicatePhones;
  if (qualitySummary) {
    qualitySummary.textContent =
      issueCount === 0
        ? "Station data quality looks ready."
        : `${issueCount} station data issue${issueCount === 1 ? "" : "s"} need review before full deployment.`;
  }
}

function parseInboxReply(message = "") {
  const text = String(message || "");
  const upper = text.toUpperCase();
  const parsed = {};
  const batteryMatch = text.match(/\b(?:BAT|BATT|BATTERY)\s*[:=]?\s*(\d{1,3})\s*%?/i);
  const firmwareMatch = text.match(/\b(?:FW|FIRMWARE|F)\s*[:=]?\s*([A-Z0-9._-]+)/i);
  const alarmMatch = text.match(/\b(?:ALARM|SIREN|EWST)\s*[:=]?\s*(ON|OFF|0|1)\b/i);
  const signalMatch = text.match(/\b(?:SIG|SIGNAL|RSSI)\s*[:=]?\s*(-?\d+)/i);
  const serialMatch = text.match(/\b(?:SN|SERIAL)\s*[:=]?\s*([A-Z0-9._-]+)/i);

  if (batteryMatch) parsed.battery = `${Math.min(100, Number(batteryMatch[1]))}%`;
  if (firmwareMatch) parsed.firmware = firmwareMatch[1];
  if (alarmMatch) parsed.alarm = alarmMatch[1];
  if (signalMatch) parsed.signal = signalMatch[1];
  if (serialMatch) parsed.serial = serialMatch[1];
  if (/\b(OK|ACK|SUCCESS|RECEIVED|READY|ONLINE)\b/i.test(text)) parsed.status = "OK";
  if (/\b(FAIL|FAILED|ERROR|LOW BAT|OFFLINE)\b/i.test(text)) parsed.status = "Needs Review";
  if (!parsed.status && Object.keys(parsed).length > 0) parsed.status = "Parsed";
  if (!Object.keys(parsed).length && upper.includes("QUERY-DT")) parsed.status = "Status Reply";
  return parsed;
}

function renderReplyParserSummary() {
  const parsedItems = smsInbox.map((item) => ({ item, parsed: parseInboxReply(item.message) }));
  const statusCount = parsedItems.filter(({ parsed }) => parsed.status).length;
  const batteryCount = parsedItems.filter(({ parsed }) => parsed.battery).length;
  const firmwareCount = parsedItems.filter(({ parsed }) => parsed.firmware).length;
  const alarmCount = parsedItems.filter(({ parsed }) => parsed.alarm).length;
  if (replyStatusCount) replyStatusCount.textContent = String(statusCount);
  if (replyBatteryCount) replyBatteryCount.textContent = String(batteryCount);
  if (replyFirmwareCount) replyFirmwareCount.textContent = String(firmwareCount);
  if (replyAlarmCount) replyAlarmCount.textContent = String(alarmCount);
  const latestParsed = parsedItems.find(({ parsed }) => Object.keys(parsed).length > 0);
  if (replyParserSummary) {
    replyParserSummary.textContent = latestParsed
      ? `Latest parsed reply: ${latestParsed.item.stationName || latestParsed.item.sender || "Unknown"} (${Object.entries(latestParsed.parsed)
          .map(([key, value]) => `${key}: ${value}`)
          .join(", ")}).`
      : "No parsed replies yet.";
  }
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

function contactByPhone(phone) {
  const normalizedPhone = normalizePhoneForMatch(phone);
  return contacts.find((contact) => normalizePhoneForMatch(contact.phone) === normalizedPhone);
}

function commandForRecipient(number) {
  const contact = contactByPhone(number);
  return contact?.role?.trim() || "";
}

function deactivateCommandForRecipient(number) {
  const contact = contactByPhone(number);
  return contact?.deactivateCommand?.trim() || "";
}

function recipientMode() {
  return document.querySelector('input[name="recipientType"]:checked')?.value || "activate";
}

function isActivateMode() {
  return recipientMode() === "activate";
}

function isDeactivateMode() {
  return recipientMode() === "deactivate";
}

function isStationCommandMode() {
  return isActivateMode() || isDeactivateMode();
}

function updateRecipientModeUi() {
  const stationCommandMode = isStationCommandMode();
  const mode = recipientMode();
  if (advisoryParserPanel) {
    advisoryParserPanel.hidden = mode !== "advisory";
  }
  if (templateSelect) {
    templateSelect.disabled = stationCommandMode;
  }

  if (sendSubmitButton) {
    sendSubmitButton.textContent =
      mode === "activate" ? "ACTIVATE CTAS" : mode === "deactivate" ? "DEACTIVATE CTAS" : mode === "advisory" ? "GENERATE PROVINCES" : "SEND";
  }

  if (message) {
    message.readOnly = stationCommandMode || mode === "advisory";
    message.placeholder = stationCommandMode
      ? "Commands are loaded from the CTAS Stations database."
      : mode === "advisory" ? "Use Auto-Generate to load evacuation provinces and CTAS stations." : "Select a template or type an SMS command.";
  }

  if (messageModeHelp) {
    messageModeHelp.textContent =
      mode === "activate"
        ? "Activate CTAS uses each station's Activate Command automatically."
        : mode === "deactivate"
          ? "Deactivate CTAS uses each station's Deactivate Command automatically."
          : mode === "advisory"
            ? "PHIVOLCS ADVISORY matches evacuation provinces to CTAS stations."
            : "OTHER TEWS COMMANDS uses the selected template/message for all recipients.";
  }

  updateCharCount();
}

function recipientMessageMap() {
  const fallbackMessage = message.value.trim();
  return recipientNumbers().reduce((messages, number) => {
    messages[number] = isActivateMode()
      ? commandForRecipient(number)
      : isDeactivateMode()
        ? deactivateCommandForRecipient(number)
        : fallbackMessage;
    return messages;
  }, {});
}

function validateRecipientMessages(messagesByRecipient) {
  const entries = Object.entries(messagesByRecipient);
  const missing = entries.filter(([, text]) => !text.trim()).map(([number]) => number);
  const tooLong = entries.filter(([, text]) => text.length > maxMessageLength).map(([number]) => number);

  if (missing.length > 0) {
    if (isActivateMode()) {
      return `Missing CTAS Activate Command in station database for: ${missing.join(", ")}`;
    }
    if (isDeactivateMode()) {
      return `Missing CTAS Deactivate Command in station database for: ${missing.join(", ")}`;
    }
    return `Missing SMS command/message for: ${missing.join(", ")}`;
  }

  if (tooLong.length > 0) {
    return `Command/message exceeds ${maxMessageLength} characters for: ${tooLong.join(", ")}`;
  }

  return "";
}

function duplicateRecipientNumbers() {
  const seen = new Set();
  const duplicates = new Set();
  splitRecipientEntries(recipient.value)
    .flatMap(resolveRecipientEntry)
    .forEach((phone) => {
      if (seen.has(phone)) {
        duplicates.add(phone);
      }
      seen.add(phone);
    });
  return [...duplicates];
}

function filteredOutbox() {
  const query = outboxSearch?.value.trim().toLowerCase() || "";
  const status = outboxStatusFilter?.value || "All";

  return smsOutbox.filter((item) => {
    const matchesStatus = status === "All" || item.status === status;
    const matchesQuery = [
      item.request_id,
      item.recipient,
      item.message,
      item.status,
      item.lastError,
    ]
      .join(" ")
      .toLowerCase()
      .includes(query);
    return matchesStatus && matchesQuery;
  });
}

function filteredInbox() {
  const query = inboxSearch?.value.trim().toLowerCase() || "";
  const status = inboxStatusFilter?.value || "All";

  return smsInbox.filter((item) => {
    const matchesStatus = status === "All" || item.status === status;
    const matchesQuery = [
      item.stationName,
      item.sender,
      item.province,
      item.region,
      item.municipality,
      item.message,
      item.status,
    ]
      .join(" ")
      .toLowerCase()
      .includes(query);
    return matchesStatus && matchesQuery;
  });
}

function isRetryableOutboxStatus(status) {
  return ["Pending", "Failed"].includes(status);
}

function isRetryableOutboxItem(item) {
  return isRetryableOutboxStatus(item.status) && !(item.status === "Pending" && item.deliveryStatus === "Unconfirmed");
}

function canRetryOutboxItem(item) {
  return authenticatedOperator
    ? ["Admin", "Operator"].includes(currentOperatorRole()) && isRetryableOutboxItem(item)
    : item.status === "Failed";
}

function canSelectOutboxItem(item) {
  return ["Admin", "Operator"].includes(currentOperatorRole()) || (!authenticatedOperator && item.status === "Failed");
}

function selectedOutboxItems() {
  return smsOutbox.filter((item) => selectedOutboxIds.has(item.id));
}

function updateOutboxSelectionUi(visibleItems = filteredOutbox()) {
  const selectedCount = selectedOutboxItems().length;
  if (outboxSelectedCount) {
    outboxSelectedCount.textContent = `${selectedCount} selected`;
  }
  if (retrySelectedOutboxButton) retrySelectedOutboxButton.disabled = !selectedOutboxItems().some(canRetryOutboxItem);
  [cancelSelectedOutboxButton, deleteSelectedOutboxButton].forEach((button) => {
    if (button) button.disabled = selectedCount === 0 || !["Admin", "Operator"].includes(currentOperatorRole());
  });
  if (outboxSelectAll) {
    const selectableIds = visibleItems.filter(canSelectOutboxItem).map((item) => item.id);
    const selectedVisibleCount = selectableIds.filter((id) => selectedOutboxIds.has(id)).length;
    outboxSelectAll.checked = selectableIds.length > 0 && selectedVisibleCount === selectableIds.length;
    outboxSelectAll.indeterminate = selectedVisibleCount > 0 && selectedVisibleCount < selectableIds.length;
    outboxSelectAll.disabled = selectableIds.length === 0;
  }
}

function renderOutbox() {
  if (!outboxTableBody) {
    return;
  }

  outboxTableBody.textContent = "";
  const visibleItems = filteredOutbox();
  selectedOutboxIds = new Set([...selectedOutboxIds].filter((id) => smsOutbox.some((item) => item.id === id && canSelectOutboxItem(item))));
  if (visibleItems.length === 0) {
    const row = document.createElement("tr");
    const cell = createTableCell("No Outbox messages found.");
    cell.colSpan = 8;
    cell.className = "empty-cell";
    row.append(cell);
    outboxTableBody.append(row);
    updateOutboxSelectionUi(visibleItems);
    return;
  }

  visibleItems.forEach((item) => {
    const row = document.createElement("tr");
    const selectCell = document.createElement("td");
    const selectBox = document.createElement("input");
    const actionCell = document.createElement("td");
    const actionGroup = document.createElement("div");

    selectCell.className = "selection-cell";
    selectBox.type = "checkbox";
    selectBox.disabled = !canSelectOutboxItem(item);
    selectBox.checked = selectedOutboxIds.has(item.id);
    selectBox.setAttribute("aria-label", `Select Outbox message to ${item.recipient}`);
    selectBox.addEventListener("change", () => {
      if (selectBox.checked) {
        selectedOutboxIds.add(item.id);
      } else {
        selectedOutboxIds.delete(item.id);
      }
      updateOutboxSelectionUi(visibleItems);
    });
    selectCell.append(selectBox);

    if (isRetryableOutboxStatus(item.status)) {
      const retryButton = document.createElement("button");
      retryButton.className = "link-button";
      retryButton.type = "button";
      retryButton.textContent = "Retry";
      retryButton.disabled = !canRetryOutboxItem(item);
      if (item.status === "Pending" && item.deliveryStatus === "Unconfirmed") retryButton.title = "Await phone confirmation before retrying to avoid duplicate SMS.";
      retryButton.addEventListener("click", () => retryOutboxMessage(item));
      actionGroup.append(retryButton);
    }

    if (item.status !== "Cancelled" && item.status !== "Sending") {
      const cancelButton = document.createElement("button");
      cancelButton.className = "link-button";
      cancelButton.type = "button";
      cancelButton.textContent = "Cancel";
      cancelButton.disabled = !["Admin", "Operator"].includes(currentOperatorRole());
      cancelButton.addEventListener("click", () => cancelOutboxMessage(item));
      actionGroup.append(cancelButton);
    }

    if (item.status !== "Sending") {
      const deleteButton = document.createElement("button");
      deleteButton.className = "link-button danger";
      deleteButton.type = "button";
      deleteButton.textContent = "Delete";
      deleteButton.disabled = !["Admin", "Operator"].includes(currentOperatorRole());
      deleteButton.addEventListener("click", () => deleteOutboxMessage(item));
      actionGroup.append(deleteButton);
    }

    actionGroup.className = "action-group";
    actionCell.append(actionGroup);

    row.append(
      selectCell,
      createTableCell(formatLogDate(item.createdAt)),
      createTableCell(item.recipient || ""),
      createTableCell(item.message || ""),
      createStatusCell(item.status === "Pending" && item.deliveryStatus === "Unconfirmed" ? "Awaiting confirmation" : item.status),
      createTableCell(String(item.attempts || 0)),
      createTableCell(item.lastError || ""),
      actionCell
    );
    outboxTableBody.append(row);
  });
  updateOutboxSelectionUi(visibleItems);
}

function filteredSlmsData() {
  const search = document.querySelector("#slms-search").value.trim().toLowerCase();
  const from = document.querySelector("#slms-from").value;
  const to = document.querySelector("#slms-to").value;
  return slmsReadings.filter((item) => {
    const date = item.readingTime.slice(0, 10);
    return (!search || `${item.stationName} ${item.sender}`.toLowerCase().includes(search)) && (!from || date >= from) && (!to || date <= to);
  });
}

function slmsStationKey(item) {
  return item.stationId ? `station:${item.stationId}` : `sender:${item.sender || "unknown"}`;
}

function updateSlmsChartStations() {
  const select = document.querySelector("#slms-chart-station");
  const selected = select.value;
  const stations = new Map();
  slmsReadings.forEach((item) => stations.set(slmsStationKey(item), item.stationName || item.sender || "Unknown Station"));
  select.replaceChildren(new Option("Select a station", ""));
  [...stations.entries()].sort((first, second) => first[1].localeCompare(second[1])).forEach(([key, name]) => select.add(new Option(name, key)));
  if (stations.has(selected)) select.value = selected;
  else if (stations.size === 1) select.value = stations.keys().next().value;
}

function renderSlmsChart(readings) {
  const chart = document.querySelector("#slms-chart");
  const chartScroll = document.querySelector(".slms-chart-scroll");
  const tooltip = document.querySelector("#slms-chart-tooltip");
  const message = document.querySelector("#slms-chart-message");
  const station = document.querySelector("#slms-chart-station").value;
  const period = Number(document.querySelector("#slms-chart-period").value) || 0;
  const customFrom = document.querySelector("#slms-chart-from").value;
  const customTo = document.querySelector("#slms-chart-to").value;
  const invalidRange = !period && customFrom && customTo && customFrom > customTo;
  document.querySelector("#slms-chart-custom-dates").hidden = Boolean(period);
  const now = Date.now();
  const points = readings.filter((item) => slmsStationKey(item) === station && (period || ((!customFrom || item.readingTime.slice(0, 10) >= customFrom) && (!customTo || item.readingTime.slice(0, 10) <= customTo)))).map((item) => ({
    time: new Date(item.readingTime.replace(" ", "T")).getTime(), value: Number(item.waterLevel), readingTime: item.readingTime, waterLevel: item.waterLevel,
  })).filter((point) => Number.isFinite(point.time) && Number.isFinite(point.value) && (!period || (point.time >= now - period * 3600000 && point.time <= now))).sort((first, second) => first.time - second.time);
  chart.replaceChildren();
  const start = points.length ? new Date(points[0].time) : null;
  if (start) start.setMinutes(0, 0, 0);
  const end = points.length ? Math.max(start.getTime() + 3600000, Math.ceil(points[points.length - 1].time / 3600000) * 3600000) : 0;
  const hours = start ? Math.round((end - start.getTime()) / 3600000) : 0;
  const tooWide = hours > 744;
  const chartHidden = !station || invalidRange || points.length === 0 || tooWide;
  chart.toggleAttribute("hidden", chartHidden);
  chartScroll.hidden = chartHidden;
  tooltip.hidden = true;
  message.hidden = !chartHidden;
  document.querySelector("#slms-chart-summary").hidden = chartHidden;
  document.querySelector("#slms-chart-note").hidden = chartHidden;
  if (chartHidden) {
    message.textContent = !station ? "Select a station to view its water level readings." : invalidRange ? "Chart date from must be on or before chart date to." : tooWide ? "Select a date range of 31 days or less to display hourly labels." : "No water level readings match the selected filters and chart period.";
    return;
  }
  const latest = points[points.length - 1];
  document.querySelector("#slms-chart-latest").textContent = `${latest.waterLevel} m`;
  document.querySelector("#slms-chart-latest-time").textContent = latest.readingTime;
  const add = (tag, attributes, text) => {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, String(value)));
    if (text !== undefined) node.textContent = text;
    chart.append(node);
    return node;
  };
  const left = 85, right = Math.max(465, chartScroll.clientWidth - 35, left + hours * 78), top = 25, bottom = 250;
  const minTime = start.getTime(), maxTime = end;
  const chartWidth = right + 35;
  chart.setAttribute("viewBox", `0 0 ${chartWidth} 330`);
  chart.style.width = `${chartWidth}px`;
  const low = points.reduce((minimum, point) => Math.min(minimum, point.value), Infinity);
  const high = points.reduce((maximum, point) => Math.max(maximum, point.value), -Infinity);
  const formatLevel = (value) => value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 6 });
  document.querySelector("#slms-chart-low").textContent = `${formatLevel(low)} m`;
  document.querySelector("#slms-chart-high").textContent = `${formatLevel(high)} m`;
  document.querySelector("#slms-chart-total").textContent = String(points.length);
  const padding = high === low ? Math.max(Math.abs(high) * 0.05, 0.1) : (high - low) * 0.1;
  const minValue = low - padding, maxValue = high + padding;
  const x = (time) => left + (time - minTime) / (maxTime - minTime) * (right - left);
  const y = (value) => bottom - (value - minValue) / (maxValue - minValue) * (bottom - top);
  const precision = Math.min(6, Math.max(2, Math.ceil(-Math.log10((maxValue - minValue) / 4)) + 1));
  for (let tick = 0; tick <= 4; tick += 1) {
    const value = minValue + (maxValue - minValue) * tick / 4;
    const position = y(value);
    add("line", { x1: left, y1: position, x2: right, y2: position, class: "grid" });
    add("text", { x: left - 12, y: position + 5, "text-anchor": "end" }, value.toFixed(precision));
  }
  for (let tick = 0; tick <= hours; tick += 1) {
    const time = minTime + tick * 3600000;
    const date = new Date(time);
    const position = x(time);
    add("line", { x1: position, y1: top, x2: position, y2: bottom, class: "grid" });
    add("text", { x: position, y: bottom + 22, "text-anchor": "middle" }, `${String(date.getHours()).padStart(2, "0")}:00`);
    if (tick === 0 || date.getHours() === 0) add("text", { x: position, y: bottom + 42, "text-anchor": "middle" }, date.toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" }));
  }
  add("text", { x: left, y: 16 }, "Water level (m)");
  let segment = [];
  points.forEach((point, index) => {
    if (index && point.time - points[index - 1].time > 2 * 3600000) {
      if (segment.length > 1) add("polyline", { points: segment.join(" "), class: "line" });
      segment = [];
    }
    segment.push(`${x(point.time)},${y(point.value)}`);
  });
  if (segment.length > 1) add("polyline", { points: segment.join(" "), class: "line" });
  points.forEach((point) => {
    const circle = add("circle", { cx: x(point.time), cy: y(point.value), r: 5, class: "point", tabindex: "0", "aria-label": `${point.readingTime}: ${point.waterLevel} meters` });
    const title = document.createElementNS("http://www.w3.org/2000/svg", "title");
    title.textContent = `${point.readingTime} — ${point.waterLevel} m`;
    circle.append(title);
    const showTooltip = () => {
      const rect = circle.getBoundingClientRect();
      document.querySelector("#slms-tooltip-level").textContent = `${point.waterLevel} m`;
      document.querySelector("#slms-tooltip-time").textContent = point.readingTime;
      tooltip.hidden = false;
      const tooltipRect = tooltip.getBoundingClientRect();
      tooltip.style.left = `${Math.max(8, Math.min(window.innerWidth - tooltipRect.width - 8, rect.left + rect.width / 2 - tooltipRect.width / 2))}px`;
      tooltip.style.top = `${Math.max(8, rect.top - tooltipRect.height - 10)}px`;
    };
    circle.addEventListener("mouseenter", showTooltip);
    circle.addEventListener("focus", showTooltip);
    circle.addEventListener("mouseleave", () => { tooltip.hidden = true; });
    circle.addEventListener("blur", () => { tooltip.hidden = true; });
  });
}

function renderSlmsData() {
  const body = document.querySelector("#slms-table-body");
  const readings = filteredSlmsData();
  renderSlmsChart(readings);
  if (slmsOffset >= readings.length) slmsOffset = Math.max(0, Math.ceil(readings.length / pageSize) - 1) * pageSize;
  body.textContent = "";
  for (const item of readings.slice(slmsOffset, slmsOffset + pageSize)) {
    const row = document.createElement("tr");
    [item.readingTime, item.stationName || item.sender || "Unknown Station", item.waterLevel, item.battery, item.batteryBoost, item.dry, item.wet1, item.wet2, item.wet3, item.page, formatLogDate(item.receivedAt), item.message].forEach((value) => row.append(createTableCell(value)));
    body.append(row);
  }
  if (!readings.length) {
    const row = document.createElement("tr");
    const cell = createTableCell("No valid SLMS readings match the selected filters.");
    cell.colSpan = 12;
    cell.className = "empty-cell";
    row.append(cell);
    body.append(row);
  }
  document.querySelector("#slms-count").textContent = readings.length ? `Showing ${slmsOffset + 1}–${Math.min(slmsOffset + pageSize, readings.length)} of ${readings.length} readings` : "No readings";
  document.querySelector("#slms-prev").disabled = slmsOffset === 0;
  document.querySelector("#slms-next").disabled = slmsOffset + pageSize >= readings.length;
}

async function refreshSlmsData() {
  try {
    if (!electronApi?.getSlmsData) throw new Error("Desktop API unavailable");
    const result = await electronApi.getSlmsData();
    slmsReadings = Array.isArray(result.readings) ? result.readings : [];
    updateSlmsChartStations();
    renderSlmsData();
  } catch (error) {
    console.error(error);
    showToast("Could not load SLMS data.");
  }
}

function downloadSlmsBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function exportSlmsChartImage() {
  const chart = document.querySelector("#slms-chart");
  if (chart.hasAttribute("hidden")) throw new Error("Select a station and date range with readings to export the chart.");
  const viewBox = chart.viewBox.baseVal;
  const width = Math.ceil(viewBox.width);
  const height = Math.ceil(viewBox.height);
  if (width > 16384) throw new Error("Chart is too wide for an image. Select a shorter date range and try again.");
  const clone = chart.cloneNode(true);
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", width);
  clone.setAttribute("height", height);
  clone.style.width = `${width}px`;
  const originals = [chart, ...chart.querySelectorAll("*")];
  const copies = [clone, ...clone.querySelectorAll("*")];
  originals.forEach((element, index) => {
    const style = window.getComputedStyle(element);
    for (const property of ["fill", "stroke", "stroke-width", "stroke-linejoin", "stroke-linecap", "font-size", "font-family", "opacity"]) {
      copies[index].style.setProperty(property, style.getPropertyValue(property));
    }
  });
  const source = new Blob([new XMLSerializer().serializeToString(clone)], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(source);
  try {
    const image = new Image();
    await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = () => reject(new Error("Could not render the chart image.")); image.src = url; });
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height + 80;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not create the chart image.");
    const theme = window.getComputedStyle(document.documentElement);
    context.fillStyle = theme.getPropertyValue("--surface-2").trim() || "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = theme.getPropertyValue("--text").trim() || "#172234";
    context.font = "bold 20px sans-serif";
    context.fillText("SLMS Water Level", 24, 30);
    context.font = "14px sans-serif";
    const station = document.querySelector("#slms-chart-station").selectedOptions[0]?.textContent || "Station";
    context.fillText(`${station} · Reading date and time · meters`, 24, 55);
    context.drawImage(image, 0, 80, width, height);
    const imageBlob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!imageBlob) throw new Error("Could not create the chart image.");
    downloadSlmsBlob(imageBlob, `slms-chart-${formatLocalDate(new Date())}.png`);
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function exportSlmsData() {
  const format = document.querySelector("#slms-export-format").value;
  const items = filteredSlmsData();
  if (format === "png") {
    await exportSlmsChartImage();
    return;
  }
  if (!items.length) throw new Error("No filtered SLMS readings to export.");
  if (format === "pdf") {
    if (!electronApi?.exportSlmsPdf) throw new Error("PDF export is available in the desktop app.");
    const rows = items.map((item) => ({ ...item, stationName: item.stationName || "Unknown Station", receivedAt: formatLogDate(item.receivedAt) }));
    const filters = `Station / sender: ${document.querySelector("#slms-search").value || "All"}; reading dates: ${document.querySelector("#slms-from").value || "Any"} to ${document.querySelector("#slms-to").value || "Any"}`;
    const result = await electronApi.exportSlmsPdf({ rows, filters });
    if (!result.ok || !result.data) throw new Error(result.detail || "Could not create PDF.");
    const bytes = Uint8Array.from(atob(result.data), (character) => character.charCodeAt(0));
    downloadSlmsBlob(new Blob([bytes], { type: "application/pdf" }), `slms-data-${formatLocalDate(new Date())}.pdf`);
    return;
  }
  const headers = ["Reading Date / Time", "Station", "Sender", "Water Level (m)", "Battery", "Battery Boost", "Dry", "Wet 1", "Wet 2", "Wet 3", "Page", "SMS Received", "Original Message"];
  const safeCell = (value) => /^[\s]*[=+\-@\t\r]/.test(String(value ?? "")) ? `'${value}` : value;
  const rows = items.map((item) => ({
    "Reading Date / Time": item.readingTime, Station: safeCell(item.stationName || "Unknown Station"), Sender: safeCell(item.sender),
    "Water Level (m)": item.waterLevel, Battery: item.battery, "Battery Boost": item.batteryBoost, Dry: item.dry, "Wet 1": item.wet1, "Wet 2": item.wet2, "Wet 3": item.wet3,
    Page: item.page, "SMS Received": formatLogDate(item.receivedAt), "Original Message": safeCell(item.message),
  }));
  downloadCsv(`slms-data-${formatLocalDate(new Date())}.csv`, headers, rows);
}

function renderInbox() {
  if (!inboxTableBody) {
    return;
  }

  inboxTableBody.textContent = "";
  const visibleItems = filteredInbox();
  renderReplyParserSummary();
  if (visibleItems.length === 0) {
    const row = document.createElement("tr");
    const cell = createTableCell("No received messages found.");
    cell.colSpan = 8;
    cell.className = "empty-cell";
    row.append(cell);
    inboxTableBody.append(row);
    return;
  }

  visibleItems.forEach((item) => {
    const row = document.createElement("tr");
    const actionCell = document.createElement("td");
    const actionGroup = document.createElement("div");
    const messageCell = document.createElement("td");
    const messageText = document.createElement("div");
    const parsedReply = parseInboxReply(item.message);
    messageText.textContent = item.message || "";
    messageCell.append(messageText);
    if (Object.keys(parsedReply).length > 0) {
      const parsedMeta = document.createElement("small");
      parsedMeta.className = "parsed-reply-meta";
      parsedMeta.textContent = Object.entries(parsedReply)
        .map(([key, value]) => `${key}: ${value}`)
        .join(" | ");
      messageCell.append(parsedMeta);
    }
    if (item.status === "Unread") {
      const readButton = document.createElement("button");
      readButton.className = "link-button";
      readButton.type = "button";
      readButton.textContent = "Mark Read";
      readButton.disabled = !["Admin", "Operator"].includes(currentOperatorRole());
      readButton.addEventListener("click", () => markInboxRead(item));
      actionGroup.append(readButton);
    }

    const deleteButton = document.createElement("button");
    deleteButton.className = "link-button danger";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.disabled = !["Admin", "Operator"].includes(currentOperatorRole());
    deleteButton.addEventListener("click", () => deleteInboxMessage(item));
    actionGroup.append(deleteButton);
    actionGroup.className = "action-group";
    actionCell.append(actionGroup);

    row.append(
      createTableCell(formatLogDate(item.receivedAt)),
      createTableCell(item.stationName || "Unknown Station"),
      createTableCell(item.sender || ""),
      createTableCell(item.province || ""),
      createTableCell(item.region || ""),
      messageCell,
      createStatusCell(item.status || "Unread"),
      actionCell
    );
    inboxTableBody.append(row);
  });
}

function updateLogsPager() {
  if (!logsPageInfo) {
    return;
  }

  const start = logsTotal === 0 ? 0 : logsOffset + 1;
  const end = Math.min(logsOffset + smsLogs.length, logsTotal);
  logsPageInfo.textContent = `Showing ${start}-${end} of ${logsTotal} logs`;
  if (logsPrevPageButton) {
    logsPrevPageButton.disabled = logsOffset === 0;
  }
  if (logsNextPageButton) {
    logsNextPageButton.disabled = logsOffset + pageSize >= logsTotal;
  }
}

function updateOutboxPager() {
  if (!outboxPageInfo) {
    return;
  }

  const start = outboxTotal === 0 ? 0 : outboxOffset + 1;
  const end = Math.min(outboxOffset + smsOutbox.length, outboxTotal);
  outboxPageInfo.textContent = `Showing ${start}-${end} of ${outboxTotal} Outbox messages`;
  if (outboxPrevPageButton) {
    outboxPrevPageButton.disabled = outboxOffset === 0;
  }
  if (outboxNextPageButton) {
    outboxNextPageButton.disabled = outboxOffset + pageSize >= outboxTotal;
  }
}

function updateInboxPager() {
  if (!inboxPageInfo) {
    return;
  }

  const start = inboxTotal === 0 ? 0 : inboxOffset + 1;
  const end = Math.min(inboxOffset + smsInbox.length, inboxTotal);
  inboxPageInfo.textContent = `Showing ${start}-${end} of ${inboxTotal} Inbox messages`;
  if (inboxPrevPageButton) {
    inboxPrevPageButton.disabled = inboxOffset === 0;
  }
  if (inboxNextPageButton) {
    inboxNextPageButton.disabled = inboxOffset + pageSize >= inboxTotal;
  }
}

async function refreshSmsLogs() {
  if (!electronApi?.getSmsLogs) {
    smsLogs = [];
    renderAllLogs();
    return;
  }

  try {
    const result = await electronApi.getSmsLogs({ limit: pageSize, offset: logsOffset });
    smsLogs = Array.isArray(result.logs) ? result.logs : [];
    logsTotal = Number(result.total || smsLogs.length);
  } catch (error) {
    console.error(error);
    smsLogs = [];
    showToast("SMS logs failed to load.");
  }

  renderAllLogs();
  updateLogsPager();
}

async function refreshOutbox() {
  if (!electronApi?.getOutbox) {
    smsOutbox = [];
    renderOutbox();
    return;
  }

  try {
    const result = await electronApi.getOutbox({ limit: pageSize, offset: outboxOffset });
    smsOutbox = Array.isArray(result.outbox) ? result.outbox : [];
    outboxTotal = Number(result.total || smsOutbox.length);
  } catch (error) {
    console.error(error);
    smsOutbox = [];
    showToast("Outbox failed to load.");
  }

  renderOutbox();
  updateOutboxPager();
  updateDashboardMetrics();
}

async function refreshInbox(options = {}) {
  if (!electronApi?.getInbox) {
    smsInbox = [];
    renderInbox();
    return;
  }

  if (options.forceSync) {
    inboxOffset = 0;
  }

  setBusy(refreshInboxButton, true, "Syncing...");
  try {
    const apiCall = options.forceSync && electronApi.syncInbox ? electronApi.syncInbox : electronApi.getInbox;
    let result = await apiCall({ limit: pageSize, offset: inboxOffset });
    smsInbox = Array.isArray(result.inbox) ? result.inbox : [];
    inboxTotal = Number(result.total || smsInbox.length);
    if (inboxTotal > 0 && inboxOffset >= inboxTotal && electronApi.getInbox) {
      inboxOffset = 0;
      result = await electronApi.getInbox({ limit: pageSize, offset: inboxOffset, sync: false });
      smsInbox = Array.isArray(result.inbox) ? result.inbox : [];
      inboxTotal = Number(result.total || smsInbox.length);
    }
    if (!result.ok && result.detail) {
      showToast(result.detail);
    } else if (typeof result.synced === "number") {
      const fetched = Number(result.fetched || 0);
      const detail =
        result.synced === 0 && fetched > 0
          ? `Inbox synced. No new messages; ${fetched} already imported.`
          : result.detail || `Inbox synced. ${result.synced} new message(s).`;
      showToast(detail);
    }
  } catch (error) {
    console.error(error);
    smsInbox = [];
    showToast("Inbox failed to sync.");
  } finally {
    setBusy(refreshInboxButton, false);
  }

  renderInbox();
  updateInboxPager();
}

async function markInboxRead(item) {
  if (!electronApi?.markInboxRead) {
    showToast("Open this app with Electron to update Inbox messages.");
    return;
  }

  try {
    const result = await electronApi.markInboxRead({ id: item.id, operator: currentOperator() });
    smsInbox = Array.isArray(result.inbox) ? result.inbox : smsInbox;
    renderInbox();
    updateInboxPager();
    showToast(result.detail || "Inbox message updated.");
  } catch (error) {
    console.error(error);
    showToast("Inbox update failed.");
  }
}

async function deleteInboxMessage(item) {
  if (!electronApi?.deleteInboxMessage) {
    showToast("Open this app with Electron to delete Inbox messages.");
    return;
  }

  if (!window.confirm(`Delete Inbox message from ${item.sender || "this sender"}?`)) {
    return;
  }

  try {
    const result = await electronApi.deleteInboxMessage({ id: item.id, operator: currentOperator() });
    smsInbox = Array.isArray(result.inbox) ? result.inbox : smsInbox;
    renderInbox();
    updateInboxPager();
    showToast(result.detail || "Inbox message deleted.");
  } catch (error) {
    console.error(error);
    showToast("Inbox delete failed.");
  }
}

async function deleteAllInboxMessages() {
  if (!electronApi?.deleteAllInboxMessages) {
    showToast("Open this app with Electron to delete Inbox messages.");
    return;
  }

  if (inboxTotal === 0 && smsInbox.length === 0) {
    showToast("Inbox is already empty.");
    return;
  }

  if (!window.confirm("Delete all Inbox messages? This cannot be undone.")) {
    return;
  }

  try {
    const result = await electronApi.deleteAllInboxMessages({ operator: currentOperator() });
    smsInbox = Array.isArray(result.inbox) ? result.inbox : [];
    inboxTotal = Number(result.total || 0);
    inboxOffset = 0;
    renderInbox();
    updateInboxPager();
    showToast(result.detail || "All Inbox messages deleted.");
  } catch (error) {
    console.error(error);
    showToast("Inbox delete all failed.");
  }
}

async function retryOutboxMessage(item) {
  if (!electronApi?.retryOutboxMessage) {
    showToast("Open this app with Electron to retry Outbox messages.");
    return;
  }

  if (!canRetryOutboxItem(item)) {
    showToast("This message cannot be retried with the current access.");
    return;
  }
  if (!authenticatedOperator && !window.confirm(`Retry the failed SMS to ${item.recipient}? Confirm the message was not already sent to avoid a duplicate.`)) return;

  setLastAction(`Retrying SMS to ${item.recipient}`);
  try {
    const result = await electronApi.retryOutboxMessage({ id: item.id, operator: currentOperator() });
    if (Array.isArray(result.outbox)) {
      smsOutbox = result.outbox;
    }
    if (Array.isArray(result.logs)) {
      smsLogs = result.logs;
    }
    renderOutbox();
    renderAllLogs();
    updateDashboardMetrics();
    showToast(result.detail || (result.ok ? "Outbox message sent." : "Retry failed."));
    setLastAction(result.ok ? "Outbox retry sent" : result.pending ? "Outbox awaiting confirmation" : "Outbox retry failed");
  } catch (error) {
    console.error(error);
    showToast("Outbox retry failed.");
  }
}

async function cancelOutboxMessage(item) {
  if (!window.confirm(`Cancel SMS to ${item.recipient}?`)) {
    return;
  }

  try {
    const result = await electronApi.cancelOutboxMessage({ id: item.id, operator: currentOperator() });
    smsOutbox = Array.isArray(result.outbox) ? result.outbox : smsOutbox;
    renderOutbox();
    updateDashboardMetrics();
    showToast(result.detail || "Outbox message cancelled.");
    setLastAction(`Outbox cancelled: ${item.recipient}`);
  } catch (error) {
    console.error(error);
    showToast("Outbox cancel failed.");
  }
}

async function deleteOutboxMessage(item) {
  if (!window.confirm(`Delete Outbox message to ${item.recipient}?`)) {
    return;
  }

  try {
    const result = await electronApi.deleteOutboxMessage({ id: item.id, operator: currentOperator() });
    smsOutbox = Array.isArray(result.outbox) ? result.outbox : smsOutbox;
    renderOutbox();
    updateDashboardMetrics();
    showToast(result.detail || "Outbox message deleted.");
    setLastAction(`Outbox deleted: ${item.recipient}`);
  } catch (error) {
    console.error(error);
    showToast("Outbox delete failed.");
  }
}

async function retryAllFailedOutbox() {
  const retryableCount = smsOutbox.filter(isRetryableOutboxItem).length;
  if (authenticatedOperator && retryableCount === 0) {
    showToast("No failed or pending Outbox messages to retry.");
    return;
  }
  if (!authenticatedOperator && !window.confirm("Retry all failed messages in the entire Outbox? Confirm they were not already sent to avoid duplicates.")) return;

  setBusy(retryAllFailedButton, true, "Retrying...");
  try {
    const result = await electronApi.retryAllFailedOutbox({ operator: currentOperator() });
    smsOutbox = Array.isArray(result.outbox) ? result.outbox : smsOutbox;
    smsLogs = Array.isArray(result.logs) ? result.logs : smsLogs;
    renderOutbox();
    renderAllLogs();
    await refreshAudit();
    showToast(result.detail || "Retry all completed.");
    setLastAction(`Retry all completed: ${result.sent_count || 0} sent`);
  } catch (error) {
    console.error(error);
    showToast("Retry all failed.");
  } finally {
    setBusy(retryAllFailedButton, false);
  }
}

async function retrySelectedOutbox() {
  const items = selectedOutboxItems().filter(canRetryOutboxItem);
  if (items.length === 0) {
    showToast(authenticatedOperator ? "Select pending or failed Outbox messages to retry." : "Select failed Outbox messages to retry.");
    return;
  }
  if (!authenticatedOperator && !window.confirm(`Retry ${items.length} selected failed message${items.length === 1 ? "" : "s"}? Confirm they were not already sent to avoid duplicates.`)) return;
  setBusy(retrySelectedOutboxButton, true, "Retrying...");
  try {
    let sentCount = 0;
    for (const item of items) {
      const result = await electronApi.retryOutboxMessage({ id: item.id, operator: currentOperator() });
      if (result.ok) sentCount += 1;
      smsOutbox = Array.isArray(result.outbox) ? result.outbox : smsOutbox;
      smsLogs = Array.isArray(result.logs) ? result.logs : smsLogs;
    }
    selectedOutboxIds.clear();
    renderOutbox();
    renderAllLogs();
    await refreshAudit();
    showToast(`Retry completed: ${sentCount} of ${items.length} sent.`);
  } catch (error) {
    console.error(error);
    showToast("Selected Outbox retry failed.");
  } finally {
    setBusy(retrySelectedOutboxButton, false);
  }
}

async function cancelSelectedOutbox() {
  const items = selectedOutboxItems().filter((item) => item.status !== "Cancelled" && item.status !== "Sending");
  if (items.length === 0) {
    showToast("Select cancellable Outbox messages.");
    return;
  }
  if (!window.confirm(`Cancel ${items.length} selected Outbox message${items.length === 1 ? "" : "s"}?`)) {
    return;
  }
  setBusy(cancelSelectedOutboxButton, true, "Cancelling...");
  try {
    for (const item of items) {
      const result = await electronApi.cancelOutboxMessage({ id: item.id, operator: currentOperator() });
      smsOutbox = Array.isArray(result.outbox) ? result.outbox : smsOutbox;
    }
    selectedOutboxIds.clear();
    renderOutbox();
    updateDashboardMetrics();
    await refreshAudit();
    showToast("Selected Outbox messages cancelled.");
  } catch (error) {
    console.error(error);
    showToast("Selected Outbox cancel failed.");
  } finally {
    setBusy(cancelSelectedOutboxButton, false);
  }
}

async function deleteSelectedOutbox() {
  const items = selectedOutboxItems().filter((item) => item.status !== "Sending");
  if (items.length === 0) {
    showToast("Select deletable Outbox messages.");
    return;
  }
  if (!window.confirm(`Delete ${items.length} selected Outbox message${items.length === 1 ? "" : "s"}? This cannot be undone.`)) {
    return;
  }
  setBusy(deleteSelectedOutboxButton, true, "Deleting...");
  try {
    for (const item of items) {
      const result = await electronApi.deleteOutboxMessage({ id: item.id, operator: currentOperator() });
      smsOutbox = Array.isArray(result.outbox) ? result.outbox : smsOutbox;
    }
    selectedOutboxIds.clear();
    renderOutbox();
    updateDashboardMetrics();
    await refreshAudit();
    showToast("Selected Outbox messages deleted.");
  } catch (error) {
    console.error(error);
    showToast("Selected Outbox delete failed.");
  } finally {
    setBusy(deleteSelectedOutboxButton, false);
  }
}

function renderAuditEvents() {
  if (!auditTableBody) {
    return;
  }

  auditTableBody.textContent = "";
  const visibleEvents = auditEvents;
  if (auditPrevPage) auditPrevPage.disabled = auditOffset === 0;
  if (auditNextPage) auditNextPage.disabled = auditOffset + visibleEvents.length >= auditTotal;
  if (auditPageInfo) auditPageInfo.textContent = auditTotal
    ? `Showing ${auditOffset + 1}–${auditOffset + visibleEvents.length} of ${auditTotal} audit records`
    : "No audit records found";
  if (visibleEvents.length === 0) {
    const row = document.createElement("tr");
    const cell = createTableCell("No audit events found.");
    cell.colSpan = 5;
    cell.className = "empty-cell";
    row.append(cell);
    auditTableBody.append(row);
    return;
  }

  visibleEvents.forEach((event) => {
    const row = document.createElement("tr");
    row.append(
      createTableCell(formatLogDate(event.createdAt)),
      createTableCell(event.eventType || ""),
      createTableCell(event.actor || ""),
      createTableCell(event.target || ""),
      createTableCell(event.detail || "")
    );
    auditTableBody.append(row);
  });
}

async function refreshAudit() {
  const requestSequence = ++auditRequestSequence;
  if (!electronApi?.getAuditEvents) {
    auditEvents = [];
    auditTotal = 0;
    renderAuditEvents();
    return;
  }

  try {
    const result = await electronApi.getAuditEvents({
      activity: auditActivity?.value || "stations",
      search: auditSearch?.value.trim() || "",
      limit: pageSize,
      offset: auditOffset,
    });
    if (requestSequence !== auditRequestSequence) return;
    if (!result.ok) throw new Error(result.detail || "Audit records could not be loaded.");
    auditEvents = Array.isArray(result.events) ? result.events : [];
    auditTotal = Number(result.total || 0);
    if (auditOffset > 0 && auditOffset >= auditTotal) {
      auditOffset = Math.max(0, Math.ceil(auditTotal / pageSize) - 1) * pageSize;
      return refreshAudit();
    }
  } catch (error) {
    if (requestSequence !== auditRequestSequence) return;
    console.error(error);
    auditEvents = [];
    auditTotal = 0;
    showToast("Audit trail failed to load.");
  }
  renderAuditEvents();
}

function populateConversationStations() {
  if (!conversationStation) {
    return;
  }

  const currentValue = conversationStation.value;
  conversationStation.replaceChildren(
    new Option("Select station", ""),
    ...contacts.map((contact) => new Option(`${contact.name} - ${contact.station}`, contact.id))
  );
  conversationStation.value = contacts.some((contact) => contact.id === currentValue)
    ? currentValue
    : contacts[0]?.id || "";
}

function renderConversation(messages = []) {
  if (!conversationTableBody) {
    return;
  }

  conversationTableBody.textContent = "";
  if (messages.length === 0) {
    const row = document.createElement("tr");
    const cell = createTableCell("No conversation messages found.");
    cell.colSpan = 6;
    cell.className = "empty-cell";
    row.append(cell);
    conversationTableBody.append(row);
    return;
  }

  messages.forEach((item) => {
    const row = document.createElement("tr");
    row.append(
      createTableCell(formatLogDate(item.timestamp)),
      createTableCell(item.type || ""),
      createTableCell(item.message || ""),
      createStatusCell(item.status || ""),
      createTableCell(item.detail || ""),
      createTableCell(item.operator || "")
    );
    conversationTableBody.append(row);
  });
}

async function refreshConversation() {
  if (!electronApi?.getStationConversation || !conversationStation?.value) {
    renderConversation([]);
    return;
  }

  setBusy(refreshConversationButton, true, "Refreshing...");
  try {
    const result = await electronApi.getStationConversation({ stationId: conversationStation.value });
    renderConversation(Array.isArray(result.messages) ? result.messages : []);
    showToast(result.detail || "Conversation loaded.");
  } catch (error) {
    console.error(error);
    renderConversation([]);
    showToast("Conversation failed to load.");
  } finally {
    setBusy(refreshConversationButton, false);
  }
}

async function refreshDiagnostics() {
  if (!electronApi?.getGatewayDiagnostics) {
    return;
  }

  setBusy(refreshDiagnosticsButton, true, "Refreshing...");
  try {
    const result = await electronApi.getGatewayDiagnostics();
    diagAdb.textContent = result.adb?.ok ? "Ready" : "Not Ready";
    diagAdbDetail.textContent = result.adb?.detail || "USB connection";
    diagGateway.textContent = result.gateway?.ok ? "Ready" : "Not Ready";
    diagGatewayDetail.textContent = result.gateway?.detail || "Gateway health";
    diagInbox.textContent = String(result.counts?.inbox ?? 0);
    diagInboxDetail.textContent = result.latestInboxAt ? `Last reply ${formatLogDate(result.latestInboxAt)}` : "Received messages";
    diagOutbox.textContent = String(result.counts?.outbox ?? 0);
    diagOutboxDetail.textContent = `${result.counts?.failedOutbox ?? 0} failed`;
    diagGatewayMode.textContent = result.config?.gatewayMode || "legacy";
    diagPort.textContent = `${result.config?.gatewayHost || "127.0.0.1"}:${result.config?.desktopPort || 8787}`;
    diagLastSent.textContent = result.latestSentAt ? formatLogDate(result.latestSentAt) : "None";
    diagLastReply.textContent = result.latestInboxAt ? formatLogDate(result.latestInboxAt) : "None";
    diagDb.textContent = result.databasePath || "Unknown";
    showToast(result.detail || "Diagnostics loaded.");
  } catch (error) {
    console.error(error);
    showToast("Diagnostics failed to load.");
  } finally {
    setBusy(refreshDiagnosticsButton, false);
  }
}

function clearUserRoleForm() {
  if (userRoleId) userRoleId.value = "";
  if (userRoleName) userRoleName.value = "";
  if (userRoleSelect) userRoleSelect.value = "Viewer";
  if (userRoleStatus) userRoleStatus.value = "Active";
  if (userRolePin) userRolePin.value = "";
}

function loadUserRoleIntoForm(user) {
  if (userRoleId) userRoleId.value = user.id;
  if (userRoleName) userRoleName.value = user.name;
  if (userRoleSelect) userRoleSelect.value = user.role;
  if (userRoleStatus) userRoleStatus.value = user.status || "Active";
  if (userRolePin) {
    userRolePin.value = "";
    userRolePin.placeholder = "Leave blank to keep current PIN";
  }
}

function renderUserRoles() {
  if (!userRolesTableBody) {
    return;
  }

  userRolesTableBody.textContent = "";
  operators.forEach((user) => {
    const row = document.createElement("tr");
    const actionCell = document.createElement("td");
    const editButton = document.createElement("button");
    editButton.className = "link-button";
    editButton.type = "button";
    editButton.textContent = "Edit";
    editButton.addEventListener("click", () => loadUserRoleIntoForm(user));
    actionCell.append(editButton);
    row.append(
      createTableCell(user.name),
      createTableCell(user.role),
      createStatusCell(user.status || "Active"),
      createStatusCell("Protected"),
      actionCell
    );
    userRolesTableBody.append(row);
  });
}

async function initializeOperators() {
  if (!operatorSelect) {
    return;
  }

  try {
    if (electronApi?.getUsers) {
      const result = await electronApi.getUsers();
      operators = Array.isArray(result.users) ? result.users : operators;
    }
  } catch (error) {
    console.error(error);
  }

  const savedOperator = window.localStorage.getItem("tews.operator") || "Admin";
  fillOperatorSelects(operators.some((operator) => operator.name === savedOperator) ? savedOperator : "Admin");
  previousOperatorValue = operatorSelect.value;
  renderUserRoles();
  updateSessionUi();
}

async function saveUserRole(event) {
  event.preventDefault();
  if (!electronApi?.saveUser) {
    showToast("Open this app with Electron to save operator roles.");
    return;
  }

  const payload = {
    id: userRoleId?.value || "",
    name: userRoleName?.value.trim() || "",
    role: userRoleSelect?.value || "Viewer",
    status: userRoleStatus?.value || "Active",
    pinCode: userRolePin?.value.trim() || "",
    operator: currentOperator(),
  };
  if (!payload.name) {
    showToast("Operator name is required.");
    return;
  }

  try {
    const result = await electronApi.saveUser(payload);
    if (!result.ok) {
      showToast(result.detail || "Operator role was not saved.");
      return;
    }
    operators = Array.isArray(result.users) ? result.users : operators;
    renderUserRoles();
    await initializeOperators();
    clearUserRoleForm();
    showToast(result.detail || "Operator role saved.");
  } catch (error) {
    console.error(error);
    showToast("Operator role save failed.");
  }
}

async function deleteUserRole() {
  if (!electronApi?.deleteUser) {
    showToast("Open this app with Electron to delete operator roles.");
    return;
  }

  const id = userRoleId?.value || "";
  if (!id) {
    showToast("Select an operator role to delete.");
    return;
  }
  if (!window.confirm("Delete this operator role?")) {
    return;
  }

  try {
    const result = await electronApi.deleteUser({ id, operator: currentOperator() });
    if (!result.ok) {
      showToast(result.detail || "Operator role was not deleted.");
      return;
    }
    operators = Array.isArray(result.users) ? result.users : operators;
    renderUserRoles();
    await initializeOperators();
    clearUserRoleForm();
    showToast(result.detail || "Operator role deleted.");
  } catch (error) {
    console.error(error);
    showToast("Operator role delete failed.");
  }
}

function ensureLeafletLoaded() {
  if (window.L) {
    return Promise.resolve(window.L);
  }

  if (!leafletLoadPromise) {
    leafletLoadPromise = new Promise((resolve, reject) => {
      const existingScript = document.querySelector('script[data-dynamic-leaflet="true"]');
      if (existingScript) {
        existingScript.addEventListener("load", () => resolve(window.L));
        existingScript.addEventListener("error", reject);
        return;
      }

      const script = document.createElement("script");
      script.src = "vendor/leaflet/leaflet.js?v=1.9.4";
      script.dataset.dynamicLeaflet = "true";
      script.addEventListener("load", () => resolve(window.L));
      script.addEventListener("error", reject);
      document.head.append(script);
    });
  }

  return leafletLoadPromise;
}

function createProviderTileLayer(providerName = "CartoDB.Positron") {
  const providers = {
    "CartoDB.Positron": {
      url: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
      options: {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        maxZoom: 20,
        subdomains: "abcd",
      },
    },
    "CartoDB.DarkMatter": {
      url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
      options: {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        maxZoom: 20,
        subdomains: "abcd",
      },
    },
    "Esri.WorldGrayCanvas": {
      url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",
      options: {
        attribution: "Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ",
        maxZoom: 16,
      },
    },
    "OpenStreetMap.Mapnik": {
      url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      options: {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
      },
    },
    "Esri.WorldImagery": {
      url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      options: {
        attribution: "Tiles &copy; Esri",
        maxZoom: 18,
      },
    },
  };
  const provider = providers[providerName] || providers["CartoDB.Positron"];
  return L.tileLayer(provider.url, provider.options);
}

function addMapLayerControl(map, overlayLayers = {}) {
  const baseLayers = {
    Light: createProviderTileLayer("CartoDB.Positron"),
    "Dark Canvas": createProviderTileLayer("CartoDB.DarkMatter"),
    Streets: createProviderTileLayer("OpenStreetMap.Mapnik"),
    "Gray Canvas": createProviderTileLayer("Esri.WorldGrayCanvas"),
    Satellite: createProviderTileLayer("Esri.WorldImagery"),
  };
  baseLayers["Gray Canvas"].addTo(map);
  L.control.layers(baseLayers, overlayLayers, {
    collapsed: true,
    position: "topright",
  }).addTo(map);
}

function fitStationLeafletMap(bounds) {
  if (!stationLeafletMap) {
    return;
  }

  stationLeafletMap.invalidateSize({ animate: false });
  if (bounds.length > 0) {
    stationLeafletMap.fitBounds(bounds, {
      animate: false,
      padding: [36, 36],
      maxZoom: 8,
    });
    return;
  }

  stationLeafletMap.setView([12.8797, 122.5], 6, { animate: false });
}

function mapSearchLabel(contact) {
  return [contact.name, contact.station, contact.region, contact.municipality, contact.phone]
    .filter(Boolean)
    .join(" - ");
}

function plottedMapContacts() {
  return contacts.filter((contact) => stationCoordinates(contact));
}

function mapProvinceSuggestions(plottedContacts) {
  const provinceCounts = new Map();
  plottedContacts.forEach((contact) => {
    if (!contact.station) {
      return;
    }

    provinceCounts.set(contact.station, (provinceCounts.get(contact.station) || 0) + 1);
  });

  return Array.from(provinceCounts.entries())
    .sort(([first], [second]) => first.localeCompare(second))
    .map(([province, count]) => ({ count, province, type: "province" }));
}

function mapSearchSuggestions(query, limit = 8) {
  const text = query.trim().toLowerCase();
  const plottedContacts = plottedMapContacts();
  const stationSuggestions = plottedContacts
    .filter((contact) => {
      if (!text) {
        return true;
      }

      return [contact.name, contact.station, contact.region, contact.municipality, contact.phone].some((value) =>
        String(value || "").toLowerCase().includes(text)
      );
    })
    .sort((first, second) => first.name.localeCompare(second.name))
    .map((contact) => ({ contact, type: "station" }));

  const provinceSuggestions = mapProvinceSuggestions(plottedContacts).filter((item) => {
    if (!text) {
      return true;
    }

    return item.province.toLowerCase().includes(text);
  });

  return [...stationSuggestions, ...provinceSuggestions].slice(0, limit);
}

function hideStationMapSuggestions() {
  if (!stationMapStations) {
    return;
  }

  stationMapStations.hidden = true;
  stationMapStations.textContent = "";
}

function renderStationMapSuggestions() {
  if (!stationMapStations || !stationMapSearch) {
    return;
  }

  const query = stationMapSearch.value.trim();
  const suggestions = mapSearchSuggestions(query);
  stationMapStations.textContent = "";

  if (!query || suggestions.length === 0) {
    hideStationMapSuggestions();
    return;
  }

  suggestions.forEach((suggestion) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "map-search-option";

    if (suggestion.type === "station") {
      const { contact } = suggestion;
      button.dataset.value = contact.name;
      button.innerHTML = `<span>${escapeHtml(contact.name)}</span><small>${escapeHtml(mapSearchLabel(contact))}</small>`;
    } else {
      button.dataset.value = suggestion.province;
      button.innerHTML = `<span>${escapeHtml(suggestion.province)}</span><small>Province / HUC / ICC - ${suggestion.count} station${suggestion.count === 1 ? "" : "s"}</small>`;
    }

    button.addEventListener("click", () => {
      stationMapSearch.value = button.dataset.value;
      hideStationMapSuggestions();
      focusStationMapSearch(button.dataset.value);
    });
    stationMapStations.append(button);
  });

  stationMapStations.hidden = false;
}

function matchingMapStations(query) {
  const text = query.trim().toLowerCase();
  if (!text) {
    return [];
  }

  const plottedContacts = plottedMapContacts();
  const exactStationMatches = plottedContacts.filter(
    (contact) => String(contact.name || "").trim().toLowerCase() === text
  );
  if (exactStationMatches.length > 0) {
    return exactStationMatches;
  }

  const exactProvinceMatches = plottedContacts.filter(
    (contact) => String(contact.station || "").trim().toLowerCase() === text
  );
  if (exactProvinceMatches.length > 0) {
    return exactProvinceMatches;
  }

  return plottedContacts.filter((contact) =>
    [contact.name, contact.station, contact.region, contact.municipality, contact.phone].some((value) =>
      String(value || "").toLowerCase().includes(text)
    )
  );
}

async function focusStationMapSearch(query) {
  const matches = matchingMapStations(query);
  if (matches.length === 0) {
    showToast("No plotted station found for that search.");
    return;
  }

  await renderStationMap({ preserveSearch: true, skipFit: true });

  const bounds = matches
    .map((contact) => stationCoordinates(contact))
    .filter(Boolean)
    .map(({ lat, lng }) => [lat, lng]);

  if (bounds.length === 1) {
    const contact = matches[0];
    const marker = stationMapLayers.get(contact.id);
    stationLeafletMap.setView(bounds[0], 13, { animate: false });
    window.setTimeout(() => {
      stationLeafletMap.invalidateSize({ animate: false });
      marker?.openPopup();
    }, 80);
    setLastAction(`Map focused: ${contact.name}`);
    return;
  }

  stationLeafletMap.fitBounds(bounds, {
    animate: false,
    padding: [54, 54],
    maxZoom: 11,
  });
  setLastAction(`Map focused ${matches.length} stations`);
}

function normalizeBoundaryName(value) {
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

const independentCityParentAreas = new Map(
  [
    ["City of Caloocan", "Metro Manila"],
    ["City of Las Pinas", "Metro Manila"],
    ["City of Makati", "Metro Manila"],
    ["City of Malabon", "Metro Manila"],
    ["City of Mandaluyong", "Metro Manila"],
    ["City of Manila", "Metro Manila"],
    ["City of Marikina", "Metro Manila"],
    ["City of Muntinlupa", "Metro Manila"],
    ["City of Navotas", "Metro Manila"],
    ["City of Paranaque", "Metro Manila"],
    ["Pasay City", "Metro Manila"],
    ["City of Pasig", "Metro Manila"],
    ["Quezon City", "Metro Manila"],
    ["City of San Juan", "Metro Manila"],
    ["City of Taguig", "Metro Manila"],
    ["City of Valenzuela", "Metro Manila"],
    ["City of Baguio", "Benguet"],
    ["City of Angeles", "Pampanga"],
    ["City of Olongapo", "Zambales"],
    ["City of Lucena", "Quezon"],
    ["City of Puerto Princesa", "Palawan"],
    ["City of Iloilo", "Iloilo"],
    ["City of Bacolod", "Negros Occidental"],
    ["City of Cebu", "Cebu"],
    ["City of Lapu-Lapu", "Cebu"],
    ["City of Mandaue", "Cebu"],
    ["City of Tacloban", "Leyte"],
    ["City of Zamboanga", "Zamboanga del Sur"],
    ["City of Cagayan De Oro", "Misamis Oriental"],
    ["City of Iligan", "Lanao del Norte"],
    ["City of Davao", "Davao del Sur"],
    ["City of General Santos", "South Cotabato"],
    ["City of Butuan", "Agusan del Norte"],
    ["City of Dagupan", "Pangasinan"],
    ["City of Santiago", "Isabela"],
    ["City of Naga", "Camarines Sur"],
    ["Ormoc City", "Leyte"],
    ["City of Cotabato", "Maguindanao del Norte"],
  ].map(([city, parent]) => [normalizeBoundaryName(city), normalizeBoundaryName(parent)])
);

function independentCityParentArea(value) {
  return independentCityParentAreas.get(normalizeBoundaryName(value)) || "";
}

const independentCityProvinceBoundaryFallbacks = new Set([
  normalizeBoundaryName("City of Olongapo"),
  normalizeBoundaryName("Olongapo City"),
  normalizeBoundaryName("City of Zamboanga"),
  normalizeBoundaryName("Zamboanga City"),
]);

function provinceBoundaryNames(contact) {
  const names = new Set();
  const province = String(contact?.station || "").trim();
  const region = String(contact?.region || "").trim();
  if (province) {
    names.add(normalizeBoundaryName(province));
  }
  if (normalizeBoundaryName(province) === "metro manila" || normalizeBoundaryName(region).includes("national capital")) {
    names.add("ncr");
    names.add("national capital region");
  }
  return names;
}

function municipalityBoundaryNames(contact) {
  const names = new Set();
  const municipality = String(contact?.municipality || "").trim();
  if (municipality) {
    names.add(normalizeBoundaryName(municipality));
    names.add(normalizeBoundaryName(municipality.replace(/^City of\s+/i, "")));
    names.add(normalizeBoundaryName(`City of ${municipality}`));
  }
  return names;
}

async function loadBoundaryGeoJson(type) {
  const file =
    type === "municipality"
      ? "assets/maps/ph-municipalities-lowres.geojson"
      : "assets/maps/ph-provinces-lowres.geojson";
  const response = await fetch(file);
  if (!response.ok) {
    throw new Error(`${file} could not be loaded.`);
  }
  return response.json();
}

function provinceFeatureMatches(feature, wantedNames) {
  const props = feature?.properties || {};
  const candidates = [
    props.adm2_en,
    props.province,
    props.name,
    props.adm1_en,
  ].map(normalizeBoundaryName).filter(Boolean);
  return candidates.some((name) => wantedNames.has(name) || [...wantedNames].some((wanted) => name.includes(wanted)));
}

function provincePsgcLookupFromGeoJson(geoJson) {
  return (geoJson?.features || []).reduce((lookup, feature) => {
    const props = feature?.properties || {};
    if (props.adm2_psgc && props.adm2_en) {
      const name = String(props.adm2_en);
      lookup.set(String(props.adm2_psgc), name.toLowerCase().includes("not a province") ? "Metro Manila" : name);
    }
    return lookup;
  }, new Map());
}

function municipalityFeatureMatches(feature, wantedNames, wantedProvinceNames, provincePsgcLookup = new Map()) {
  const props = feature?.properties || {};
  const provinceFromPsgc = provincePsgcLookup.get(String(props.adm2_psgc || "")) || "";
  const municipalityCandidates = [props.adm3_en, props.municity, props.city, props.name]
    .map(normalizeBoundaryName)
    .filter(Boolean);
  const provinceCandidates = [props.adm2_en, props.province, provinceFromPsgc]
    .map(normalizeBoundaryName)
    .filter(Boolean);
  const wantedMunicipalities = [...wantedNames].filter(Boolean);
  const wantedProvinces = [...wantedProvinceNames].filter(Boolean);
  const municipalityMatch = municipalityCandidates.some((name) =>
    wantedNames.has(name) || wantedMunicipalities.includes(name)
  );
  const areaMatchesMunicipality = municipalityCandidates.some((name) =>
    wantedProvinceNames.has(name) || wantedProvinces.includes(name)
  );
  const provinceMatch =
    wantedProvinceNames.size === 0 ||
    provinceCandidates.some((name) => wantedProvinceNames.has(name) || wantedProvinces.includes(name));
  return municipalityMatch && (provinceMatch || areaMatchesMunicipality);
}

function selectedRecipientContactsForMap() {
  const selectedNumbers = new Set(recipientNumbers());
  return contacts.filter((contact) => selectedNumbers.has(contact.phone));
}

function resetActivateMiniMap() {
  recipientBoundarySelections = [];
  activateBoundaryLayer?.clearLayers();
  activateMunicipalityLayer?.clearLayers();
  activateMarkerLayer?.clearLayers();
  activateLeafletMap?.setView([12.8797, 122.5], 5, { animate: false });
  if (activateMapSummary) {
    activateMapSummary.textContent = "Select CTAS stations to plot them on the map.";
  }
}

async function renderActivateMiniMap(options = {}) {
  if (!activateMiniMap) {
    return;
  }

  const selectedContacts = selectedRecipientContactsForMap();
  const boundarySelections = activeRecipientBoundarySelections(selectedContacts);
  recipientBoundarySelections = boundarySelections;
  if (activateMapSummary) {
    const boundaryLabels = new Set(
      boundarySelections.map((selection) => [selection.value, selection.province].filter(Boolean).join(", "))
    );
    activateMapSummary.textContent =
      selectedContacts.length === 0
        ? "Select CTAS stations to plot them on the map."
        : boundaryLabels.size === 0
          ? `${selectedContacts.length} station${selectedContacts.length === 1 ? "" : "s"} selected. Boundary highlights appear when selecting a province, municipality/city, or region group.`
          : `${selectedContacts.length} station${selectedContacts.length === 1 ? "" : "s"} selected. Highlighting ${boundaryLabels.size} selected boundary area${boundaryLabels.size === 1 ? "" : "s"}.`;
  }

  try {
    await ensureLeafletLoaded();
  } catch (error) {
    console.error(error);
  }

  if (!window.L) {
    activateMiniMap.textContent = "Leaflet map library is unavailable.";
    return;
  }

  if (!activateLeafletMap) {
    activateLeafletMap = L.map(activateMiniMap, {
      fadeAnimation: false,
      markerZoomAnimation: false,
      zoomAnimation: false,
      scrollWheelZoom: true,
      worldCopyJump: false,
      maxBoundsViscosity: 1,
    }).setView([12.8797, 122.5], 5);

    activateLeafletMap.setMaxBounds([
      [3.5, 115],
      [22.5, 128],
    ]);
    activateBoundaryLayer = L.layerGroup().addTo(activateLeafletMap);
    activateMunicipalityLayer = L.layerGroup().addTo(activateLeafletMap);
    activateMarkerLayer = L.layerGroup().addTo(activateLeafletMap);
    addMapLayerControl(activateLeafletMap, {
      "Province / HUC / ICC": activateBoundaryLayer,
      "Municipality / City": activateMunicipalityLayer,
      Stations: activateMarkerLayer,
    });
  }

  activateLeafletMap.invalidateSize({ animate: false });
  activateBoundaryLayer.clearLayers();
  activateMunicipalityLayer.clearLayers();
  activateMarkerLayer.clearLayers();

  if (selectedContacts.length === 0) {
    resetActivateMiniMap();
    return;
  }

  const regionBoundaryContacts = boundarySelections
    .filter((selection) => selection.type === "region")
    .flatMap((selection) =>
      selectedContacts.filter((contact) => normalizeBoundaryName(contact.region) === normalizeBoundaryName(selection.value))
    );

  const wantedProvinceNames = boundarySelections.reduce((set, selection) => {
    if (selection.type === "province") {
      const normalizedValue = normalizeBoundaryName(selection.value);
      const parentArea = independentCityParentArea(selection.value);
      if (
        normalizedValue &&
        (!philippineIndependentCities.some((city) => normalizeBoundaryName(city) === normalizedValue) ||
          independentCityProvinceBoundaryFallbacks.has(normalizedValue))
      ) {
        set.add(independentCityProvinceBoundaryFallbacks.has(normalizedValue) && parentArea ? parentArea : normalizedValue);
      }
      if (normalizedValue === "metro manila") {
        set.add("ncr");
        set.add("national capital region");
      }
    }
    return set;
  }, new Set());
  const wantedMunicipalityProvinceNames = new Set();
  regionBoundaryContacts.forEach((contact) => {
    const normalizedProvince = normalizeBoundaryName(contact.station);
    if (!normalizedProvince) {
      return;
    }
    if (philippineIndependentCities.some((city) => normalizeBoundaryName(city) === normalizedProvince)) {
      const parentArea = independentCityParentArea(contact.station);
      if (parentArea) wantedMunicipalityProvinceNames.add(parentArea);
      if (independentCityProvinceBoundaryFallbacks.has(normalizedProvince) && parentArea) {
        wantedProvinceNames.add(parentArea);
      }
      return;
    }
    wantedProvinceNames.add(normalizedProvince);
  });
  boundarySelections.forEach((selection) => {
    if (selection.type === "municipality" && selection.province) {
      const normalizedProvince = normalizeBoundaryName(selection.province);
      if (normalizedProvince) wantedMunicipalityProvinceNames.add(normalizedProvince);
      const normalizedMunicipality = normalizeBoundaryName(selection.value);
      if (independentCityProvinceBoundaryFallbacks.has(normalizedMunicipality)) {
        const parentArea = independentCityParentArea(selection.value) || normalizedProvince;
        if (parentArea) wantedProvinceNames.add(parentArea);
      }
    }
    if (selection.type === "province") {
      const parentArea = independentCityParentArea(selection.value);
      if (parentArea) wantedMunicipalityProvinceNames.add(parentArea);
    }
  });
  const wantedMunicipalityNames = boundarySelections.reduce((set, selection) => {
    if (selection.type === "municipality") {
      const normalizedValue = normalizeBoundaryName(selection.value);
      if (normalizedValue) set.add(normalizedValue);
    }
    if (
      selection.type === "province" &&
      philippineIndependentCities.some((city) => normalizeBoundaryName(city) === normalizeBoundaryName(selection.value))
    ) {
      const normalizedValue = normalizeBoundaryName(selection.value);
      if (normalizedValue) set.add(normalizedValue);
    }
    return set;
  }, new Set());
  regionBoundaryContacts.forEach((contact) => {
    const normalizedProvince = normalizeBoundaryName(contact.station);
    if (!philippineIndependentCities.some((city) => normalizeBoundaryName(city) === normalizedProvince)) {
      return;
    }
    const normalizedMunicipality = normalizeBoundaryName(contact.municipality || contact.station);
    if (normalizedMunicipality) wantedMunicipalityNames.add(normalizedMunicipality);
  });

  const mapBounds = [];
  let provincePsgcLookup = new Map();

  if (wantedProvinceNames.size > 0) {
    try {
      provinceBoundaryPromise ||= loadBoundaryGeoJson("province");
      const provinceGeoJson = await provinceBoundaryPromise;
      provincePsgcLookup = provincePsgcLookupFromGeoJson(provinceGeoJson);
      L.geoJSON(provinceGeoJson, {
        filter: (feature) => provinceFeatureMatches(feature, wantedProvinceNames),
        style: {
          color: "#2563eb",
          fillColor: "#2563eb",
          fillOpacity: 0.12,
          opacity: 0.95,
          weight: 2,
        },
        interactive: false,
        onEachFeature: (_feature, layer) => {
          mapBounds.push(layer.getBounds());
        },
      }).addTo(activateBoundaryLayer);
    } catch (error) {
      console.warn("Province boundary layer unavailable:", error.message);
    }
  }

  if (wantedMunicipalityNames.size > 0) {
    try {
      if (provincePsgcLookup.size === 0) {
        provinceBoundaryPromise ||= loadBoundaryGeoJson("province");
        provincePsgcLookup = provincePsgcLookupFromGeoJson(await provinceBoundaryPromise);
      }
      municipalityBoundaryPromise ||= loadBoundaryGeoJson("municipality");
      const municipalityGeoJson = await municipalityBoundaryPromise;
      L.geoJSON(municipalityGeoJson, {
        filter: (feature) =>
          municipalityFeatureMatches(feature, wantedMunicipalityNames, wantedMunicipalityProvinceNames, provincePsgcLookup),
        style: {
          color: "#168a4a",
          fillColor: "#168a4a",
          fillOpacity: 0.2,
          opacity: 0.95,
          weight: 2,
        },
        interactive: false,
        onEachFeature: (_feature, layer) => {
          mapBounds.push(layer.getBounds());
        },
      }).addTo(activateMunicipalityLayer);
    } catch (error) {
      console.warn("Municipality boundary layer unavailable:", error.message);
    }
  }

  selectedContacts.forEach((contact) => {
    const coordinates = stationCoordinates(contact);
    if (!coordinates) {
      return;
    }
    const latLng = [coordinates.lat, coordinates.lng];
    mapBounds.push(L.latLngBounds([latLng]));
    L.marker(latLng, {
      bubblingMouseEvents: false,
      icon: getTewsMapMarkerIcon(),
      title: contact.name,
    })
      .bindPopup(`<strong>${escapeHtml(contact.name)}</strong><br>${escapeHtml(contact.municipality || "")}${contact.station ? `, ${escapeHtml(contact.station)}` : ""}<br>${escapeHtml(contact.phone)}`)
      .addTo(activateMarkerLayer);
  });

  const combinedBounds = mapBounds.reduce((bounds, item) => {
    if (!item) {
      return bounds;
    }
    return bounds ? bounds.extend(item) : L.latLngBounds(item);
  }, null);

  if (combinedBounds?.isValid()) {
    activateLeafletMap.fitBounds(combinedBounds, {
      animate: false,
      padding: [24, 24],
      maxZoom: selectedContacts.length === 1 ? 12 : 9,
    });
  }

  if (!options.skipResize) {
    window.setTimeout(() => {
      activateLeafletMap?.invalidateSize({ animate: false });
    }, 120);
  }
}

async function renderStationMap(options = {}) {
  if (!stationMap || !stationMapTableBody) {
    return;
  }

  stationMapTableBody.textContent = "";

  const plottedContacts = contacts.filter((contact) => {
    const coordinates = stationCoordinates(contact);
    return Boolean(coordinates);
  });
  const invalidCoordinateCount = contacts.length - plottedContacts.length;

  if (stationMapSummary) {
    stationMapSummary.textContent = `Plotted ${plottedContacts.length} of ${contacts.length} stations. ${invalidCoordinateCount} station${invalidCoordinateCount === 1 ? "" : "s"} need valid coordinates.`;
  }

  try {
    await ensureLeafletLoaded();
  } catch (error) {
    console.error(error);
  }

  if (!window.L) {
    stationMap.textContent = "Leaflet map library is unavailable.";
    return;
  }

  if (!stationLeafletMap) {
    stationLeafletMap = L.map(stationMap, {
      fadeAnimation: false,
      markerZoomAnimation: false,
      zoomControl: true,
      zoomAnimation: false,
      scrollWheelZoom: true,
      worldCopyJump: false,
      maxBoundsViscosity: 1,
    }).setView([12.8797, 122.5], 6);

    stationLeafletMap.setMaxBounds([
      [3.5, 115],
      [22.5, 128],
    ]);
    stationLeafletLayer = L.layerGroup().addTo(stationLeafletMap);
    addMapLayerControl(stationLeafletMap, {
      Stations: stationLeafletLayer,
    });
  }

  stationLeafletMap.invalidateSize();
  stationLeafletLayer.clearLayers();
  stationMapLayers.clear();

  const bounds = [];
  plottedContacts.forEach((contact) => {
    const { lat, lng } = stationCoordinates(contact);
    bounds.push([lat, lng]);

    const popupContent = `<strong>${escapeHtml(contact.name)}</strong><br>${escapeHtml(contact.station)}${contact.region ? `, ${escapeHtml(contact.region)}` : ""}${contact.municipality ? `, ${escapeHtml(contact.municipality)}` : ""}<br>${escapeHtml(contact.phone)}<br>Status: ${escapeHtml(contact.status)}`;
    const stationMarker = L.marker([lat, lng], {
      bubblingMouseEvents: false,
      icon: getTewsMapMarkerIcon(),
      title: contact.name,
    }).bindPopup(popupContent);

    stationMarker.addTo(stationLeafletLayer);
    stationMapLayers.set(contact.id, stationMarker);

    const row = document.createElement("tr");
    row.append(
      createTableCell(contact.name),
      createTableCell(contact.station),
      createTableCell(contact.region || ""),
      createTableCell(contact.group || ""),
      createTableCell(contact.longitude || ""),
      createStatusCell(contact.status)
    );
    stationMapTableBody.append(row);
  });

  if (!options.skipFit) {
    fitStationLeafletMap(bounds);
    [120, 360].forEach((delay) => {
      window.setTimeout(() => fitStationLeafletMap(bounds), delay);
    });
  }
}

function stationCoordinates(contact) {
  const latText = String(contact?.group ?? "").trim();
  const lngText = String(contact?.longitude ?? "").trim();
  if (!latText || !lngText) {
    return null;
  }

  const lat = Number(latText);
  const lng = Number(lngText);
  const insidePhilippines = lat >= 4 && lat <= 22 && lng >= 116 && lng <= 127;
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || !insidePhilippines) {
    return null;
  }

  return { lat, lng };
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

function normalizeImportedCoordinate(value) {
  const text = String(value || "").trim();
  if (!text) {
    return "";
  }

  const number = Number(text);
  return Number.isFinite(number) ? number.toFixed(5) : text;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function csvEscape(value) {
  return `"${String(value ?? "").replace(/"/g, '""')}"`;
}

function downloadCsv(filename, headers, rows) {
  const csvRows = [
    headers.map(csvEscape).join(","),
    ...rows.map((row) => headers.map((header) => csvEscape(row[header])).join(",")),
  ];
  const blob = new Blob([`${csvRows.join("\r\n")}\r\n`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function resultStatusForRecipient(result, number) {
  const results = Array.isArray(result?.results)
    ? result.results
    : Array.isArray(result?.recipient_results)
      ? result.recipient_results
      : [];
  const matched = results.find((entry) => normalizePhoneNumber(entry.recipient || entry.phone || entry.number) === number);

  if (matched) {
    return {
      result: matched.pending ? "Awaiting confirmation" : matched.ok === false || matched.status === "failed" ? "Outbox" : matched.status || "Sent",
      detail: matched.detail || matched.error || matched.message || "",
    };
  }

  if (result?.ok && ["QUEUED", "BATCH_QUEUED"].includes(result.status)) {
    return { result: "Sent", detail: "Accepted by gateway and moved to logs." };
  }

  return {
    result: "Outbox",
    detail: result?.detail || result?.status || "Needs outbox review.",
  };
}

function createActivationReport(result, recipientValues, messagesByRecipient, clientRequestId, reportOperator = currentOperator()) {
  const exportedAt = new Date();
  const headers = [
    "Date/Time",
    "Operator",
    "Mode",
    "Station",
    "Province / HUC / ICC",
    "Region",
    "Municipality / City",
    "Phone",
    "Command",
    "Result",
    "Detail",
    "Request ID",
  ];
  const rows = recipientValues.map((number) => {
    const contact = contactByPhone(number);
    const status = resultStatusForRecipient(result, number);
    return {
      "Date/Time": formatLogDate(exportedAt),
      Operator: reportOperator,
      Mode: recipientModeLabel(),
      Station: contact?.name || "Manual recipient",
      "Province / HUC / ICC": contact?.station || "",
      Region: contact?.region || "",
      "Municipality / City": contact?.municipality || "",
      Phone: number,
      Command: messagesByRecipient[number] || message.value.trim(),
      Result: status.result,
      Detail: status.detail,
      "Request ID": result?.request_id || clientRequestId,
    };
  });

  return {
    headers,
    rows,
    filename: `activation-report-${formatLocalDate(exportedAt)}.csv`,
  };
}

function exportActivationReport() {
  if (!lastActivationReport) {
    showToast("No activation report is ready yet.");
    return;
  }

  const reportWindow = window.open("", "_blank", "width=1100,height=760");
  if (!reportWindow) {
    downloadCsv(lastActivationReport.filename, lastActivationReport.headers, lastActivationReport.rows);
    showToast("Activation report exported as CSV.");
    setLastAction("Activation report exported as CSV");
    return;
  }

  const printedAt = formatLogDate(new Date());
  const rowsHtml = lastActivationReport.rows
    .map(
      (row) => `<tr>${lastActivationReport.headers
        .map((header) => `<td>${escapeHtml(row[header])}</td>`)
        .join("")}</tr>`
    )
    .join("");
  const headersHtml = lastActivationReport.headers.map((header) => `<th>${escapeHtml(header)}</th>`).join("");
  reportWindow.document.write(`<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>Activation Report</title>
  <style>
    body { margin: 32px; color: #172033; font-family: Arial, sans-serif; }
    h1 { margin: 0; font-size: 24px; }
    .meta { margin: 8px 0 22px; color: #5f6f85; font-size: 12px; }
    table { width: 100%; border-collapse: collapse; font-size: 11px; }
    th { background: #edf3fb; color: #35445a; text-align: left; text-transform: uppercase; }
    th, td { padding: 8px; border: 1px solid #cfd9e8; vertical-align: top; }
    td:nth-child(10) { font-weight: 700; }
    .toolbar { margin-bottom: 18px; }
    button { padding: 10px 14px; border: 1px solid #b9c7da; border-radius: 6px; background: #315f9f; color: white; font-weight: 700; cursor: pointer; }
    @media print {
      body { margin: 14mm; }
      .toolbar { display: none; }
      table { font-size: 9px; }
      th, td { padding: 5px; }
    }
  </style>
</head>
<body>
  <div class="toolbar"><button onclick="window.print()">Print Report</button></div>
  <h1>CTAS SMS Activation Report</h1>
  <div class="meta">Generated ${escapeHtml(printedAt)} | ${escapeHtml(lastActivationReport.rows.length)} recipient${lastActivationReport.rows.length === 1 ? "" : "s"}</div>
  <table>
    <thead><tr>${headersHtml}</tr></thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <script>setTimeout(() => window.print(), 350);</script>
</body>
</html>`);
  reportWindow.document.close();
  showToast("Activation report opened for printing.");
  setLastAction("Activation report opened for printing");
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let value = "";
  let inQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];

    if (char === '"' && inQuotes && next === '"') {
      value += '"';
      index += 1;
    } else if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      row.push(value);
      value = "";
    } else if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && next === "\n") {
        index += 1;
      }
      row.push(value);
      if (row.some((cell) => cell.trim())) {
        rows.push(row);
      }
      row = [];
      value = "";
    } else {
      value += char;
    }
  }

  row.push(value);
  if (row.some((cell) => cell.trim())) {
    rows.push(row);
  }

  if (rows.length < 2) {
    return [];
  }

  const headers = rows[0].map((header) => header.trim().toLowerCase());
  return rows.slice(1).map((cells) => {
    const entry = {};
    headers.forEach((header, index) => {
      entry[header] = cells[index]?.trim() || "";
    });
    return entry;
  });
}

function chooseCsvFile(onText) {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".csv,text/csv";
  input.addEventListener("change", async () => {
    const file = input.files?.[0];
    if (!file) {
      return;
    }

    onText(await file.text());
  });
  input.click();
}

function exportStationsCsv() {
  const headers = [
    "Station Name",
    "Phone Number",
    "Province / HUC / ICC",
    "Region",
    "Municipality",
    "Activate Command",
    "Deactivate Command",
    "Latitude",
    "Longitude",
    "Status",
  ];
  const rows = contacts.map((contact) => ({
    "Station Name": contact.name,
    "Phone Number": contact.phone,
    "Province / HUC / ICC": contact.station,
    Region: contact.region || "",
    Municipality: contact.municipality,
    "Activate Command": contact.role,
    "Deactivate Command": contact.deactivateCommand || "",
    Latitude: contact.group,
    Longitude: contact.longitude,
    Status: contact.status,
  }));
  downloadCsv(`stations-${formatLocalDate(new Date())}.csv`, headers, rows);
  showToast("Stations exported.");
}

async function importStationsCsvText(text) {
  const rows = parseCsv(text);
  let imported = 0;
  const skipped = [];

  for (const [index, row] of rows.entries()) {
    const station = {
      id: `contact-${Date.now()}-${imported}`,
      name: row["station name"] || row.name,
      phone: row["phone number"] || row.phone,
      station: row["province / huc / icc"] || row.province || row["station code"] || row.station,
      region: row.region,
      municipality: row.municipality,
      role: row["activate command"] || row.command || row.role,
      deactivateCommand: row["deactivate command"] || row.deactivate_command || row.deactivateCommand,
      group: normalizeImportedCoordinate(row.latitude || row.group),
      longitude: normalizeImportedCoordinate(row.longitude),
      status: row.status || "Active",
    };

    const validation = validateContact(station);
    if (validation) {
      skipped.push({ row: index + 2, reason: validation, name: station.name || "(blank)" });
      continue;
    }

    await saveContact(station);
    imported += 1;
  }

  renderContacts();
  renderStationMap();
  renderStationImportReport(imported, skipped);
  showToast(imported > 0 ? `Imported ${imported} stations.` : "No valid stations found in CSV.");
}

function renderStationImportReport(imported, skipped) {
  if (!stationImportReport || !stationImportReportBody) {
    return;
  }

  stationImportReport.hidden = false;
  stationImportReportBody.textContent = "";
  const summary = document.createElement("p");
  summary.textContent = `Imported ${imported} row(s). Skipped ${skipped.length} row(s).`;
  stationImportReportBody.append(summary);

  if (skipped.length > 0) {
    const list = document.createElement("ul");
    skipped.slice(0, 20).forEach((item) => {
      const entry = document.createElement("li");
      entry.textContent = `Row ${item.row}: ${item.name} - ${item.reason}`;
      list.append(entry);
    });
    stationImportReportBody.append(list);
  }
}

function importStationsCsv() {
  chooseCsvFile((text) => {
    importStationsCsvText(text).catch((error) => {
      console.error(error);
      showToast("Station import failed.");
    });
  });
}

function exportTemplatesCsv() {
  const headers = ["Name", "Message"];
  const rows = messageTemplates.map((template) => ({
    Name: template.name,
    Message: template.message,
  }));
  downloadCsv(`message-templates-${formatLocalDate(new Date())}.csv`, headers, rows);
  showToast("Templates exported.");
}

async function importTemplatesCsvText(text) {
  const rows = parseCsv(text);
  let imported = 0;

  for (const row of rows) {
    const template = {
      id: `template-${Date.now()}-${imported}`,
      name: row.name,
      message: row.message,
    };

    if (!template.name || !template.message) {
      continue;
    }

    await saveMessageTemplate(template);
    imported += 1;
  }

  renderMessageTemplates();
  showToast(imported > 0 ? `Imported ${imported} templates.` : "No valid templates found in CSV.");
}

function importTemplatesCsv() {
  chooseCsvFile((text) => {
    importTemplatesCsvText(text).catch((error) => {
      console.error(error);
      showToast("Template import failed.");
    });
  });
}

function exportVisibleLogsCsv() {
  const rows = filteredSmsLogs();
  if (rows.length === 0) {
    showToast("No SMS logs to export.");
    return;
  }

  const headers = ["Request ID", "Date/Time", "Recipient", "Message", "Status", "Detail", "HTTP Status"];
  downloadCsv(
    `sms-logs-${formatLocalDate(new Date())}.csv`,
    headers,
    rows.map((log) => ({
      "Request ID": log.request_id,
      "Date/Time": formatLogDate(log.createdAt),
      Recipient: log.recipient,
      Message: log.message,
      Status: log.status,
      Detail: log.detail,
      "HTTP Status": log.httpStatus,
    }))
  );
  showToast("SMS logs exported.");
}

async function refreshDeliveryStatuses(options = {}) {
  if (!electronApi?.refreshDeliveryStatuses) {
    if (!options.silent) showToast("Open this app with Electron to refresh delivery status.");
    return;
  }

  if (!options.silent) setBusy(refreshDeliveryStatusesButton, true, "Refreshing...");
  try {
    const result = await electronApi.refreshDeliveryStatuses({ operator: currentOperator() });
    if (Array.isArray(result.logs)) {
      smsLogs = result.logs;
    }
    if (Array.isArray(result.outbox)) {
      smsOutbox = result.outbox;
    }
    renderAllLogs();
    renderOutbox();
    updateDashboardMetrics();
    if (!options.silent) showToast(result.detail || "Delivery status refreshed.");
  } catch (error) {
    console.error(error);
    if (!options.silent) showToast("Delivery refresh failed.");
  } finally {
    if (!options.silent) setBusy(refreshDeliveryStatusesButton, false);
  }
}

async function exportIncidentReport() {
  if (!electronApi?.exportIncidentReport) {
    showToast("Open this app with Electron to export incident reports.");
    return;
  }

  setBusy(exportIncidentReportButton, true, "Exporting...");
  try {
    const result = await electronApi.exportIncidentReport({
      dateFrom: logDateFrom?.value || "",
      dateTo: logDateTo?.value || "",
      operator: currentOperator(),
    });
    if (!result.ok) {
      showToast(result.detail || "Incident report was not exported.");
      return;
    }

    const blob = new Blob([result.csv || ""], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = result.fileName || `incident-report-${formatLocalDate(new Date())}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
    showToast(result.detail || "Incident report exported.");
  } catch (error) {
    console.error(error);
    showToast("Incident report export failed.");
  } finally {
    setBusy(exportIncidentReportButton, false);
  }
}

function updateFilterOptions() {
  if (!contactGroupFilter || !contactStationFilter || !contactRegionFilter) {
    return;
  }

  const currentCommand = contactGroupFilter.value;
  const currentStation = contactStationFilter.value;
  const currentRegion = contactRegionFilter.value;
  const commands = [...new Set(contacts.map((contact) => contact.role).filter(Boolean))].sort();
  const regions = [...new Set(contacts.map((contact) => contact.region).filter(Boolean))].sort();

  contactGroupFilter.replaceChildren(
    new Option("All"),
    ...commands.map((command) => new Option(command))
  );
  contactStationFilter.replaceChildren(
    new Option("All"),
    ...philippineProvinceAreas.map((province) => new Option(province))
  );
  contactRegionFilter.replaceChildren(
    new Option("All"),
    ...regions.map((region) => new Option(region))
  );

  contactGroupFilter.value = commands.includes(currentCommand) ? currentCommand : "All";
  contactStationFilter.value = philippineProvinceAreas.includes(currentStation) ? currentStation : "All";
  contactRegionFilter.value = regions.includes(currentRegion) ? currentRegion : "All";
}

function filteredContacts() {
  const query = contactSearch?.value.trim().toLowerCase() || "";
  const command = contactGroupFilter?.value || "All";
  const station = contactStationFilter?.value || "All";
  const region = contactRegionFilter?.value || "All";

  return contacts.filter((contact) => {
    const matchesQuery = [
      contact.name,
      contact.phone,
      contact.station,
      contact.region,
      contact.municipality,
      contact.role,
      contact.deactivateCommand,
      contact.group,
      contact.longitude,
    ]
      .join(" ")
      .toLowerCase()
      .includes(query);
    const matchesCommand = command === "All" || contact.role === command;
    const matchesStation = station === "All" || contact.station === station;
    const matchesRegion = region === "All" || contact.region === region;
    return matchesQuery && matchesCommand && matchesStation && matchesRegion;
  });
}

function renderContacts() {
  renderStationDataQuality();

  if (!contactsTableBody) {
    return;
  }

  updateFilterOptions();
  contactsTableBody.textContent = "";

  const visibleContacts = filteredContacts();
  if (visibleContacts.length === 0) {
    const row = document.createElement("tr");
    const cell = createTableCell("No stations match the current filters.");
    cell.colSpan = 11;
    cell.className = "empty-cell";
    row.append(cell);
    contactsTableBody.append(row);
    return;
  }

  visibleContacts.forEach((contact) => {
    const row = document.createElement("tr");
    const statusCell = document.createElement("td");
    const statusBadge = document.createElement("span");
    const actionCell = document.createElement("td");
    const actionGroup = document.createElement("div");
    const editButton = document.createElement("button");
    const deleteButton = document.createElement("button");

    statusBadge.className = contact.status === "Active" ? "badge sent" : "badge queued";
    statusBadge.textContent = contact.status;
    statusCell.append(statusBadge);

    editButton.className = "link-button";
    editButton.type = "button";
    editButton.textContent = "Edit";
    editButton.disabled = !["Admin", "Operator"].includes(currentOperatorRole());
    editButton.addEventListener("click", () => openContactDialog(contact.id));

    deleteButton.className = "link-button danger";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.disabled = !["Admin", "Operator"].includes(currentOperatorRole());
    deleteButton.addEventListener("click", () => confirmDeleteContact(contact));

    actionGroup.className = "action-group";
    actionGroup.append(editButton, deleteButton);
    actionCell.append(actionGroup);

    row.append(
      createTableCell(contact.name),
      createTableCell(contact.phone),
      createTableCell(contact.station),
      createTableCell(contact.region || ""),
      createTableCell(contact.municipality || ""),
      createTableCell(contact.role),
      createTableCell(contact.deactivateCommand || ""),
      createTableCell(contact.group),
      createTableCell(contact.longitude || ""),
      statusCell,
      actionCell
    );
    contactsTableBody.append(row);
  });
}

function resetContactForm() {
  contactForm?.reset();
  if (contactId) {
    contactId.value = "";
  }
  if (contactStatus) {
    contactStatus.value = "Active";
  }
}

function openContactDialog(id = "") {
  if (!contactDialog || !contactForm) {
    showToast("Station form is unavailable.");
    return;
  }

  resetContactForm();

  if (id) {
    const contact = contacts.find((item) => item.id === id);
    if (!contact) {
      showToast("Station not found.");
      return;
    }

    contactDialogTitle.textContent = "Edit Station";
    contactId.value = contact.id;
    contactName.value = contact.name;
    contactPhone.value = contact.phone;
    contactStation.value = canonicalAdministrativeArea(contact.station) || contact.station;
    if (contactRegion) {
      contactRegion.value = contact.region || "";
    }
    contactMunicipality.value = contact.municipality || "";
    contactRole.value = contact.role;
    if (contactDeactivateCommand) {
      contactDeactivateCommand.value = contact.deactivateCommand || "";
    }
    contactGroup.value = contact.group;
    contactLongitude.value = contact.longitude || "";
    contactStatus.value = contact.status;
  } else {
    contactDialogTitle.textContent = "Add Station";
  }

  if (typeof contactDialog.showModal === "function") {
    contactDialog.showModal();
  } else {
    showToast("Station form is not supported in this browser.");
  }
}

function contactFromForm() {
  const stationArea = contactStation?.value.trim() || "";
  return {
    id: contactId?.value || `contact-${Date.now()}`,
    name: contactName?.value.trim() || "",
    phone: contactPhone?.value.trim() || "",
    station: canonicalAdministrativeArea(stationArea) || stationArea,
    region: contactRegion?.value.trim() || "",
    municipality: contactMunicipality?.value.trim() || "",
    role: contactRole?.value.trim() || "",
    deactivateCommand: contactDeactivateCommand?.value.trim() || "",
    group: contactGroup?.value.trim() || "",
    longitude: contactLongitude?.value.trim() || "",
    status: contactStatus?.value || "Active",
  };
}

function validateContact(contact) {
  if (!contact.name) {
    return "Station name is required.";
  }

  if (!/^(09\d{9}|\+639\d{9})$/.test(contact.phone)) {
    return "Enter a valid phone number such as 09171234567 or +639171234567.";
  }

  if (!canonicalAdministrativeArea(contact.station)) {
    return "Select a valid Philippine Province / HUC / ICC.";
  }

  if (!validCoordinateDecimal(contact.group, -90, 90)) {
    return "Latitude must be -90 to 90 with up to 5 decimal places.";
  }

  if (!validCoordinateDecimal(contact.longitude, -180, 180)) {
    return "Longitude must be -180 to 180 with up to 5 decimal places.";
  }

  return "";
}

function duplicateStationWarning(contact) {
  const normalizedName = contact.name.trim().toLowerCase();
  const duplicatePhone = contacts.find(
    (item) => item.id !== contact.id && item.phone === contact.phone
  );
  if (duplicatePhone) {
    return {
      blocking: true,
      message: `Phone number already belongs to ${duplicatePhone.name}.`,
    };
  }

  const duplicateName = contacts.find(
    (item) => item.id !== contact.id && item.name.trim().toLowerCase() === normalizedName
  );
  if (duplicateName) {
    return {
      blocking: false,
      message: `Station name already exists in ${duplicateName.station}. Continue saving anyway?`,
    };
  }

  return null;
}

function setPill(element, text, state) {
  if (!element) {
    return;
  }

  element.textContent = "";
  const dot = document.createElement("span");
  element.append(dot, document.createTextNode(text));
  element.classList.remove("good", "warn", "neutral");
  element.classList.add(state);
}

function setTextState(element, text, isGood) {
  if (!element) {
    return;
  }
  element.textContent = text;
  element.classList.toggle("text-good", isGood);
}

function setBusy(button, busy, text) {
  if (!button) {
    return;
  }

  if (busy) {
    if (button.dataset.busy !== "true") {
      button.dataset.originalText = button.textContent;
      button.dataset.wasDisabled = button.disabled ? "true" : "false";
    }
    button.dataset.busy = "true";
    button.textContent = text || "Working...";
    button.disabled = true;
  } else {
    button.textContent = button.dataset.originalText || button.textContent;
    button.disabled = button.dataset.wasDisabled === "true";
    delete button.dataset.busy;
    delete button.dataset.originalText;
    delete button.dataset.wasDisabled;
  }
}

function setSendProgress(text, state = "neutral") {
  if (!sendProgress) {
    return;
  }

  sendProgress.hidden = !text;
  sendProgress.textContent = text || "";
  sendProgress.classList.remove("good", "warn", "neutral");
  sendProgress.classList.add(state);
}

function setPreviewSendProgress(options = {}) {
  if (!previewSendProgress) {
    return;
  }

  const {
    hidden = false,
    title = "Sending SMS...",
    detail = "Preparing gateway request.",
    current = 0,
    total = 0,
    state = "neutral",
  } = options;
  const safeTotal = Math.max(0, Number(total || 0));
  const safeCurrent = Math.min(Math.max(0, Number(current || 0)), safeTotal || Number(current || 0));
  const percent = safeTotal > 0 ? Math.round((safeCurrent / safeTotal) * 100) : 0;

  previewSendProgress.hidden = hidden;
  previewSendProgress.classList.remove("good", "warn", "neutral");
  previewSendProgress.classList.add(state);
  if (previewSendProgressTitle) {
    previewSendProgressTitle.textContent = title;
  }
  if (previewSendProgressCount) {
    previewSendProgressCount.textContent = safeTotal > 0 ? `${safeCurrent} of ${safeTotal}` : "";
  }
  if (previewSendProgressFill) {
    previewSendProgressFill.style.width = `${Math.max(0, Math.min(100, percent))}%`;
  }
  if (previewSendProgressBar) {
    previewSendProgressBar.setAttribute("aria-valuenow", String(percent));
  }
  if (previewSendProgressDetail) {
    previewSendProgressDetail.textContent = detail;
  }
}

function resetPreviewSendProgress() {
  setPreviewSendProgress({ hidden: true, current: 0, total: 0, detail: "" });
}

function setActivationSafetyDelay(hidden = true, count = 5, detail = "") {
  if (!activationSafetyDelay) {
    return;
  }

  activationSafetyDelay.hidden = hidden;
  if (activationSafetyCount) {
    activationSafetyCount.textContent = String(Math.max(0, Number(count || 0)));
  }
  if (activationSafetyTitle) {
    activationSafetyTitle.textContent = `${recipientModeLabel()} safety delay`;
  }
  if (activationSafetyDetail) {
    activationSafetyDetail.textContent = detail || "Sending will begin after the countdown unless cancelled.";
  }
}

function waitForActivationSafetyDelay(seconds = 5) {
  return new Promise((resolve) => {
    let remaining = Math.max(1, Number(seconds || 5));
    let settled = false;
    let timerId = null;

    const finish = (allowed) => {
      if (settled) {
        return;
      }
      settled = true;
      if (timerId) {
        clearInterval(timerId);
      }
      previewCancel?.removeEventListener("click", handleCancel);
      setActivationSafetyDelay(true);
      resolve(allowed);
    };

    const handleCancel = () => finish(false);

    setActivationSafetyDelay(false, remaining, "Review the recipient list. Sending starts when the countdown ends.");
    previewCancel?.addEventListener("click", handleCancel, { once: true });
    timerId = setInterval(() => {
      remaining -= 1;
      setActivationSafetyDelay(false, remaining, "Review the recipient list. Sending starts when the countdown ends.");
      if (remaining <= 0) {
        finish(true);
      }
    }, 1000);
  });
}

function createClientRequestId() {
  if (window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }
  return `send-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function recipientModeLabel() {
  if (isActivateMode()) {
    return "Activate CTAS";
  }
  if (isDeactivateMode()) {
    return "Deactivate CTAS";
  }
  return "OTHER TEWS COMMANDS";
}

function renderPreviewCommands(numbers, messagesByRecipient) {
  if (!previewRecipient || !previewCommandList) {
    return;
  }

  const commandCounts = numbers.reduce((counts, number) => {
    const commandText = messagesByRecipient[number] || "";
    counts.set(commandText, (counts.get(commandText) || 0) + 1);
    return counts;
  }, new Map());

  previewRecipient.textContent = "";
  previewCommandList.textContent = "";

  for (const [commandText, count] of commandCounts.entries()) {
    const item = document.createElement("div");
    const command = document.createElement("strong");
    const meta = document.createElement("span");
    item.className = "preview-command-item";
    command.textContent = commandText;
    meta.textContent = `${count} recipient${count === 1 ? "" : "s"}`;
    item.append(command, meta);
    previewCommandList.append(item);
  }

  numbers.forEach((number) => {
    const contact = contactByPhone(number);
    const commandText = messagesByRecipient[number] || "";
    const row = document.createElement("tr");
    row.append(
      createTableCell(contact ? contact.name : "Manual recipient"),
      createTableCell(contact ? contact.station : ""),
      createTableCell(contact ? contact.region || "" : ""),
      createTableCell(number),
      createTableCell(commandText)
    );
    previewRecipient.append(row);
  });

  if (previewTotal) {
    previewTotal.textContent = String(numbers.length);
  }
  if (previewModeCard) {
    previewModeCard.textContent = recipientModeLabel();
  }
  if (previewMode) {
    previewMode.textContent = `${recipientModeLabel()} command review`;
  }
}

function openPreview() {
  const rawDuplicates = duplicateRecipientNumbers();
  resolveRecipientStations(false);
  const validRecipient = validateRecipient();
  const messagesByRecipient = recipientMessageMap();
  const messageError = validateRecipientMessages(messagesByRecipient);

  if (!validRecipient || messageError) {
    showToast(messageError || `Please enter a valid recipient and message up to ${maxMessageLength} characters.`);
    return false;
  }

  const numbers = recipientNumbers();
  const duplicates = [...new Set([...rawDuplicates, ...lastDuplicateRecipients])];
  lastActivationReport = null;
  renderPreviewCommands(numbers, messagesByRecipient);
  resetPreviewSendProgress();
  setActivationSafetyDelay(true);
  if (exportActivationReportButton) {
    exportActivationReportButton.hidden = true;
  }
  if (previewCancel) {
    previewCancel.disabled = false;
    previewCancel.textContent = "Cancel";
  }
  if (confirmSend) {
    confirmSend.disabled = false;
  }
  if (previewWarning) {
    previewWarning.hidden = duplicates.length === 0;
    previewWarning.textContent =
      duplicates.length > 0
        ? `Duplicate entries were removed: ${duplicates.join(", ")}`
        : "";
  }
  previewMessage.textContent = isActivateMode()
    ? "Each CTAS station will receive its Activate Command."
    : isDeactivateMode()
      ? "Each CTAS station will receive its Deactivate Command."
      : message.value.trim();

  if (typeof previewDialog.showModal === "function") {
    previewDialog.showModal();
  } else {
    showToast(`Preview: ${recipientNumbers().join(", ")} - ${message.value.trim()}`);
  }

  setLastAction("SMS preview opened");
  return true;
}

function applyConfig(config) {
  if (!config) {
    return;
  }

  applyTheme(config.theme || "light", { persist: true });
  maxMessageLength = config.maxMessageLength || maxMessageLength;
  message.maxLength = maxMessageLength;
  adbPathInput.value = config.adbPath || "adb";
  if (gatewayModeInput) {
    gatewayModeInput.value = config.gatewayMode || "legacy";
  }
  desktopPortInput.value = config.desktopPort || 8787;
  androidPortInput.value = config.androidPort || 8080;
  gatewayHostInput.value = config.gatewayHost || "127.0.0.1";
  deviceSerialInput.value = config.deviceSerial || "Auto";
  if (gatewaySimNumberInput) {
    gatewaySimNumberInput.value = config.gatewaySimNumber || "";
  }
  if (themeModeInput) {
    themeModeInput.value = config.theme || "light";
  }
  applyScreensaverConfig(config.screensaverEnabled !== false);
  securityTokenInput.value = config.tokenConfigured ? "" : "";
  securityTokenInput.placeholder = config.tokenIsDefault
    ? "Default token in use, enter a new token"
    : config.tokenConfigured
      ? "Configured, enter new token to change"
      : "Gateway token";
  maxMessageLengthInput.value = maxMessageLength;
  requestTimeoutInput.value = config.requestTimeoutMs || 5000;
  portStatus.textContent = `Port ${config.desktopPort || 8787}`;
  applyAboutConfig(config);
  updateCharCount();
}

function isScreensaverBlocked() {
  return document.hidden || document.querySelector("dialog[open]") !== null;
}

function scheduleCtasScreensaver() {
  if (screensaverTimer) {
    clearTimeout(screensaverTimer);
    screensaverTimer = null;
  }
  if (!screensaverEnabled || !ctasScreensaver || !ctasScreensaver.hidden || isScreensaverBlocked()) {
    return;
  }
  screensaverTimer = window.setTimeout(() => {
    if (screensaverEnabled && !isScreensaverBlocked()) {
      ctasScreensaver.hidden = false;
      startCtasTutorial();
    }
  }, SCREENSAVER_IDLE_MS);
}

function dismissCtasScreensaver() {
  if (ctasScreensaver?.hidden) {
    return;
  }
  ctasScreensaver.hidden = true;
  stopCtasTutorial();
  scheduleCtasScreensaver();
}

function setCtasTutorialStep(step) {
  if (!ctasTutorialSteps.length) return;
  ctasTutorialStep = ((step % ctasTutorialSteps.length) + ctasTutorialSteps.length) % ctasTutorialSteps.length;
  ctasTutorialSteps.forEach((item, index) => {
    const active = index === ctasTutorialStep;
    item.classList.toggle("is-active", active);
    item.setAttribute("aria-current", active ? "step" : "false");
  });
  if (ctasTutorialStepLabel) ctasTutorialStepLabel.textContent = `Step ${ctasTutorialStep + 1} of ${ctasTutorialSteps.length}`;
  if (ctasTutorialProgressFill) ctasTutorialProgressFill.style.width = `${(ctasTutorialStep + 1) / ctasTutorialSteps.length * 100}%`;
}

function stopCtasTutorial() {
  if (ctasTutorialTimer) {
    clearInterval(ctasTutorialTimer);
    ctasTutorialTimer = null;
  }
}

function startCtasTutorial() {
  stopCtasTutorial();
  setCtasTutorialStep(0);
  ctasTutorialTimer = window.setInterval(() => setCtasTutorialStep(ctasTutorialStep + 1), 4200);
}

function previewCtasScreensaver() {
  if (!ctasScreensaver || document.querySelector("dialog[open]")) {
    return;
  }
  if (screensaverTimer) {
    clearTimeout(screensaverTimer);
    screensaverTimer = null;
  }
  ctasScreensaver.hidden = false;
  startCtasTutorial();
}

function registerScreensaverActivity() {
  const now = Date.now();
  if (ctasScreensaver && !ctasScreensaver.hidden) {
    dismissCtasScreensaver();
    return;
  }
  if (now - lastScreensaverActivityAt < 1000) {
    return;
  }
  lastScreensaverActivityAt = now;
  scheduleCtasScreensaver();
}

function applyScreensaverConfig(enabled) {
  screensaverEnabled = Boolean(enabled);
  if (screensaverEnabledInput) {
    screensaverEnabledInput.checked = screensaverEnabled;
  }
  if (!screensaverEnabled && ctasScreensaver) {
    ctasScreensaver.hidden = true;
    stopCtasTutorial();
  }
  scheduleCtasScreensaver();
}

function applyAboutConfig(config = {}) {
  const about = {
    application: config.aboutApplication || "CTAS SMS Desktop",
    subtitle: config.aboutSubtitle || "SMS-Based CTAS Activation Module",
    description:
      config.aboutDescription ||
      "A desktop SMS control system for activating and deactivating Community Tsunami Alerting Stations through an Android SMS gateway.",
    version: config.aboutVersion || "1.0.0",
    developedBy: config.aboutDevelopedBy || "DNC/DSS",
    developedFor: config.aboutDevelopedFor || "DOST-PHIVOLCS / CTAS Operations",
    dateDeveloped: config.aboutDateDeveloped || "2026",
    lastUpdated: config.aboutLastUpdated || "July 2026",
  };

  if (aboutApplicationInput) aboutApplicationInput.value = about.application;
  if (aboutSubtitleInput) aboutSubtitleInput.value = about.subtitle;
  if (aboutDescriptionInput) aboutDescriptionInput.value = about.description;
  if (aboutVersionInput) aboutVersionInput.value = about.version;
  if (aboutDevelopedByInput) aboutDevelopedByInput.value = about.developedBy;
  if (aboutDevelopedForInput) aboutDevelopedForInput.value = about.developedFor;
  if (aboutDateDevelopedInput) aboutDateDevelopedInput.value = about.dateDeveloped;
  if (aboutLastUpdatedInput) aboutLastUpdatedInput.value = about.lastUpdated;

  if (aboutApplicationTitle) aboutApplicationTitle.textContent = about.application;
  if (aboutSubtitle) aboutSubtitle.textContent = about.subtitle;
  if (aboutDescription) aboutDescription.textContent = about.description;
  if (aboutApplicationDetail) aboutApplicationDetail.textContent = about.application;
  if (aboutVersion) aboutVersion.textContent = about.version;
  if (aboutDevelopedBy) aboutDevelopedBy.textContent = about.developedBy;
  if (aboutDevelopedFor) aboutDevelopedFor.textContent = about.developedFor;
  if (aboutDateDeveloped) aboutDateDeveloped.textContent = about.dateDeveloped;
  if (aboutLastUpdated) aboutLastUpdated.textContent = about.lastUpdated;
}

function applyTheme(theme, options = {}) {
  const nextTheme = ["light", "dark", "modern", "ocean", "slate", "contrast", "soft-gray"].includes(theme) ? theme : "light";
  document.documentElement.dataset.theme = nextTheme;
  if (options.persist) {
    window.localStorage.setItem("tews.theme", nextTheme);
  }
  if (themeModeInput) {
    themeModeInput.value = nextTheme;
  }
}

function applyStatus(status) {
  const adbReady = status?.adb?.ok === true;
  const gatewayReady = status?.gateway?.ok === true;
  const checksKnown = typeof status?.adb?.ok === "boolean" && typeof status?.gateway?.ok === "boolean";
  const deviceSerial = status?.adb?.device?.serial || status?.adb?.devices?.[0]?.serial || "Unknown";
  const details = status?.adb?.details || {};

  if (portStatus && status?.config?.desktopPort) portStatus.textContent = `Port ${status.config.desktopPort}`;

  setPill(phoneStatus, !checksKnown ? "Phone Unknown" : adbReady ? "Phone Connected" : "Phone Not Ready", !checksKnown ? "neutral" : adbReady ? "good" : "warn");
  setPill(
    gatewayStatus,
    !checksKnown ? "Gateway Unknown" : gatewayReady ? "Gateway Ready" : "Gateway Not Ready",
    !checksKnown ? "neutral" : gatewayReady ? "good" : "warn"
  );
  if (signalStatus) signalStatus.textContent = !checksKnown ? "Unknown" : adbReady ? "Ready" : "Check Needed";
  
  setPill(
    sendGatewayStatus,
    !checksKnown ? "Gateway Unknown" : gatewayReady ? "Gateway Ready" : "Gateway Not Ready",
    !checksKnown ? "neutral" : gatewayReady ? "good" : "warn"
  );

  metricPhone.textContent = !checksKnown ? "Unknown" : adbReady ? "Connected" : "Not Ready";
  metricPhoneDetail.textContent = status?.adb?.detail || "USB ADB";
  const manualSimNumber = status?.config?.gatewaySimNumber || gatewaySimNumberInput?.value.trim() || "";
  const autoSimNumber = status?.gateway?.sim_number || status?.gateway?.simNumber || "";
  const simNumber = manualSimNumber || autoSimNumber;
  metricGateway.textContent = !checksKnown ? "Unknown" : gatewayReady ? simNumber || "Ready" : "Not Ready";
  metricGatewayDetail.textContent = simNumber
    ? manualSimNumber
      ? "SIM number"
      : status?.gateway?.detail || "Gateway V2 running"
    : status?.gateway?.detail || "SIM number unavailable";
  if (metricBattery) {
    metricBattery.textContent = details.batteryLevel || "Unknown";
  }
  if (metricBatteryDetail) {
    metricBatteryDetail.textContent = details.batteryStatus || "Phone battery";
  }
  detailDevice.textContent = details.model ? `${details.model} (${deviceSerial})` : deviceSerial;
  if (settingsDevice) {
    settingsDevice.textContent = details.model || deviceSerial;
  }
  if (settingsAndroidVersion) {
    settingsAndroidVersion.textContent = details.androidVersion || "Unknown";
  }
  if (settingsBattery) {
    settingsBattery.textContent = details.batteryLevel
      ? `${details.batteryLevel}${details.batteryStatus ? `, ${details.batteryStatus}` : ""}`
      : "Unknown";
  }
  setTextState(detailGateway, !checksKnown ? "Unknown" : gatewayReady ? "Running" : "Not Ready", gatewayReady);
  setTextState(settingsGateway, !checksKnown ? "Unknown" : gatewayReady ? "Running" : "Not Ready", gatewayReady);
  detailLastSync.textContent = formatLogDate(new Date());
}

async function refreshStatus(options = {}) {
  const silent = Boolean(options.silent);
  const checkSequence = ++statusCheckSequence;
  if (!electronApi) {
    applyStatus(null);
    setPill(phoneStatus, "Open with Electron", "warn");
    setPill(gatewayStatus, "Gateway Unknown", "neutral");
    setPill(sendGatewayStatus, "Open with Electron", "warn");
    if (!silent) {
      setLastAction("Electron bridge unavailable");
    }
    return;
  }

  if (!silent) {
    setBusy(refreshStatusButton, true, "Refreshing...");
  }

  try {
    const status = await electronApi.getStatus();
    if (checkSequence !== statusCheckSequence) return;
    applyStatus(status);
    if (!silent) {
      setLastAction(status.ok ? "Gateway status refreshed" : "Gateway check found an issue");
    }
  } catch (error) {
    console.error(error);
    if (checkSequence !== statusCheckSequence) return;
    applyStatus(null);
    if (!silent) {
      showToast("Status check failed.");
      setLastAction("Status check failed");
    }
  } finally {
    if (!silent) {
      setBusy(refreshStatusButton, false);
    }
  }
}

async function refreshDashboardLiveData(options = {}) {
  await Promise.allSettled([
    refreshStatus(options),
    refreshSmsLogs(),
    refreshOutbox(),
    refreshDashboardAdvisory(options),
  ]);
}

async function refreshDashboardAdvisory(options = {}) {
  if (!electronApi?.parseAdvisory) return;
  try {
    const result = await electronApi.parseAdvisory();
    if (!result.ok) throw new Error(result.detail || "Advisory unavailable.");
    const provinces = result.covered || [];
    const earthquake = result.earthquake || {};
    dashboardWarningStatus.textContent = result.warning ? "Tsunami Warning" : "No Tsunami Threat";
    dashboardWarningStatus.classList.toggle("no-threat", !result.warning);
    dashboardWarningStatus.classList.toggle("tsunami-warning", Boolean(result.warning));
    dashboardWarningDot.classList.toggle("active", Boolean(result.warning));
    dashboardWarningDetail.textContent = result.warning
      ? `${provinces.length} CTAS province${provinces.length === 1 ? "" : "s"} matched from the latest PHIVOLCS warning.`
      : "Latest PHIVOLCS advisory contains no tsunami warning.";
    dashboardWarningProvinces.textContent = "";
    if (provinces.length) {
      provinces.forEach((province) => {
        const chip = document.createElement("span");
        chip.className = "province-chip";
        chip.textContent = province;
        dashboardWarningProvinces.append(chip);
      });
    } else {
      dashboardWarningProvinces.textContent = "No affected CTAS provinces";
    }
    dashboardWarningDateTime.textContent = earthquake.dateTime || "Unknown";
    dashboardWarningMagnitude.textContent = earthquake.magnitude ? `M${earthquake.magnitude}` : "Unknown";
    dashboardWarningDepth.textContent = earthquake.depth ? `${earthquake.depth} km` : "Unknown";
    dashboardWarningLocation.textContent = earthquake.location || "Unknown";
    const latestAdvisory = result.latestAdvisory || earthquake;
    const advisoryLabel = latestAdvisory.label || result.advisoryLabel || "PHIVOLCS advisory loaded";
    dashboardAdvisoryStatus.textContent = advisoryLabel;
    dashboardAdvisoryStatus.classList.toggle("no-threat", /NO\s+TSUNAMI\s+THREAT/i.test(advisoryLabel));
    dashboardAdvisoryStatus.classList.toggle("tsunami-warning", /TSUNAMI\s+WARNING/i.test(advisoryLabel));
    dashboardAdvisoryDateTime.textContent = latestAdvisory.dateTime || "Unknown";
    dashboardAdvisoryMagnitude.textContent = latestAdvisory.magnitude ? `M${latestAdvisory.magnitude}` : "Unknown";
    dashboardAdvisoryDepth.textContent = latestAdvisory.depth ? `${latestAdvisory.depth} km` : "Unknown";
    dashboardAdvisoryLocation.textContent = latestAdvisory.location || "Unknown";
  } catch (error) {
    dashboardWarningStatus.textContent = "Unavailable";
    dashboardWarningStatus.classList.remove("no-threat", "tsunami-warning");
    dashboardWarningDot.classList.remove("active");
    dashboardWarningDetail.textContent = error.message || "Unable to load PHIVOLCS advisory.";
    dashboardWarningDateTime.textContent = "—";
    dashboardWarningMagnitude.textContent = "—";
    dashboardWarningDepth.textContent = "—";
    dashboardWarningLocation.textContent = "Unavailable";
    dashboardWarningProvinces.textContent = "No province data available";
    dashboardAdvisoryStatus.textContent = "Unavailable";
    dashboardAdvisoryStatus.classList.remove("no-threat", "tsunami-warning");
    dashboardAdvisoryDateTime.textContent = "—";
    dashboardAdvisoryMagnitude.textContent = "—";
    dashboardAdvisoryDepth.textContent = "—";
    dashboardAdvisoryLocation.textContent = "Check PHIVOLCS connection";
  }
}

async function initializeElectronConfig() {
  if (!electronApi) {
    showToast("Open this app with Electron to send SMS.");
    return;
  }

  try {
    const config = await electronApi.getConfig();
    applyConfig(config);
    await refreshDashboardLiveData({ silent: true });
  } catch (error) {
    console.error(error);
    showToast("Electron configuration failed to load.");
  }
}

navItems.forEach((item) => {
  item.addEventListener("click", () => showScreen(item.dataset.screen));
});

settingsTabs.forEach((tab) => {
  tab.addEventListener("click", () => showSettingsTab(tab.dataset.settingsTab));
});

stationLogTabs.forEach((tab) => {
  tab.addEventListener("click", () => showStationLogTab(tab.dataset.stationLogTab));
});

on(stationMapSearch, "keydown", (event) => {
  if (event.key !== "Enter") {
    if (event.key === "Escape") {
      hideStationMapSuggestions();
    }
    return;
  }

  event.preventDefault();
  focusStationMapSearch(stationMapSearch.value);
  hideStationMapSuggestions();
});

on(stationMapSearch, "focus", renderStationMapSuggestions);
on(stationMapSearch, "input", renderStationMapSuggestions);

on(document, "click", (event) => {
  const clickedInsideMapSearch =
    stationMapSearch?.contains(event.target) || stationMapStations?.contains(event.target);
  if (!clickedInsideMapSearch) {
    hideStationMapSuggestions();
  }

  const clickedInsideRecipientSearch =
    recipientContactSearch?.contains(event.target) || recipientStations?.contains(event.target);
  if (!clickedInsideRecipientSearch) {
    hideRecipientStationSuggestions();
  }
});

on(addContactButton, "click", () => openContactDialog());
on(contactSearch, "input", renderContacts);
on(contactGroupFilter, "change", renderContacts);
on(contactStationFilter, "change", renderContacts);
on(contactRegionFilter, "change", renderContacts);
on(cancelContactButton, "click", () => contactDialog?.close("cancel"));

on(contactForm, "submit", async (event) => {
  event.preventDefault();

  const contact = contactFromForm();
  const validation = validateContact(contact);
  if (validation) {
    showToast(validation);
    return;
  }

  const duplicateWarning = duplicateStationWarning(contact);
  if (duplicateWarning?.blocking) {
    showToast(duplicateWarning.message);
    return;
  }
  if (duplicateWarning && !window.confirm(duplicateWarning.message)) {
    return;
  }

  const existingIndex = contacts.findIndex((item) => item.id === contact.id);
  setBusy(document.querySelector("#save-contact"), true, "Saving...");

  try {
    const result = await saveContact(contact);
    renderContacts();
    renderStationMap();
    contactDialog.close("save");
    showToast(result.detail);
    setLastAction(
      existingIndex >= 0 ? `Station updated: ${contact.name}` : `Station added: ${contact.name}`
    );
  } catch (error) {
    console.error(error);
    showToast(error.message || "Station was not saved.");
  } finally {
    setBusy(document.querySelector("#save-contact"), false);
  }
});

on(settingsTemplateSelect, "change", () => loadTemplateIntoSettings(settingsTemplateSelect.value));

on(newTemplateButton, "click", () => {
  settingsTemplateSelect.value = "";
  settingsTemplateId.value = "";
  settingsTemplateName.value = "";
  settingsTemplateMessage.value = "";
  settingsTemplateName.focus();
  setLastAction("New message template");
});

on(deleteTemplateButton, "click", async () => {
  const id = settingsTemplateId.value;
  const template = messageTemplates.find((item) => item.id === id);
  if (!template) {
    showToast("Select a template to delete.");
    return;
  }

  if (!window.confirm(`Delete template "${template.name}"?`)) {
    return;
  }

  setBusy(deleteTemplateButton, true, "Deleting...");
  try {
    const result = await deleteMessageTemplate(id);
    renderMessageTemplates();
    showToast(result.detail);
    setLastAction(`Template deleted: ${template.name}`);
  } catch (error) {
    console.error(error);
    showToast(error.message || "Template was not deleted.");
  } finally {
    setBusy(deleteTemplateButton, false);
  }
});

on(templateSettingsForm, "submit", async (event) => {
  event.preventDefault();

  const template = {
    id: settingsTemplateId.value || `template-${Date.now()}`,
    name: settingsTemplateName.value.trim(),
    message: settingsTemplateMessage.value.trim(),
  };

  if (!template.name || !template.message) {
    showToast("Template name and message are required.");
    return;
  }

  const saveTemplateButton = document.querySelector("#save-template");
  setBusy(saveTemplateButton, true, "Saving...");
  try {
    const result = await saveMessageTemplate(template);
    renderMessageTemplates(template.id);
    showToast(result.detail);
    setLastAction(`Template saved: ${template.name}`);
  } catch (error) {
    console.error(error);
    showToast(error.message || "Template was not saved.");
  } finally {
    setBusy(saveTemplateButton, false);
  }
});

on(templateSelect, "change", () => {
  if (templateSelect.value && !isStationCommandMode()) {
    message.value = templateSelect.value;
    updateCharCount();
    setLastAction("Template selected");
  }
});

on(message, "input", updateCharCount);
recipientTypeInputs.forEach((input) => {
  input.addEventListener("change", updateRecipientModeUi);
});
on(recipient, "input", () => {
  resizeRecipientField();
  recipientBoundarySelections = boundarySelectionsFromEntries(splitRecipientEntries(recipient.value));
  if (!resolveRecipientStations()) {
    validateRecipient();
  }
  renderSelectedRecipientContacts();
});
on(recipient, "change", () => {
  resizeRecipientField();
  recipientBoundarySelections = boundarySelectionsFromEntries(splitRecipientEntries(recipient.value));
  if (!resolveRecipientStations()) {
    validateRecipient();
  }
  renderSelectedRecipientContacts();
});
on(addRecipientContactButton, "click", addRecipientContactFromSearch);
on(parseAdvisoryButton, "click", parseAndShowAdvisory);
on(advisoryApply, "click", (event) => {
  event.preventDefault();
  applyAdvisoryRecipients();
});
on(recipientContactSearch, "keydown", (event) => {
  if (event.key === "Escape") {
    hideRecipientStationSuggestions();
    return;
  }

  if (event.key !== "Enter") {
    return;
  }

  event.preventDefault();
  hideRecipientStationSuggestions();
  addRecipientContactFromSearch();
});
on(recipientContactSearch, "focus", renderRecipientStationSuggestions);
on(recipientContactSearch, "input", renderRecipientStationSuggestions);
on(previewButton, "click", openPreview);

on(clearButton, "click", () => {
  recipient.value = "";
  if (recipientContactSearch) {
    recipientContactSearch.value = "";
  }
  hideRecipientStationSuggestions();
  recipientBoundarySelections = [];
  pendingAdvisoryContacts = [];
  pendingAdvisoryProvinces = [];
  resizeRecipientField();
  message.value = "";
  if (templateSelect) {
    templateSelect.value = "";
  }
  lastDuplicateRecipients = [];
  const activateInput = Array.from(recipientTypeInputs).find((input) => input.value === "activate");
  if (activateInput) {
    activateInput.checked = true;
  }
  setSendProgress("");
  updateRecipientModeUi();
  updateCharCount();
  validateRecipient();
  renderSelectedRecipientContacts();
  resetActivateMiniMap();
  recipientContactSearch?.focus();
  setLastAction("SMS form cleared");
});

on(smsForm, "submit", (event) => {
  event.preventDefault();
  if (recipientMode() === "advisory") {
    parseAndShowAdvisory();
    return;
  }
  if (authenticatedOperator && !["Admin", "Operator"].includes(currentOperatorRole())) {
    showToast("Your role cannot send CTAS commands.");
    return;
  }
  openPreview();
});

on(confirmSend, "click", async (event) => {
  event.preventDefault();

  if (!electronApi) {
    showToast("Open this app with Electron to send SMS.");
    return;
  }

  resolveRecipientStations();
  const recipientValues = recipientNumbers();
  const messagesByRecipient = recipientMessageMap();
  const messageError = validateRecipientMessages(messagesByRecipient);

  if (!validateRecipient() || messageError) {
    showToast(messageError || `Please enter valid recipients and a message up to ${maxMessageLength} characters.`);
    return;
  }
  const guestAction = !authenticatedOperator;
  let actionAuthorization = null;
  if (isStationCommandMode() || guestAction) {
    actionAuthorization = await requireSensitivePin(recipientModeLabel(), recipientValues.length);
    if (!actionAuthorization) {
      return;
    }
    if (previewDialog && !previewDialog.open && typeof previewDialog.showModal === "function") {
      previewDialog.showModal();
    }
  }

  const safetyAllowed = await waitForActivationSafetyDelay(5);
  if (!safetyAllowed) {
    showToast("Sending cancelled during safety delay.");
    setLastAction("SMS sending cancelled during safety delay");
    return;
  }
  if (previewDialog && !previewDialog.open && typeof previewDialog.showModal === "function") {
    previewDialog.showModal();
  }

  let disableSendAfterFinish = false;
  const clientRequestId = createClientRequestId();
  let removeProgressListener = null;
  if (electronApi.onSendSmsProgress) {
    removeProgressListener = electronApi.onSendSmsProgress((progress) => {
      if (!progress || progress.clientRequestId !== clientRequestId) {
        return;
      }
      const total = Number(progress.total || recipientValues.length);
      const current = Number(progress.current || 0);
      const sent = Number(progress.sent || 0);
      const failed = Number(progress.failed || 0);
      const pending = Number(progress.pending || 0);
      const isWarn = ["failed", "partial", "pending"].includes(progress.stage) || failed > 0 || pending > 0;
      const isGood = progress.stage === "complete";
      const title = isGood
        ? "Sending complete"
        : isWarn
          ? "Outbox review needed"
          : "Sending SMS...";
      const detail = progress.detail || `Processing recipient ${Math.min(current + 1, total)} of ${total}.`;
      setPreviewSendProgress({
        hidden: false,
        title,
        detail: sent || failed || pending ? `${detail} Sent: ${sent}. Failed: ${failed}. Awaiting confirmation: ${pending}.` : detail,
        current,
        total,
        state: isGood ? "good" : isWarn ? "warn" : "neutral",
      });
    });
  }

  setBusy(confirmSend, true, "Sending...");
  if (previewCancel) {
    previewCancel.disabled = true;
  }
  setPreviewSendProgress({
    hidden: false,
    title: "Sending SMS...",
    detail: "Preparing gateway request and queueing recipients.",
    current: 0,
    total: recipientValues.length,
  });
  showToast("Sending SMS request...");
  setSendProgress(`Processing ${recipientValues.length} recipient${recipientValues.length === 1 ? "" : "s"}...`);
  setLastAction(`Sending SMS to ${recipientValues.length} recipient${recipientValues.length === 1 ? "" : "s"}`);

  let sendResult = null;
  try {
    const result = await electronApi.sendSms({
      recipients: recipientValues,
      message: message.value.trim(),
      messages: messagesByRecipient,
      operator: currentOperator(),
      clientRequestId,
      guestAuthorizationToken: guestAction ? actionAuthorization?.guestAuthorizationToken : undefined,
    });
    sendResult = result;

    if (result.ok && ["QUEUED", "BATCH_QUEUED"].includes(result.status)) {
      showToast(
        result.queued_count > 1
          ? `SMS sent for ${result.queued_count} recipients.`
          : `SMS sent: ${result.request_id}`
      );
      setLastAction(
        result.queued_count > 1 ? `SMS batch sent for ${result.queued_count} recipients` : `SMS sent`
      );
      setSendProgress(
        result.queued_count > 1
          ? `Completed: ${result.queued_count} of ${result.total_count} recipients sent and moved to logs.`
          : "Completed: SMS sent and moved to logs.",
        "good"
      );
      setPreviewSendProgress({
        hidden: false,
        title: "Sending complete",
        detail:
          result.queued_count > 1
            ? `${result.queued_count} of ${result.total_count} recipients sent and moved to logs.`
            : "SMS sent and moved to logs.",
        current: result.total_count || recipientValues.length,
        total: result.total_count || recipientValues.length,
        state: "good",
      });
      disableSendAfterFinish = true;
      lastActivationReport = createActivationReport(result, recipientValues, messagesByRecipient, clientRequestId, guestAction ? `${actionAuthorization.operator} (Guest)` : currentOperator());
      if (exportActivationReportButton) {
        exportActivationReportButton.hidden = false;
      }
      await refreshSmsLogs();
      await refreshOutbox();
      await refreshStatus();
      return;
    }

    showToast(`Some SMS stayed in Outbox: ${result.detail || result.status}`);
    setLastAction("SMS retained in Outbox");
    setSendProgress(
      `Outbox review needed: ${result.queued_count || 0} of ${result.total_count || recipientValues.length} sent.`,
      "warn"
    );
    const pendingCount = Number(result.pending_count || 0);
    setPreviewSendProgress({
      hidden: false,
      title: "Outbox review needed",
      detail: pendingCount
        ? `${result.queued_count || 0} of ${result.total_count || recipientValues.length} confirmed sent; ${pendingCount} awaiting confirmation. Check the phone gateway before retrying.`
        : `${result.queued_count || 0} of ${result.total_count || recipientValues.length} sent. Failed messages stayed in Outbox.`,
      current: result.total_count || recipientValues.length,
      total: result.total_count || recipientValues.length,
      state: "warn",
    });
    disableSendAfterFinish = true;
    lastActivationReport = createActivationReport(result, recipientValues, messagesByRecipient, clientRequestId, guestAction ? `${actionAuthorization.operator} (Guest)` : currentOperator());
    if (exportActivationReportButton) {
      exportActivationReportButton.hidden = false;
    }
    await refreshSmsLogs();
    await refreshOutbox();
  } catch (error) {
    console.error(error);
    const confirmed = sendResult?.ok && ["QUEUED", "BATCH_QUEUED"].includes(sendResult.status);
    if (confirmed) {
      showToast("SMS sent.");
      setSendProgress("Completed: SMS sent and moved to logs.", "good");
      setPreviewSendProgress({
        hidden: false,
        title: "Sending complete",
        detail: "SMS sent and moved to logs.",
        current: recipientValues.length,
        total: recipientValues.length,
        state: "good",
      });
      setLastAction("SMS sent");
    } else {
      const detail = "The desktop app did not receive a final send result. The phone may still have processed the SMS; check SMS Logs before retrying.";
      showToast("Send result unavailable. Check SMS Logs before retrying.");
      setSendProgress(detail, "warn");
      setPreviewSendProgress({
        hidden: false,
        title: "Send result unavailable",
        detail,
        current: 0,
        total: recipientValues.length,
        state: "warn",
      });
      lastActivationReport = createActivationReport(
        { ok: false, status: "SEND_RESULT_UNAVAILABLE", detail: error?.message || detail },
        recipientValues,
        messagesByRecipient,
        clientRequestId,
        guestAction ? `${actionAuthorization.operator} (Guest)` : currentOperator()
      );
      if (exportActivationReportButton) {
        exportActivationReportButton.hidden = false;
      }
      setLastAction("SMS send result unavailable");
    }
  } finally {
    setBusy(confirmSend, false);
    if (previewCancel) {
      previewCancel.disabled = false;
      previewCancel.textContent = "Close";
    }
    if (disableSendAfterFinish && confirmSend) {
      confirmSend.disabled = true;
    }
    if (removeProgressListener) {
      removeProgressListener();
    }
  }
});

on(exportActivationReportButton, "click", exportActivationReport);
on(refreshStatusButton, "click", () => refreshDashboardLiveData());
on(dashboardRefreshStatusButton, "click", () => refreshDashboardLiveData());
on(saveSettingsButton, "click", async () => {
  if (!electronApi?.saveConfig) {
    showToast("Open this app with Electron to save settings.");
    return;
  }

  setBusy(saveSettingsButton, true, "Saving...");
  try {
    const result = await electronApi.saveConfig({
      adbPath: adbPathInput.value.trim(),
      gatewayMode: gatewayModeInput?.value || "legacy",
      desktopPort: Number(desktopPortInput.value),
      androidPort: Number(androidPortInput.value),
      gatewayHost: gatewayHostInput.value.trim(),
      deviceSerial: deviceSerialInput.value.trim() === "Auto" ? "" : deviceSerialInput.value.trim(),
      gatewaySimNumber: gatewaySimNumberInput?.value.trim() || "",
      theme: themeModeInput?.value || "light",
      screensaverEnabled: Boolean(screensaverEnabledInput?.checked),
      token: securityTokenInput.value.trim(),
      maxMessageLength: Number(maxMessageLengthInput.value),
      requestTimeoutMs: Number(requestTimeoutInput.value),
      aboutApplication: aboutApplicationInput?.value.trim() || "",
      aboutSubtitle: aboutSubtitleInput?.value.trim() || "",
      aboutDescription: aboutDescriptionInput?.value.trim() || "",
      aboutVersion: aboutVersionInput?.value.trim() || "",
      aboutDevelopedBy: aboutDevelopedByInput?.value.trim() || "",
      aboutDevelopedFor: aboutDevelopedForInput?.value.trim() || "",
      aboutDateDeveloped: aboutDateDevelopedInput?.value.trim() || "",
      aboutLastUpdated: aboutLastUpdatedInput?.value.trim() || "",
      operator: currentOperator(),
    });
    if (!result.ok) {
      showToast(result.detail || "Settings were not saved.");
      return;
    }

    applyConfig(result.config);
    showToast(result.detail || "Settings saved.");
    setLastAction("Settings saved");
    await refreshStatus();
  } catch (error) {
    console.error(error);
    showToast("Settings save failed.");
  } finally {
    setBusy(saveSettingsButton, false);
  }
});
on(logsPrevPageButton, "click", async () => {
  logsOffset = Math.max(0, logsOffset - pageSize);
  await refreshSmsLogs();
});
on(logsNextPageButton, "click", async () => {
  logsOffset += pageSize;
  await refreshSmsLogs();
});
on(logDateFrom, "input", renderSmsLogs);
on(logDateTo, "input", renderSmsLogs);
on(logStatusFilter, "change", renderSmsLogs);
on(logSearch, "input", renderSmsLogs);
on(exportLogsCsvButton, "click", exportVisibleLogsCsv);
on(refreshDeliveryStatusesButton, "click", refreshDeliveryStatuses);
on(exportIncidentReportButton, "click", exportIncidentReport);
on(outboxStatusFilter, "change", renderOutbox);
on(outboxSearch, "input", renderOutbox);
on(refreshOutboxButton, "click", refreshOutbox);
on(outboxSelectAll, "change", () => {
  const visibleItems = filteredOutbox().filter(canSelectOutboxItem);
  visibleItems.forEach((item) => {
    if (outboxSelectAll.checked) {
      selectedOutboxIds.add(item.id);
    } else {
      selectedOutboxIds.delete(item.id);
    }
  });
  renderOutbox();
});
on(inboxStatusFilter, "change", renderInbox);
on(inboxSearch, "input", renderInbox);
for (const selector of ["#slms-search", "#slms-from", "#slms-to"]) {
  on(document.querySelector(selector), "input", () => { slmsOffset = 0; renderSlmsData(); });
}
on(document.querySelector("#slms-refresh"), "click", refreshSlmsData);
on(document.querySelector("#slms-chart-station"), "change", () => renderSlmsChart(filteredSlmsData()));
on(document.querySelector("#slms-chart-period"), "change", () => renderSlmsChart(filteredSlmsData()));
for (const selector of ["#slms-chart-from", "#slms-chart-to"]) {
  on(document.querySelector(selector), "input", () => renderSlmsChart(filteredSlmsData()));
}
on(document.querySelector(".slms-chart-scroll"), "scroll", () => { document.querySelector("#slms-chart-tooltip").hidden = true; });
on(window, "resize", () => {
  if (document.querySelector("#slms-data").classList.contains("active")) renderSlmsChart(filteredSlmsData());
});
on(document.querySelector("#slms-export"), "click", async () => {
  const button = document.querySelector("#slms-export");
  setBusy(button, true, "Exporting...");
  try { await exportSlmsData(); showToast("SLMS export ready."); }
  catch (error) { console.error(error); showToast(error.message || "SLMS export failed."); }
  finally { setBusy(button, false); }
});
on(document.querySelector("#slms-prev"), "click", () => { slmsOffset = Math.max(0, slmsOffset - pageSize); renderSlmsData(); });
on(document.querySelector("#slms-next"), "click", () => { slmsOffset += pageSize; renderSlmsData(); });
on(screensaverEnabledInput, "change", () => applyScreensaverConfig(Boolean(screensaverEnabledInput.checked)));
on(dismissCtasScreensaverButton, "click", dismissCtasScreensaver);
on(previewCtasScreensaverButton, "click", previewCtasScreensaver);

["pointerdown", "pointermove", "keydown", "wheel", "touchstart", "focusin"].forEach((eventName) => {
  document.addEventListener(eventName, registerScreensaverActivity, { passive: eventName !== "keydown" });
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) registerScreensaverActivity();
});
document.addEventListener("close", () => scheduleCtasScreensaver(), true);
on(refreshInboxButton, "click", () => refreshInbox({ forceSync: true }));
on(deleteAllInboxButton, "click", deleteAllInboxMessages);
on(outboxPrevPageButton, "click", async () => {
  outboxOffset = Math.max(0, outboxOffset - pageSize);
  await refreshOutbox();
});
on(outboxNextPageButton, "click", async () => {
  outboxOffset += pageSize;
  await refreshOutbox();
});
on(inboxPrevPageButton, "click", async () => {
  inboxOffset = Math.max(0, inboxOffset - pageSize);
  await refreshInbox();
});
on(inboxNextPageButton, "click", async () => {
  inboxOffset += pageSize;
  await refreshInbox();
});
on(retryAllFailedButton, "click", retryAllFailedOutbox);
on(retrySelectedOutboxButton, "click", retrySelectedOutbox);
on(cancelSelectedOutboxButton, "click", cancelSelectedOutbox);
on(deleteSelectedOutboxButton, "click", deleteSelectedOutbox);
on(autoRetryToggle, "change", () => {
  window.localStorage.setItem("tews.autoRetry", autoRetryToggle.checked ? "1" : "0");
  setLastAction(autoRetryToggle.checked ? "Auto retry enabled" : "Auto retry disabled");
});
on(operatorSelect, "change", async () => {
  const nextOperator = operatorSelect.value;
  const pinCode = window.prompt(`Enter PIN for ${nextOperator}`);
  if (pinCode === null) {
    operatorSelect.value = previousOperatorValue;
    return;
  }
  const result = await verifyOperatorPin(nextOperator, pinCode);
  if (!result.ok) {
    operatorSelect.value = previousOperatorValue;
    showToast(result.detail || "Invalid operator PIN.");
    return;
  }
  authenticatedOperator = nextOperator;
  previousOperatorValue = nextOperator;
  window.localStorage.setItem("tews.operator", currentOperator());
  updateSessionUi();
  setLastAction(`Operator selected: ${currentOperator()}`);
});
on(loginForm, "submit", async (event) => {
  event.preventDefault();
  const operator = loginOperator?.value || "Admin";
  const pinCode = loginPin?.value || "";
  const result = await verifyOperatorPin(operator, pinCode);
  if (!result.ok) {
    if (loginError) {
      loginError.textContent = result.detail || "Invalid operator PIN.";
      loginError.hidden = false;
    }
    return;
  }
  authenticatedOperator = operator;
  previousOperatorValue = operator;
  if (operatorSelect) operatorSelect.value = operator;
  window.localStorage.setItem("tews.operator", operator);
  updateSessionUi();
  loginDialog.close("unlock");
  showToast(`Logged in as ${operator}.`);
});
on(sessionLogin, "click", showLoginDialog);
on(loginCancel, "click", () => loginDialog?.close("cancel"));
on(sessionLogout, "click", () => {
  authenticatedOperator = "";
  if (loginPin) loginPin.value = "";
  if (previewDialog?.open) previewDialog.close("logout");
  updateSessionUi();
  if (!publicScreens.has(document.querySelector(".screen.active")?.id)) showScreen("dashboard");
  showToast("Logged out. Guest access is active.");
});
on(auditSearch, "input", () => {
  window.clearTimeout(auditSearchTimer);
  auditSearchTimer = window.setTimeout(() => {
    auditOffset = 0;
    refreshAudit();
  }, 250);
});
on(auditActivity, "change", () => {
  auditOffset = 0;
  refreshAudit();
});
on(auditPrevPage, "click", () => {
  auditOffset = Math.max(0, auditOffset - pageSize);
  refreshAudit();
});
on(auditNextPage, "click", () => {
  auditOffset += pageSize;
  refreshAudit();
});
on(refreshAuditButton, "click", refreshAudit);
on(conversationStation, "change", refreshConversation);
on(refreshConversationButton, "click", refreshConversation);
on(refreshDiagnosticsButton, "click", refreshDiagnostics);
on(userRoleForm, "submit", saveUserRole);
on(newUserRoleButton, "click", clearUserRoleForm);
on(deleteUserRoleButton, "click", deleteUserRole);
on(importStationsCsvButton, "click", importStationsCsv);
on(exportStationsCsvButton, "click", exportStationsCsv);
on(importTemplatesCsvButton, "click", importTemplatesCsv);
on(exportTemplatesCsvButton, "click", exportTemplatesCsv);

on(testAdbButton, "click", async () => {
  if (!electronApi) {
    showToast("Open this app with Electron to test ADB.");
    return;
  }

  setBusy(testAdbButton, true, "Testing...");
  try {
    const result = await electronApi.testAdb();
    showToast(result.detail);
    setLastAction(result.ok ? "ADB connection ready" : result.status);
    await refreshStatus();
  } catch (error) {
    console.error(error);
    showToast("ADB test failed.");
    setLastAction("ADB test failed");
  } finally {
    setBusy(testAdbButton, false);
  }
});

on(startForwardingButton, "click", async () => {
  if (!electronApi) {
    showToast("Open this app with Electron to start ADB forwarding.");
    return;
  }

  setBusy(startForwardingButton, true, "Starting...");
  try {
    const result = await electronApi.startForwarding();
    showToast(result.detail);
    setLastAction(result.ok ? "ADB forwarding ready" : result.status);
    await refreshStatus();
  } catch (error) {
    console.error(error);
    showToast("ADB forwarding failed.");
    setLastAction("ADB forwarding failed");
  } finally {
    setBusy(startForwardingButton, false);
  }
});

on(testGatewayButton, "click", async () => {
  if (!electronApi) {
    showToast("Open this app with Electron to test the gateway.");
    return;
  }

  setBusy(testGatewayButton, true, "Testing...");
  try {
    const result = await electronApi.testGateway();
    showToast(result.detail);
    setLastAction(result.ok ? "Gateway ready" : result.status);
    await refreshStatus();
  } catch (error) {
    console.error(error);
    showToast("Gateway test failed.");
    setLastAction("Gateway test failed");
  } finally {
    setBusy(testGatewayButton, false);
  }
});

on(backupDatabaseButton, "click", async () => {
  if (!electronApi?.backupDatabase) {
    showToast("Open this app with Electron to back up the database.");
    return;
  }

  setBusy(backupDatabaseButton, true, "Backing up...");
  try {
    const result = await electronApi.backupDatabase({ operator: currentOperator() });
    showToast(result.detail || "Database backup created.");
    setLastAction("Database backup created");
    await refreshAudit();
  } catch (error) {
    console.error(error);
    showToast("Database backup failed.");
  } finally {
    setBusy(backupDatabaseButton, false);
  }
});

on(checkStationSourceButton, "click", checkStationSource);
on(compareStationSourceButton, "click", compareStationSource);
on(applyStationSourceButton, "click", applyStationSource);

on(restoreDatabaseButton, "click", async () => {
  if (!electronApi?.restoreLatestBackup) {
    showToast("Open this app with Electron to restore the database.");
    return;
  }

  if (!window.confirm("Restore the latest database backup? Current data will be copied aside first.")) {
    return;
  }

  setBusy(restoreDatabaseButton, true, "Restoring...");
  try {
    const result = await electronApi.restoreLatestBackup({ operator: currentOperator() });
    if (!result.ok) {
      showToast(result.detail || "Database restore failed.");
      return;
    }
    showToast(result.detail || "Database restored.");
    setLastAction("Database restored from latest backup");
    await initializeContacts();
    await initializeMessageTemplates();
    await refreshSmsLogs();
    await refreshOutbox();
    await refreshAudit();
  } catch (error) {
    console.error(error);
    showToast("Database restore failed.");
  } finally {
    setBusy(restoreDatabaseButton, false);
  }
});

document.querySelectorAll(".secondary-button").forEach((button) => {
  if (
    ![
      "preview-button",
      "clear-button",
      "refresh-status",
      "test-adb",
      "start-forwarding",
      "test-gateway",
      "backup-database",
      "restore-database",
      "check-station-source",
      "compare-station-source",
      "apply-station-source",
      "cancel-contact",
      "add-recipient-contact",
      "new-template",
      "delete-template",
      "export-logs-csv",
      "refresh-outbox",
      "logs-prev-page",
      "logs-next-page",
      "refresh-audit",
      "audit-prev-page",
      "audit-next-page",
      "outbox-prev-page",
      "outbox-next-page",
      "retry-all-failed",
      "retry-selected-outbox",
      "cancel-selected-outbox",
      "delete-selected-outbox",
      "import-stations-csv",
      "export-stations-csv",
      "import-templates-csv",
      "export-templates-csv",
    ].includes(button.id)
  ) {
    button.addEventListener("click", () => {
      const label = button.textContent.trim();
      showToast(`${label} completed.`);
      setLastAction(label);
    });
  }
});

document.querySelectorAll(".primary-button").forEach((button) => {
  if (button.type !== "submit" && !["confirm-send", "add-contact", "save-settings", "apply-station-source"].includes(button.id)) {
    button.addEventListener("click", () => {
      const label = button.textContent.trim();
      showToast(`${label} action ready.`);
      setLastAction(label);
    });
  }
});

updateClock();
updateCharCount();
updateRecipientModeUi();
validateRecipient();
resizeRecipientField();
populateProvinceSelects();
renderStationSync();
updateSessionUi();
initializeOperators();
initializeContacts();
initializeMessageTemplates();
showScreen("send");
refreshDashboardLiveData({ silent: true });
refreshInbox();
refreshAudit();
if (autoRetryToggle) {
  autoRetryToggle.checked = window.localStorage.getItem("tews.autoRetry") === "1";
}
window.setInterval(updateClock, 60_000);
window.setInterval(() => {
  refreshSmsLogs();
  refreshOutbox();
}, 60_000);
window.setInterval(() => refreshDeliveryStatuses({ silent: true }), 60_000);
window.setInterval(() => {
  if (document.querySelector("#inbox")?.classList.contains("active")) {
    refreshInbox();
  }
}, 60_000);
window.setInterval(() => {
  if (authenticatedOperator && ["Admin", "Operator"].includes(currentOperatorRole()) && autoRetryToggle?.checked && smsOutbox.some(isRetryableOutboxItem)) {
    retryAllFailedOutbox();
  }
}, 120_000);
initializeElectronConfig();
