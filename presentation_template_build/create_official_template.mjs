import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { Presentation, PresentationFile } from "file:///C:/Users/dandy/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs";

const workspaceDir = "C:\\Users\\dandy\\OneDrive\\CTAS\\sms_desktop";
const skillDir = "C:\\Users\\dandy\\.codex\\plugins\\cache\\openai-primary-runtime\\presentations\\26.1015.12040\\skills\\presentations";
const runtimePython = "C:\\Users\\dandy\\.cache\\codex-runtimes\\codex-primary-runtime\\dependencies\\python\\python.exe";
const buildDir = path.join(workspaceDir, "presentation_template_build");
const previewDir = path.join(buildDir, "previews");
const validationWorkspace = "C:\\Users\\dandy\\AppData\\Local\\Temp\\codex_presentation_validation";
const stagingDir = path.join(validationWorkspace, ".codex-finalizer");
const finalPath = path.join(validationWorkspace, "finalized", "Official_Government_Online_Presentation_Template_v5.pptx");
const deliverablePath = path.join(workspaceDir, "presentation_template_output", "Official_Government_Online_Presentation_Template.pptx");

const COLOR = {
  navy: "#0B1F3A",
  navy2: "#173A63",
  blue: "#2D6698",
  teal: "#2F7C7C",
  gold: "#B58A38",
  ink: "#15243B",
  muted: "#5D7086",
  light: "#F3F6F9",
  line: "#D6E0E9",
  white: "#FFFFFF",
  paleBlue: "#EAF2F8",
};

const presentation = Presentation.create({
  slideSize: { width: 1280, height: 720 },
});

presentation.theme.defaultFont = "Aptos";
presentation.theme.colorScheme = {
  name: "Official Online Presentation",
  themeColors: {
    accent1: COLOR.navy,
    accent2: COLOR.blue,
    accent3: COLOR.teal,
    accent4: COLOR.gold,
    accent5: "#7D8FA3",
    accent6: "#B9C8D6",
    bg1: COLOR.white,
    bg2: COLOR.light,
    tx1: COLOR.ink,
    tx2: COLOR.muted,
    dk1: COLOR.navy,
    lt1: COLOR.white,
    dk2: COLOR.ink,
    lt2: COLOR.light,
    hlink: COLOR.blue,
    folHlink: COLOR.teal,
  },
};

function addShape(slide, geometry, position, fill = "none", line = { style: "solid", fill: "none", width: 0 }) {
  return slide.shapes.add({ geometry, position, fill, line });
}

function addText(slide, text, position, style = {}) {
  const shape = slide.shapes.add({
    geometry: "textbox",
    position,
    fill: "none",
    line: { style: "solid", fill: "none", width: 0 },
  });
  shape.text = text;
  shape.text.style = {
    fontSize: 18,
    color: COLOR.ink,
    typeface: "Aptos",
    marginLeft: 0,
    marginRight: 0,
    marginTop: 0,
    marginBottom: 0,
    ...style,
  };
  return shape;
}

function addRule(slide, left, top, width, color = COLOR.line, height = 1) {
  return addShape(slide, "rect", { left, top, width, height }, color, { style: "solid", fill: color, width: 0 });
}

function addLogoPlaceholder(slide, left = 1080, top = 50, width = 128, height = 46, dark = false) {
  const lineColor = dark ? "#88A3C1" : COLOR.line;
  addShape(slide, "rect", { left, top, width, height }, "none", { style: "solid", fill: lineColor, width: 1 });
  addText(slide, "AGENCY LOGO", { left: left + 10, top: top + 15, width: width - 20, height: 16 }, {
    fontSize: 9, bold: true, color: dark ? COLOR.white : COLOR.muted, alignment: "center",
  });
}

function addFooter(slide, number, dark = false) {
  const color = dark ? "#B8C9DB" : COLOR.muted;
  const rule = dark ? "#385575" : COLOR.line;
  addRule(slide, 72, 677, 1136, rule);
  addText(slide, "[AGENCY / OFFICE NAME]", { left: 72, top: 690, width: 300, height: 15 }, {
    fontSize: 9, bold: true, color,
  });
  addText(slide, "[MONTH YEAR]", { left: 855, top: 690, width: 210, height: 15 }, {
    fontSize: 9, color, alignment: "right",
  });
  addText(slide, String(number).padStart(2, "0"), { left: 1140, top: 688, width: 68, height: 16 }, {
    fontSize: 10, bold: true, color, alignment: "right",
  });
}

function createSlide() {
  const slide = presentation.slides.add();
  slide.background.fill = COLOR.white;
  return slide;
}

function setTitle(slide, title, dark = false) {
  return addText(slide, title, { left: 72, top: 72, width: 870, height: 40 }, {
    fontSize: 30,
    bold: true,
    color: dark ? COLOR.white : COLOR.navy,
    typeface: "Aptos Display",
  });
}

function addHeader(slide, title, section, number) {
  setTitle(slide, title);
  addText(slide, section.toUpperCase(), { left: 72, top: 32, width: 300, height: 15 }, {
    fontSize: 9, bold: true, color: COLOR.blue, characterSpacing: 1,
  });
  addLogoPlaceholder(slide);
  addRule(slide, 72, 122, 1136, COLOR.line);
  addFooter(slide, number);
}

function addPhotoPlaceholder(slide, left, top, width, height) {
  addShape(slide, "rect", { left, top, width, height }, COLOR.light, { style: "solid", fill: COLOR.line, width: 1 });
  addRule(slide, left + 30, top + 54, width - 60, 2, COLOR.line, 2);
  addText(slide, "PHOTO PLACEHOLDER", { left: left + 22, top: top + height / 2 - 18, width: width - 44, height: 20 }, {
    fontSize: 14, bold: true, color: COLOR.muted, alignment: "center", characterSpacing: 1,
  });
  addText(slide, "Replace with an approved high-resolution image", { left: left + 22, top: top + height / 2 + 10, width: width - 44, height: 18 }, {
    fontSize: 11, color: COLOR.muted, alignment: "center",
  });
}

function addCallout(slide, label, left, top, color = COLOR.blue) {
  addShape(slide, "ellipse", { left, top, width: 18, height: 18 }, color, { style: "solid", fill: COLOR.white, width: 2 });
  addText(slide, label, { left: left + 25, top: top - 1, width: 150, height: 20 }, { fontSize: 11, bold: true, color: COLOR.navy });
}

function addStep(slide, label, note, left, top, width, color) {
  addShape(slide, "roundRect", { left, top, width, height: 90 }, COLOR.light, { style: "solid", fill: COLOR.line, width: 1 });
  addShape(slide, "rect", { left, top, width: 8, height: 90 }, color, { style: "solid", fill: color, width: 0 });
  addText(slide, label, { left: left + 22, top: top + 20, width: width - 34, height: 24 }, { fontSize: 15, bold: true, color: COLOR.navy });
  addText(slide, note, { left: left + 22, top: top + 49, width: width - 34, height: 24 }, { fontSize: 10, color: COLOR.muted });
}

// 1. Title slide
{
  const slide = createSlide();
  slide.background.fill = COLOR.navy;
  addText(slide, "[PRESENTATION TITLE]", { left: 72, top: 128, width: 600, height: 154 }, { fontSize: 42, bold: true, color: COLOR.white, typeface: "Aptos Display" });
  addText(slide, "OFFICIAL ONLINE PRESENTATION TEMPLATE", { left: 72, top: 82, width: 480, height: 18 }, { fontSize: 11, bold: true, color: "#B8C9DB", characterSpacing: 1 });
  addText(slide, "Government • Technical • Scientific", { left: 72, top: 298, width: 500, height: 28 }, { fontSize: 19, color: "#D7E3EF" });
  addRule(slide, 72, 344, 188, COLOR.blue, 4);
  addText(slide, "[PRESENTER NAME]\n[POSITION / OFFICE]\n[AGENCY NAME]", { left: 72, top: 384, width: 410, height: 92 }, { fontSize: 16, color: COLOR.white });
  addText(slide, "[MONTH DAY, YEAR]", { left: 72, top: 508, width: 360, height: 20 }, { fontSize: 12, color: "#B8C9DB" });
  addShape(slide, "rect", { left: 800, top: 0, width: 480, height: 720 }, COLOR.white, { style: "solid", fill: COLOR.white, width: 0 });
  addText(slide, "OFFICIAL BRIEFING", { left: 864, top: 160, width: 300, height: 20 }, { fontSize: 11, bold: true, color: COLOR.blue, characterSpacing: 1, alignment: "center" });
  addLogoPlaceholder(slide, 900, 230, 180, 150, false);
  addText(slide, "Institutional logo\nplaceholder", { left: 870, top: 405, width: 240, height: 48 }, { fontSize: 13, color: COLOR.muted, alignment: "center" });
  addRule(slide, 864, 516, 320, COLOR.line);
  addText(slide, "16:9 | Optimized for Zoom, Teams, and Meet", { left: 864, top: 538, width: 320, height: 24 }, { fontSize: 11, color: COLOR.muted, alignment: "center" });
  addFooter(slide, 1, true);
}

// 2. Section divider
{
  const slide = createSlide();
  slide.background.fill = COLOR.navy;
  setTitle(slide, "01  |  CONTEXT & PURPOSE", true);
  addText(slide, "SECTION DIVIDER", { left: 72, top: 32, width: 260, height: 15 }, { fontSize: 9, bold: true, color: "#B8C9DB", characterSpacing: 1 });
  addShape(slide, "rect", { left: 72, top: 172, width: 10, height: 262 }, COLOR.blue, { style: "solid", fill: COLOR.blue, width: 0 });
  addText(slide, "Use this slide to introduce a major topic or phase of the presentation.", { left: 110, top: 180, width: 670, height: 60 }, { fontSize: 23, color: COLOR.white });
  addText(slide, "Keep section dividers concise so the audience can quickly reorient during an online briefing.", { left: 110, top: 278, width: 570, height: 48 }, { fontSize: 15, color: "#C7D5E4" });
  addText(slide, "[OPTIONAL SECTION CONTEXT]", { left: 110, top: 386, width: 430, height: 18 }, { fontSize: 10, bold: true, color: "#8FAEC8", characterSpacing: 1 });
  addLogoPlaceholder(slide, 1080, 50, 128, 46, true);
  addFooter(slide, 2, true);
}

// 3. Agenda
{
  const slide = createSlide();
  addHeader(slide, "Agenda / Outline", "Presentation structure", 3);
  const agenda = [
    ["01", "Context and purpose", "Why this work matters"],
    ["02", "Current situation", "Evidence and observations"],
    ["03", "Proposed approach", "Methods and implementation"],
    ["04", "Findings and decisions", "Key implications"],
    ["05", "Next steps", "Actions and milestones"],
  ];
  agenda.forEach(([number, heading, detail], index) => {
    const top = 164 + index * 76;
    addText(slide, number, { left: 92, top, width: 54, height: 34 }, { fontSize: 22, bold: true, color: COLOR.blue });
    addText(slide, heading, { left: 172, top: top + 1, width: 330, height: 24 }, { fontSize: 17, bold: true, color: COLOR.navy });
    addText(slide, detail, { left: 172, top: top + 28, width: 330, height: 18 }, { fontSize: 12, color: COLOR.muted });
    addRule(slide, 172, top + 60, 420, COLOR.line);
  });
  addShape(slide, "rect", { left: 714, top: 166, width: 404, height: 344 }, COLOR.light, { style: "solid", fill: COLOR.line, width: 1 });
  addText(slide, "ONLINE DELIVERY TIP", { left: 752, top: 207, width: 260, height: 16 }, { fontSize: 10, bold: true, color: COLOR.blue, characterSpacing: 1 });
  addText(slide, "Use five topics or fewer for a clear, audience-friendly flow.", { left: 752, top: 251, width: 288, height: 62 }, { fontSize: 23, bold: true, color: COLOR.navy });
  addText(slide, "Keep this slide visible for about 30 seconds before proceeding.", { left: 752, top: 362, width: 270, height: 42 }, { fontSize: 13, color: COLOR.muted });
}

// 4. Text and key points
{
  const slide = createSlide();
  addHeader(slide, "Situation Overview", "Text and key points", 4);
  addText(slide, "A focused lead statement gives the audience context before detailed discussion.", { left: 72, top: 158, width: 790, height: 42 }, { fontSize: 21, color: COLOR.navy });
  const points = [
    ["Current condition", "Describe the present operating environment with one concise, evidence-based point."],
    ["Priority issue", "State the main risk, opportunity, or decision that requires attention."],
    ["Operational implication", "Explain what the finding means for teams, services, or stakeholders."],
  ];
  points.forEach(([heading, detail], index) => {
    const top = 246 + index * 95;
    addShape(slide, "rect", { left: 72, top: top + 6, width: 9, height: 52 }, index === 1 ? COLOR.teal : COLOR.blue, { style: "solid", fill: "none", width: 0 });
    addText(slide, heading, { left: 104, top, width: 290, height: 24 }, { fontSize: 16, bold: true, color: COLOR.navy });
    addText(slide, detail, { left: 104, top: top + 29, width: 716, height: 38 }, { fontSize: 13, color: COLOR.muted });
  });
  addShape(slide, "rect", { left: 916, top: 154, width: 236, height: 346 }, COLOR.paleBlue, { style: "solid", fill: COLOR.line, width: 1 });
  addText(slide, "PRESENTER NOTE", { left: 946, top: 192, width: 180, height: 16 }, { fontSize: 10, bold: true, color: COLOR.blue, characterSpacing: 1 });
  addText(slide, "Use the right side for a definition, source note, or supporting message.", { left: 946, top: 235, width: 166, height: 130 }, { fontSize: 17, bold: true, color: COLOR.navy });
  addText(slide, "Keep on-screen text brief; expand verbally.", { left: 946, top: 415, width: 166, height: 40 }, { fontSize: 12, color: COLOR.muted });
}

// 5. Image and caption
{
  const slide = createSlide();
  addHeader(slide, "Field Observation", "Image and caption", 5);
  addPhotoPlaceholder(slide, 72, 156, 662, 390);
  addText(slide, "Figure 1. Replace this caption with a factual description of the approved image, location, activity, and date.", { left: 72, top: 566, width: 662, height: 38 }, { fontSize: 11, color: COLOR.muted, italic: true });
  addText(slide, "WHAT THE IMAGE SHOWS", { left: 802, top: 169, width: 280, height: 16 }, { fontSize: 10, bold: true, color: COLOR.blue, characterSpacing: 1 });
  addText(slide, "Use one strong visual with a direct, concise interpretation.", { left: 802, top: 212, width: 320, height: 84 }, { fontSize: 25, bold: true, color: COLOR.navy });
  addRule(slide, 802, 331, 286, COLOR.line);
  addText(slide, "Suggested content\n• What is happening\n• Why it matters\n• Source / credit / date", { left: 802, top: 359, width: 286, height: 108 }, { fontSize: 14, color: COLOR.muted });
  addText(slide, "Avoid screenshots with tiny labels; crop photographs intentionally for shared screens.", { left: 802, top: 505, width: 300, height: 42 }, { fontSize: 12, color: COLOR.teal, bold: true });
}

// 6. Data and statistics
{
  const slide = createSlide();
  addHeader(slide, "Data and Statistics", "Editable chart and numerical highlights", 6);
  addText(slide, "SAMPLE INDICATOR", { left: 72, top: 168, width: 250, height: 16 }, { fontSize: 10, bold: true, color: COLOR.blue, characterSpacing: 1 });
  addText(slide, "82%", { left: 72, top: 204, width: 270, height: 80 }, { fontSize: 56, bold: true, color: COLOR.navy });
  addText(slide, "of target activities completed within the reporting period", { left: 72, top: 291, width: 268, height: 52 }, { fontSize: 16, color: COLOR.muted });
  addRule(slide, 72, 379, 268, COLOR.line);
  addText(slide, "+14 pts", { left: 72, top: 408, width: 130, height: 38 }, { fontSize: 26, bold: true, color: COLOR.teal });
  addText(slide, "compared with the previous period", { left: 72, top: 452, width: 238, height: 34 }, { fontSize: 12, color: COLOR.muted });
  addShape(slide, "rect", { left: 406, top: 157, width: 726, height: 376 }, COLOR.white, { style: "solid", fill: COLOR.line, width: 1 });
  addText(slide, "Quarterly completion rate", { left: 440, top: 184, width: 320, height: 24 }, { fontSize: 16, bold: true, color: COLOR.navy });
  const chartValues = [["Q1", 61], ["Q2", 68], ["Q3", 75], ["Q4", 82]];
  addShape(slide, "rect", { left: 522, top: 232, width: 1, height: 220 }, COLOR.line, { style: "solid", fill: COLOR.line, width: 0 });
  [20, 40, 60, 80, 100].forEach((value, index) => {
    const left = 522 + index * 108;
    addShape(slide, "rect", { left, top: 232, width: 1, height: 220 }, COLOR.line, { style: "solid", fill: COLOR.line, width: 0 });
    addText(slide, `${value}%`, { left: left - 12, top: 459, width: 36, height: 14 }, { fontSize: 9, color: COLOR.muted, alignment: "center" });
  });
  chartValues.forEach(([quarter, value], index) => {
    const top = 248 + index * 47;
    addText(slide, quarter, { left: 442, top: top + 4, width: 54, height: 18 }, { fontSize: 12, bold: true, color: COLOR.navy });
    addShape(slide, "rect", { left: 523, top, width: value * 5.4, height: 27 }, index === 3 ? COLOR.teal : COLOR.blue, { style: "solid", fill: "none", width: 0 });
    addText(slide, `${value}%`, { left: 530 + value * 5.4, top: top + 4, width: 45, height: 18 }, { fontSize: 11, bold: true, color: COLOR.navy });
  });
  addText(slide, "Editable shape chart — update the bars, labels, and values directly in PowerPoint.", { left: 438, top: 497, width: 630, height: 18 }, { fontSize: 10, color: COLOR.muted, italic: true });
}

// 7. Technical diagram
{
  const slide = createSlide();
  addHeader(slide, "Technical Workflow", "System architecture and process", 7);
  addText(slide, "Use this layout for a clear end-to-end system, process, or governance workflow.", { left: 72, top: 158, width: 760, height: 28 }, { fontSize: 18, color: COLOR.muted });
  const lefts = [72, 344, 616, 888];
  const steps = [
    ["1. Data source", "Validated inputs", COLOR.blue],
    ["2. Analysis", "Rules and assessment", COLOR.teal],
    ["3. Decision support", "Review and approval", COLOR.gold],
    ["4. Action", "Implementation and feedback", COLOR.navy2],
  ];
  steps.forEach(([heading, note, color], index) => {
    addStep(slide, heading, note, lefts[index], 274, 220, color);
    if (index < steps.length - 1) {
      addRule(slide, lefts[index] + 220, 318, 42, COLOR.blue, 2);
      addShape(slide, "chevron", { left: lefts[index] + 254, top: 308, width: 18, height: 20 }, COLOR.blue, { style: "solid", fill: COLOR.blue, width: 0 });
    }
  });
  addText(slide, "INPUT", { left: 72, top: 236, width: 120, height: 16 }, { fontSize: 10, bold: true, color: COLOR.blue, characterSpacing: 1 });
  addText(slide, "PROCESS", { left: 344, top: 236, width: 120, height: 16 }, { fontSize: 10, bold: true, color: COLOR.teal, characterSpacing: 1 });
  addText(slide, "GOVERNANCE", { left: 616, top: 236, width: 150, height: 16 }, { fontSize: 10, bold: true, color: COLOR.gold, characterSpacing: 1 });
  addText(slide, "OUTCOME", { left: 888, top: 236, width: 150, height: 16 }, { fontSize: 10, bold: true, color: COLOR.navy2, characterSpacing: 1 });
  addShape(slide, "rect", { left: 72, top: 453, width: 1036, height: 84 }, COLOR.paleBlue, { style: "solid", fill: COLOR.line, width: 1 });
  addText(slide, "Governance note", { left: 100, top: 478, width: 170, height: 20 }, { fontSize: 13, bold: true, color: COLOR.navy });
  addText(slide, "Add the policy owner, decision criteria, or escalation point that applies across every step.", { left: 294, top: 477, width: 738, height: 30 }, { fontSize: 14, color: COLOR.muted });
}

// 8. Map and location
{
  const slide = createSlide();
  addHeader(slide, "Map and Location", "Geographic context and callouts", 8);
  addShape(slide, "rect", { left: 72, top: 156, width: 718, height: 396 }, COLOR.light, { style: "solid", fill: COLOR.line, width: 1 });
  addText(slide, "MAP PLACEHOLDER", { left: 294, top: 314, width: 280, height: 26 }, { fontSize: 17, bold: true, color: COLOR.muted, alignment: "center", characterSpacing: 1 });
  addText(slide, "Insert a clean, approved map image or an editable geographic illustration.", { left: 204, top: 349, width: 460, height: 22 }, { fontSize: 12, color: COLOR.muted, alignment: "center" });
  addCallout(slide, "Site A", 212, 236, COLOR.blue);
  addCallout(slide, "Site B", 510, 300, COLOR.teal);
  addCallout(slide, "Site C", 364, 442, COLOR.gold);
  addText(slide, "LOCATION SUMMARY", { left: 866, top: 171, width: 230, height: 16 }, { fontSize: 10, bold: true, color: COLOR.blue, characterSpacing: 1 });
  addText(slide, "Use labelled callouts to explain geographic relevance.", { left: 866, top: 216, width: 270, height: 62 }, { fontSize: 22, bold: true, color: COLOR.navy });
  const locations = [
    ["Site A", "Primary area of operation"],
    ["Site B", "Priority service location"],
    ["Site C", "Monitoring or partner site"],
  ];
  locations.forEach(([site, detail], index) => {
    const top = 327 + index * 62;
    addText(slide, site, { left: 866, top, width: 90, height: 20 }, { fontSize: 13, bold: true, color: index === 1 ? COLOR.teal : COLOR.navy });
    addText(slide, detail, { left: 866, top: top + 21, width: 235, height: 18 }, { fontSize: 11, color: COLOR.muted });
  });
}

// 9. Two-column comparison
{
  const slide = createSlide();
  addHeader(slide, "Two-Column Comparison", "Current versus proposed approach", 9);
  addText(slide, "CURRENT APPROACH", { left: 72, top: 165, width: 420, height: 18 }, { fontSize: 11, bold: true, color: COLOR.blue, characterSpacing: 1 });
  addText(slide, "PROPOSED APPROACH", { left: 672, top: 165, width: 420, height: 18 }, { fontSize: 11, bold: true, color: COLOR.teal, characterSpacing: 1 });
  addRule(slide, 610, 156, 1, COLOR.line, 375);
  const rows = [
    ["Information flow", "Periodic and manual", "Timely and standardized"],
    ["Decision support", "Fragmented evidence", "Integrated analysis"],
    ["Accountability", "Informal tracking", "Defined owners and milestones"],
  ];
  rows.forEach(([label, current, proposed], index) => {
    const top = 222 + index * 103;
    addText(slide, label, { left: 72, top, width: 180, height: 20 }, { fontSize: 14, bold: true, color: COLOR.navy });
    addText(slide, current, { left: 72, top: top + 31, width: 400, height: 24 }, { fontSize: 14, color: COLOR.muted });
    addText(slide, proposed, { left: 672, top: top + 31, width: 400, height: 24 }, { fontSize: 14, color: COLOR.navy });
    addRule(slide, 72, top + 74, 420, COLOR.line);
    addRule(slide, 672, top + 74, 420, COLOR.line);
  });
  addText(slide, "Use concise, parallel phrasing so audiences can compare each row at a glance.", { left: 72, top: 571, width: 780, height: 22 }, { fontSize: 12, color: COLOR.teal, bold: true });
}

// 10. Timeline
{
  const slide = createSlide();
  addHeader(slide, " Timeline and Milestones", "Project progress and important dates", 10);
  addText(slide, "SAMPLE IMPLEMENTATION ROADMAP", { left: 72, top: 165, width: 420, height: 16 }, { fontSize: 10, bold: true, color: COLOR.blue, characterSpacing: 1 });
  addRule(slide, 126, 345, 954, COLOR.line, 4);
  const milestones = [
    ["Q1", "Planning", "Scope confirmed", COLOR.blue],
    ["Q2", "Pilot", "Initial deployment", COLOR.teal],
    ["Q3", "Review", "Results validated", COLOR.gold],
    ["Q4", "Scale", "Expansion decision", COLOR.navy2],
  ];
  milestones.forEach(([quarter, title, detail, color], index) => {
    const left = 132 + index * 304;
    addShape(slide, "ellipse", { left, top: 325, width: 44, height: 44 }, color, { style: "solid", fill: COLOR.white, width: 3 });
    addText(slide, quarter, { left: left + 1, top: 337, width: 42, height: 16 }, { fontSize: 11, bold: true, color: COLOR.white, alignment: "center" });
    addText(slide, title, { left: left - 12, top: 256, width: 160, height: 24 }, { fontSize: 16, bold: true, color: COLOR.navy });
    addText(slide, detail, { left: left - 12, top: 283, width: 176, height: 34 }, { fontSize: 12, color: COLOR.muted });
    addText(slide, "[DATE / OWNER]", { left: left - 12, top: 394, width: 178, height: 18 }, { fontSize: 10, bold: true, color, });
    addText(slide, "Add a short milestone description or decision point.", { left: left - 12, top: 422, width: 180, height: 42 }, { fontSize: 11, color: COLOR.muted });
  });
}

// 11. Key findings and recommendations
{
  const slide = createSlide();
  addHeader(slide, "Key Findings / Recommendations", "Priority messages for decision-makers", 11);
  addText(slide, "Lead with the two most important conclusions, then link them to practical next actions.", { left: 72, top: 157, width: 870, height: 28 }, { fontSize: 18, color: COLOR.muted });
  const findings = [
    ["Finding 01", "A consistent process improves visibility and reduces avoidable delays.", COLOR.blue],
    ["Finding 02", "Clear ownership is required to turn data into timely action.", COLOR.teal],
  ];
  findings.forEach(([label, body, color], index) => {
    const left = 72 + index * 548;
    addShape(slide, "rect", { left, top: 230, width: 500, height: 150 }, COLOR.light, { style: "solid", fill: COLOR.line, width: 1 });
    addShape(slide, "rect", { left, top: 230, width: 500, height: 8 }, color, { style: "solid", fill: color, width: 0 });
    addText(slide, label.toUpperCase(), { left: left + 28, top: 262, width: 180, height: 16 }, { fontSize: 10, bold: true, color, characterSpacing: 1 });
    addText(slide, body, { left: left + 28, top: 300, width: 430, height: 56 }, { fontSize: 19, bold: true, color: COLOR.navy });
  });
  addText(slide, "RECOMMENDED ACTIONS", { left: 72, top: 440, width: 260, height: 16 }, { fontSize: 10, bold: true, color: COLOR.blue, characterSpacing: 1 });
  const actions = ["Confirm accountable owners and deadlines.", "Prioritize a pilot with measurable success criteria.", "Review progress at a defined governance checkpoint."];
  actions.forEach((action, index) => {
    const left = 72 + index * 360;
    addText(slide, `0${index + 1}`, { left, top: 480, width: 38, height: 25 }, { fontSize: 18, bold: true, color: COLOR.blue });
    addText(slide, action, { left: left + 48, top: 480, width: 278, height: 44 }, { fontSize: 13, color: COLOR.muted });
  });
}

// 12. Summary
{
  const slide = createSlide();
  addHeader(slide, "Summary / Key Takeaways", "Close with what the audience should remember", 12);
  addText(slide, "Three messages for the audience", { left: 72, top: 160, width: 520, height: 38 }, { fontSize: 25, bold: true, color: COLOR.navy });
  const takeaways = [
    ["01", "Purpose", "State the priority outcome or public value the work supports."],
    ["02", "Evidence", "Summarize the strongest finding, result, or decision input."],
    ["03", "Action", "End with the exact next step, owner, or decision required."],
  ];
  takeaways.forEach(([number, heading, body], index) => {
    const top = 252 + index * 100;
    addText(slide, number, { left: 72, top, width: 72, height: 46 }, { fontSize: 33, bold: true, color: index === 1 ? COLOR.teal : COLOR.blue });
    addText(slide, heading, { left: 178, top: top + 1, width: 190, height: 24 }, { fontSize: 17, bold: true, color: COLOR.navy });
    addText(slide, body, { left: 178, top: top + 29, width: 700, height: 34 }, { fontSize: 14, color: COLOR.muted });
    addRule(slide, 178, top + 78, 778, COLOR.line);
  });
  addShape(slide, "rect", { left: 982, top: 230, width: 156, height: 254 }, COLOR.paleBlue, { style: "solid", fill: COLOR.line, width: 1 });
  addText(slide, "FINAL\nMESSAGE", { left: 1002, top: 265, width: 116, height: 48 }, { fontSize: 12, bold: true, color: COLOR.blue, alignment: "center", characterSpacing: 1 });
  addText(slide, "Keep the final slide clear enough to remain on screen during discussion.", { left: 1000, top: 346, width: 120, height: 78 }, { fontSize: 14, bold: true, color: COLOR.navy, alignment: "center" });
}

// 13. Questions and answers
{
  const slide = createSlide();
  slide.background.fill = COLOR.light;
  setTitle(slide, "Questions & Answers");
  addText(slide, "DISCUSSION", { left: 72, top: 32, width: 220, height: 15 }, { fontSize: 9, bold: true, color: COLOR.blue, characterSpacing: 1 });
  addLogoPlaceholder(slide);
  addRule(slide, 72, 122, 1136, COLOR.line);
  addText(slide, "Questions", { left: 72, top: 204, width: 465, height: 80 }, { fontSize: 52, bold: true, color: COLOR.navy, typeface: "Aptos Display" });
  addText(slide, "Invite discussion, clarification, and decision points.", { left: 72, top: 302, width: 510, height: 30 }, { fontSize: 20, color: COLOR.muted });
  addRule(slide, 72, 380, 210, COLOR.blue, 4);
  addText(slide, "Optional prompt", { left: 72, top: 425, width: 190, height: 18 }, { fontSize: 11, bold: true, color: COLOR.blue, characterSpacing: 1 });
  addText(slide, "What input or decision is needed from participants?", { left: 72, top: 458, width: 440, height: 42 }, { fontSize: 17, color: COLOR.navy });
  addShape(slide, "rect", { left: 778, top: 186, width: 320, height: 306 }, COLOR.white, { style: "solid", fill: COLOR.line, width: 1 });
  addText(slide, "DISCUSSION NOTES", { left: 808, top: 222, width: 258, height: 16 }, { fontSize: 10, bold: true, color: COLOR.blue, alignment: "center", characterSpacing: 1 });
  addRule(slide, 814, 282, 244, COLOR.line);
  addRule(slide, 814, 342, 244, COLOR.line);
  addRule(slide, 814, 402, 244, COLOR.line);
  addFooter(slide, 13);
}

// 14. Closing
{
  const slide = createSlide();
  slide.background.fill = COLOR.navy;
  addText(slide, "Thank you", { left: 72, top: 128, width: 600, height: 154 }, { fontSize: 50, bold: true, color: COLOR.white, typeface: "Aptos Display" });
  addText(slide, "FOR QUESTIONS OR FOLLOW-UP", { left: 72, top: 90, width: 420, height: 18 }, { fontSize: 10, bold: true, color: "#B8C9DB", characterSpacing: 1 });
  addText(slide, "[PRESENTER NAME]\n[POSITION / OFFICE]", { left: 72, top: 317, width: 420, height: 68 }, { fontSize: 18, color: COLOR.white });
  addText(slide, "[EMAIL ADDRESS]\n[WEBSITE OR CONTACT NUMBER]", { left: 72, top: 425, width: 440, height: 58 }, { fontSize: 14, color: "#C7D5E4" });
  addRule(slide, 72, 540, 350, COLOR.blue, 4);
  addText(slide, "[AGENCY NAME]", { left: 72, top: 568, width: 350, height: 18 }, { fontSize: 12, bold: true, color: COLOR.white });
  addShape(slide, "rect", { left: 824, top: 124, width: 320, height: 320 }, "none", { style: "solid", fill: "#587493", width: 1 });
  addText(slide, "AGENCY LOGO\nPLACEHOLDER", { left: 874, top: 252, width: 220, height: 48 }, { fontSize: 15, bold: true, color: "#C7D5E4", alignment: "center" });
  addText(slide, "Replace with approved institutional logo", { left: 852, top: 478, width: 264, height: 20 }, { fontSize: 11, color: "#B8C9DB", alignment: "center" });
  addFooter(slide, 14, true);
}

async function main() {
  await fs.mkdir(previewDir, { recursive: true });
  await fs.mkdir(stagingDir, { recursive: true });
  await fs.mkdir(path.dirname(finalPath), { recursive: true });
  await fs.mkdir(path.dirname(deliverablePath), { recursive: true });

  for (const [index, slide] of presentation.slides.items.entries()) {
    const png = await presentation.export({ slide, format: "png", scale: 1 });
    await fs.writeFile(path.join(previewDir, `slide-${String(index + 1).padStart(2, "0")}.png`), Buffer.from(await png.arrayBuffer()));
  }

  const candidatePath = path.join(stagingDir, "candidate.pptx");
  await (await PresentationFile.exportPptx(presentation)).save(candidatePath);

  const { finalizePresentation } = await import(pathToFileURL(path.join(skillDir, "container_tools", "artifact_tool_utils.mjs")).href);
  const result = await finalizePresentation({
    explicitTotalSlideCount: 14,
    requiredNativeChartOwnerSlides: [],
    requiredNativeTableOwnerSlides: [],
    workspaceDir: validationWorkspace,
    candidatePath,
    finalPath,
    pythonExecutable: runtimePython,
    integrityValidatorPath: path.join(skillDir, "container_tools", "inspect_presentation_package_integrity.py"),
    layoutValidatorPath: path.join(skillDir, "container_tools", "inspect_presentation_layout_geometry.py"),
    layoutArgs: ["--expected-slide-size-emu", "12192000,6858000", "--validate-heading-fit"],
    fontPolicy: { basis: "design", families: ["Aptos", "Aptos Display"] },
    verifyArtifactToolImport: true,
    receiptPath: path.join(stagingDir, "Official_Government_Online_Presentation_Template_v5.validation.json"),
  });
  await fs.copyFile(finalPath, deliverablePath);
  console.log(JSON.stringify({ deliverablePath, validation: result }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
