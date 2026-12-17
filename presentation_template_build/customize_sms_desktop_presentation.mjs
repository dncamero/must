import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { FileBlob, PresentationFile } from "file:///C:/Users/dandy/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs";

const workspace = "C:\\Users\\dandy\\OneDrive\\CTAS\\sms_desktop";
const skillDir = "C:\\Users\\dandy\\.codex\\plugins\\cache\\openai-primary-runtime\\presentations\\26.1015.12040\\skills\\presentations";
const python = "C:\\Users\\dandy\\.cache\\codex-runtimes\\codex-primary-runtime\\dependencies\\python\\python.exe";
const source = path.join(workspace, "presentation_template_output", "Official_Government_Online_Presentation_Template.pptx");
const validationWorkspace = "C:\\Users\\dandy\\AppData\\Local\\Temp\\codex_sms_desktop_presentation";
const candidate = path.join(validationWorkspace, "candidate.pptx");
const final = path.join(validationWorkspace, "finalized", "SMS_DESKTOP_Operational_Briefing.pptx");
const deliverable = path.join(workspace, "presentation_template_output", "SMS_DESKTOP_Operational_Briefing.pptx");

const replace = {
  "[PRESENTATION TITLE]": "CTAS SMS Desktop",
  "OFFICIAL ONLINE PRESENTATION TEMPLATE": "CTAS EARLY WARNING SYSTEM",
  "Government • Technical • Scientific": "Desktop SMS Controller and Android Gateway",
  "[PRESENTER NAME]\n[POSITION / OFFICE]\n[AGENCY NAME]": "[PRESENTER NAME]\n[POSITION / OFFICE]\n[AGENCY / OFFICE]",
  "OFFICIAL BRIEFING": "SYSTEM BRIEFING",
  "Institutional logo\nplaceholder": "Insert agency\nlogo here",
  "16:9 | Optimized for Zoom, Teams, and Meet": "Operational overview | Deployment and workflow",
  "01  |  CONTEXT & PURPOSE": "01  |  SMS DESKTOP OVERVIEW",
  "SECTION DIVIDER": "SYSTEM INTRODUCTION",
  "Use this slide to introduce a major topic or phase of the presentation.": "A desktop application for controlled CTAS SMS activation, monitoring, and gateway-assisted field communication.",
  "Keep section dividers concise so the audience can quickly reorient during an online briefing.": "The system connects an operator workstation to an Android SMS gateway through USB and ADB port forwarding.",
  "[OPTIONAL SECTION CONTEXT]": "SINGLE-WORKSTATION OPERATIONAL MODEL",
  "Agenda / Outline": "Briefing Agenda",
  "PRESENTATION STRUCTURE": "SMS DESKTOP PRESENTATION",
  "Context and purpose": "System purpose",
  "Why this work matters": "Reliable CTAS SMS operations",
  "Current situation": "Core capabilities",
  "Evidence and observations": "Sending, logs, inbox, and stations",
  "Proposed approach": "Operational workflow",
  "Methods and implementation": "Desktop, ADB, and Android gateway",
  "Findings and decisions": "Deployment and safeguards",
  "Key implications": "Pilot readiness and responsible use",
  "Next steps": "Demonstration and follow-up",
  "Actions and milestones": "Setup, test, and operate",
  "ONLINE DELIVERY TIP": "PRESENTATION GOAL",
  "Use five topics or fewer for a clear, audience-friendly flow.": "Show how operators prepare, send, monitor, and reconcile SMS activity.",
  "Keep this slide visible for about 30 seconds before proceeding.": "Use the demo to show the exact operator workflow.",
  "Situation Overview": "System Purpose",
  "TEXT AND KEY POINTS": "WHAT SMS DESKTOP PROVIDES",
  "A focused lead statement gives the audience context before detailed discussion.": "CTAS SMS Desktop centralizes station records, outbound SMS commands, gateway status, and reply monitoring.",
  "Current condition": "Controlled sending",
  "Describe the present operating environment with one concise, evidence-based point.": "Prepare station recipients, select approved templates, review messages, and send through the connected gateway.",
  "Priority issue": "Operational visibility",
  "State the main risk, opportunity, or decision that requires attention.": "Track queued, accepted, failed, and retried SMS activity through Outbox, SMS Logs, and Diagnostics.",
  "Operational implication": "Reply reconciliation",
  "Explain what the finding means for teams, services, or stakeholders.": "Sync inbound replies from Gateway V2 and match saved station numbers to help teams respond quickly.",
  "PRESENTER NOTE": "KEY MESSAGE",
  "Use the right side for a definition, source note, or supporting message.": "One operator console supports the end-to-end SMS workflow.",
  "Keep on-screen text brief; expand verbally.": "Gateway acceptance is not the same as final handset delivery.",
  "Field Observation": "Operator Interface",
  "IMAGE AND CAPTION": "SYSTEM SCREENSHOT",
  "PHOTO PLACEHOLDER": "SMS DESKTOP SCREENSHOT",
  "Replace with an approved high-resolution image": "Insert Dashboard, SMS Logs, or Inbox screenshot",
  "Figure 1. Replace this caption with a factual description of the approved image, location, activity, and date.": "Figure 1. Insert a current screenshot of the CTAS SMS Desktop Dashboard or sending workflow.",
  "WHAT THE IMAGE SHOWS": "DEMONSTRATE LIVE",
  "Use one strong visual with a direct, concise interpretation.": "Show the actual operator screen used during a controlled test.",
  "Suggested content\n• What is happening\n• Why it matters\n• Source / credit / date": "Suggested screenshots\n• Dashboard and gateway status\n• Recipient review screen\n• Inbox or SMS Logs",
  "Avoid screenshots with tiny labels; crop photographs intentionally for shared screens.": "Use readable screenshots with no personal data or active secrets visible.",
  "Data and Statistics": "Operational Components",
  "EDITABLE CHART AND NUMERICAL HIGHLIGHTS": "SYSTEM AT A GLANCE",
  "SAMPLE INDICATOR": "CORE WORKFLOW",
  "82%": "4",
  "of target activities completed within the reporting period": "integrated operational areas",
  "+14 pts": "1",
  "compared with the previous period": "connected Android gateway",
  "Quarterly completion rate": "SMS Desktop workflow coverage",
  "Q1": "Stations",
  "Q2": "Send",
  "Q3": "Monitor",
  "Q4": "Reconcile",
  "61%": "Ready",
  "68%": "Queue",
  "75%": "Logs",
  "82%": "Inbox",
  "Editable shape chart — update the bars, labels, and values directly in PowerPoint.": "Editable workflow view — replace labels with your local operating metrics when available.",
  "Technical Workflow": "End-to-End SMS Workflow",
  "SYSTEM ARCHITECTURE AND PROCESS": "OPERATIONAL PROCESS",
  "Use this layout for a clear end-to-end system, process, or governance workflow.": "The desktop app manages the command lifecycle from recipient selection to gateway response monitoring.",
  "1. Data source": "1. Prepare",
  "Validated inputs": "Stations and templates",
  "2. Analysis": "2. Review",
  "Rules and assessment": "Recipients and message",
  "3. Decision support": "3. Send",
  "Review and approval": "Gateway submission",
  "4. Action": "4. Monitor",
  "Implementation and feedback": "Logs, Outbox, Inbox",
  "INPUT": "PREPARE",
  "PROCESS": "REVIEW",
  "GOVERNANCE": "EXECUTE",
  "OUTCOME": "MONITOR",
  "Governance note": "Operator control",
  "Add the policy owner, decision criteria, or escalation point that applies across every step.": "Confirm message, recipients, and gateway readiness before sending; use logs and Outbox for exception handling.",
  "Map and Location": "Deployment Topology",
  "GEOGRAPHIC CONTEXT AND CALLOUTS": "WORKSTATION AND GATEWAY",
  "MAP PLACEHOLDER": "CONNECTION DIAGRAM",
  "Insert a clean, approved map image or an editable geographic illustration.": "Desktop workstation → USB / ADB forwarding → Android Gateway V2 → mobile network",
  "Site A": "Desktop app",
  "Site B": "USB / ADB",
  "Site C": "Android gateway",
  "LOCATION SUMMARY": "COMPONENT ROLES",
  "Use labelled callouts to explain geographic relevance.": "Use a controlled, local connection between the operator workstation and gateway.",
  "Primary area of operation": "SMS Desktop controller",
  "Priority service location": "Port forwarding channel",
  "Monitoring or partner site": "Sends and receives SMS",
  "Two-Column Comparison": "Desktop and Gateway Roles",
  "CURRENT VERSUS PROPOSED APPROACH": "COMPONENT RESPONSIBILITIES",
  "CURRENT APPROACH": "SMS DESKTOP",
  "PROPOSED APPROACH": "ANDROID GATEWAY V2",
  "Information flow": "User interface",
  "Periodic and manual": "Stations, templates, logs, and diagnostics",
  "Decision support": "SMS delivery request",
  "Fragmented evidence": "Submit outbound message to gateway",
  "Accountability": "Inbox and status polling",
  "Informal tracking": "Sync replies and gateway message states",
  "Timely and standardized": "Receives the request over local HTTP",
  "Integrated analysis": "Uses Android SMS capability",
  "Defined owners and milestones": "Returns send / received-SMS status",
  "Use concise, parallel phrasing so audiences can compare each row at a glance.": "The desktop manages the operator workflow; the phone provides the SMS transport interface.",
  " Timeline and Milestones": "Deployment and Demonstration",
  "PROJECT PROGRESS AND IMPORTANT DATES": "PRESENTATION FLOW",
  "SAMPLE IMPLEMENTATION ROADMAP": "CONTROLLED PILOT WORKFLOW",
  "Planning": "Install",
  "Scope confirmed": "Desktop + gateway APK",
  "Pilot": "Configure",
  "Initial deployment": "Token, ports, gateway type",
  "Review": "Test",
  "Results validated": "ADB, health, send, inbox",
  "Scale": "Operate",
  "Expansion decision": "Monitor and reconcile",
  "[DATE / OWNER]": "[OWNER / DATE]",
  "Add a short milestone description or decision point.": "Document the check or handover.",
  "Key Findings / Recommendations": "Operational Safeguards",
  "PRIORITY MESSAGES FOR DECISION-MAKERS": "PILOT AND DEPLOYMENT CONTROLS",
  "Lead with the two most important conclusions, then link them to practical next actions.": "SMS Desktop is suitable for supervised pilot use when the workstation and Android gateway are controlled.",
  "FINDING 01": "PILOT STRENGTH",
  "A consistent process improves visibility and reduces avoidable delays.": "Desktop, SQLite, ADB, and Gateway V2 provide a practical single-workstation workflow.",
  "FINDING 02": "OPERATIONAL CAUTION",
  "Clear ownership is required to turn data into timely action.": "Treat gateway acceptance as submission status—not confirmed handset delivery.",
  "RECOMMENDED ACTIONS": "BEFORE LIVE USE",
  "Confirm accountable owners and deadlines.": "Change default passwords and gateway tokens.",
  "Prioritize a pilot with measurable success criteria.": "Use Gateway V2 with Diagnostics and Inbox checks.",
  "Review progress at a defined governance checkpoint.": "Back up the local database before imports or updates.",
  "Summary / Key Takeaways": "Key Takeaways",
  "CLOSE WITH WHAT THE AUDIENCE SHOULD REMEMBER": "SMS DESKTOP SUMMARY",
  "Three messages for the audience": "Three messages for operators",
  "Purpose": "Control",
  "State the priority outcome or public value the work supports.": "Prepare and review CTAS SMS activity from one desktop interface.",
  "Evidence": "Visibility",
  "Summarize the strongest finding, result, or decision input.": "Use gateway health, SMS Logs, Outbox, and Inbox to monitor the lifecycle.",
  "Action": "Discipline",
  "End with the exact next step, owner, or decision required.": "Operate only with tested settings, protected credentials, and documented procedures.",
  "FINAL\nMESSAGE": "READY\nFOR DEMO",
  "Keep the final slide clear enough to remain on screen during discussion.": "Questions can focus on workflow, deployment, and field readiness.",
  "Questions & Answers": "Questions & Discussion",
  "DISCUSSION": "SMS DESKTOP Q&A",
  "Questions": "Questions",
  "Invite discussion, clarification, and decision points.": "Discuss workflow, connectivity, user roles, and readiness controls.",
  "Optional prompt": "Suggested prompt",
  "What input or decision is needed from participants?": "Which pilot stations, gateway device, and operating team will be included?",
  "DISCUSSION NOTES": "ACTION NOTES",
  "Thank you": "Thank you",
  "FOR QUESTIONS OR FOLLOW-UP": "CTAS SMS DESKTOP",
  "[PRESENTER NAME]\n[POSITION / OFFICE]": "[PRESENTER NAME]\n[POSITION / OFFICE]",
  "[EMAIL ADDRESS]\n[WEBSITE OR CONTACT NUMBER]": "[EMAIL ADDRESS]\n[CONTACT NUMBER / WEBSITE]",
  "AGENCY LOGO\nPLACEHOLDER": "AGENCY LOGO\nPLACEHOLDER",
};

const presentation = await PresentationFile.importPptx(await FileBlob.load(source));
const inspected = await presentation.inspect({ kind: "textbox", maxChars: 100000 });
for (const line of inspected.ndjson.trim().split("\n")) {
  const item = JSON.parse(line);
  if (Object.hasOwn(replace, item.text)) {
    presentation.resolve(item.id).text = replace[item.text];
  }
}
for (const slide of presentation.slides.items) {
  for (const shape of slide.shapes.items) {
    try {
      if (shape.text?.text === "[AGENCY / OFFICE NAME]") shape.text = "[AGENCY / OFFICE]";
      if (shape.text?.text === "[MONTH YEAR]") shape.text = "[PRESENTATION DATE]";
    } catch {}
  }
}

await fs.mkdir(path.dirname(candidate), { recursive: true });
await fs.mkdir(path.dirname(final), { recursive: true });
await fs.mkdir(path.dirname(deliverable), { recursive: true });
await (await PresentationFile.exportPptx(presentation)).save(candidate);
const { finalizePresentation } = await import(pathToFileURL(path.join(skillDir, "container_tools", "artifact_tool_utils.mjs")).href);
await finalizePresentation({
  explicitTotalSlideCount: 14,
  requiredNativeChartOwnerSlides: [],
  requiredNativeTableOwnerSlides: [],
  workspaceDir: validationWorkspace,
  candidatePath: candidate,
  finalPath: final,
  pythonExecutable: python,
  integrityValidatorPath: path.join(skillDir, "container_tools", "inspect_presentation_package_integrity.py"),
  layoutValidatorPath: path.join(skillDir, "container_tools", "inspect_presentation_layout_geometry.py"),
  layoutArgs: ["--expected-slide-size-emu", "12192000,6858000", "--validate-heading-fit"],
  fontPolicy: { basis: "design", families: ["Aptos", "Aptos Display"] },
  verifyArtifactToolImport: true,
  receiptPath: path.join(validationWorkspace, "SMS_DESKTOP_Operational_Briefing.validation.json"),
});
await fs.copyFile(final, deliverable);
console.log(deliverable);
