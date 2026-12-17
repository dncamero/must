from __future__ import annotations

from pathlib import Path
from datetime import datetime

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "documentation"
OUT.mkdir(exist_ok=True)

LOGO = ROOT / "assets" / "dost-phivolcs-logo.svg"
APP_ICON = ROOT / "assets" / "app-icon.png"
TEMP = Path.home() / "AppData" / "Local" / "Temp"

SCREENSHOTS = {
    "dashboard": TEMP / "codex-clipboard-8c3a4c6c-1ec4-4a94-87c0-f163f9dcbecf.png",
    "activate": OUT / "current_activate_ctas.png",
    "map": TEMP / "codex-clipboard-fdb06a62-4131-4ed2-9753-be700eed8715.png",
    "inbox": TEMP / "codex-clipboard-c03dbdd2-7f18-41e0-942d-83032d63bd21.png",
}

BLUE = RGBColor(31, 95, 159)
DARK = RGBColor(11, 37, 69)
MUTED = RGBColor(86, 101, 120)
LIGHT_BLUE = "E8EEF5"
LIGHT_GRAY = "F2F4F7"
BORDER = "CBD5E1"


def set_cell_shading(cell, fill: str) -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = tc_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        tc_pr.append(shd)
    shd.set(qn("w:fill"), fill)


def set_cell_borders(cell, color: str = BORDER, size: str = "6") -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    borders = tc_pr.first_child_found_in("w:tcBorders")
    if borders is None:
        borders = OxmlElement("w:tcBorders")
        tc_pr.append(borders)
    for edge in ("top", "left", "bottom", "right"):
        tag = f"w:{edge}"
        element = borders.find(qn(tag))
        if element is None:
            element = OxmlElement(tag)
            borders.append(element)
        element.set(qn("w:val"), "single")
        element.set(qn("w:sz"), size)
        element.set(qn("w:space"), "0")
        element.set(qn("w:color"), color)


def set_cell_margins(cell, top=80, start=120, bottom=80, end=120) -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    tc_mar = tc_pr.first_child_found_in("w:tcMar")
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for m, v in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        node = tc_mar.find(qn(f"w:{m}"))
        if node is None:
            node = OxmlElement(f"w:{m}")
            tc_mar.append(node)
        node.set(qn("w:w"), str(v))
        node.set(qn("w:type"), "dxa")


def set_table_width(table, widths):
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    for row in table.rows:
        for idx, width in enumerate(widths):
            cell = row.cells[idx]
            cell.width = Inches(width)
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            set_cell_margins(cell)
            set_cell_borders(cell)


def style_table_header(row):
    for cell in row.cells:
        set_cell_shading(cell, LIGHT_BLUE)
        for paragraph in cell.paragraphs:
            for run in paragraph.runs:
                run.font.bold = True
                run.font.color.rgb = DARK
            paragraph.paragraph_format.space_after = Pt(0)


def setup_document(doc: Document, title: str) -> None:
    section = doc.sections[0]
    section.page_width = Inches(8.5)
    section.page_height = Inches(11)
    section.top_margin = Inches(1)
    section.bottom_margin = Inches(1)
    section.left_margin = Inches(1)
    section.right_margin = Inches(1)
    section.header_distance = Inches(0.492)
    section.footer_distance = Inches(0.492)

    styles = doc.styles
    normal = styles["Normal"]
    normal.font.name = "Calibri"
    normal.font.size = Pt(11)
    normal._element.rPr.rFonts.set(qn("w:eastAsia"), "Calibri")
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.line_spacing = 1.25

    for name, size, color, before, after in [
        ("Heading 1", 16, BLUE, 18, 10),
        ("Heading 2", 13, BLUE, 14, 7),
        ("Heading 3", 12, RGBColor(31, 77, 120), 10, 5),
    ]:
        style = styles[name]
        style.font.name = "Calibri"
        style.font.size = Pt(size)
        style.font.bold = True
        style.font.color.rgb = color
        style.paragraph_format.space_before = Pt(before)
        style.paragraph_format.space_after = Pt(after)
        style.paragraph_format.line_spacing = 1.25

    header = section.header.paragraphs[0]
    header.text = "CTAS SMS Desktop Documentation"
    header.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    for run in header.runs:
        run.font.size = Pt(9)
        run.font.color.rgb = MUTED

    footer = section.footer.paragraphs[0]
    footer.text = f"{title} | Generated {datetime.now().strftime('%B %d, %Y')}"
    footer.alignment = WD_ALIGN_PARAGRAPH.CENTER
    for run in footer.runs:
        run.font.size = Pt(8)
        run.font.color.rgb = MUTED


def add_cover(doc: Document, title: str, subtitle: str, doc_type: str) -> None:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after = Pt(10)
    if APP_ICON.exists():
        try:
            run = p.add_run()
            run.add_picture(str(APP_ICON), width=Inches(0.85))
        except Exception:
            pass

    title_p = doc.add_paragraph()
    title_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    title_p.paragraph_format.space_before = Pt(18)
    title_p.paragraph_format.space_after = Pt(4)
    run = title_p.add_run(title)
    run.font.name = "Calibri"
    run.font.size = Pt(24)
    run.font.bold = True
    run.font.color.rgb = DARK

    sub = doc.add_paragraph()
    sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    sub.paragraph_format.space_after = Pt(18)
    r = sub.add_run(subtitle)
    r.font.size = Pt(13)
    r.font.color.rgb = MUTED

    table = doc.add_table(rows=7, cols=2)
    set_table_width(table, [1.85, 4.45])
    table.style = "Table Grid"
    rows = [
        ("Document Type", doc_type),
        ("Project Title", "SMS-Based CTAS Activation Module"),
        ("Participant Name", "[Type participant name here]"),
        ("Organization", "DOST-PHIVOLCS / Community Tsunami Alerting Station"),
        ("Developed By", "DNC/DSS"),
        ("Date Developed", "2026"),
        ("Version", "1.0"),
    ]
    for row, (label, value) in zip(table.rows, rows):
        set_cell_shading(row.cells[0], LIGHT_BLUE)
        row.cells[0].text = label
        row.cells[1].text = value
        for cell in row.cells:
            for para in cell.paragraphs:
                para.paragraph_format.space_after = Pt(0)
                for run in para.runs:
                    run.font.size = Pt(10)
                    if cell is row.cells[0]:
                        run.font.bold = True
                        run.font.color.rgb = DARK

    callout = doc.add_table(rows=1, cols=1)
    set_table_width(callout, [6.3])
    cell = callout.cell(0, 0)
    set_cell_shading(cell, "F4F8FC")
    cell.text = "Purpose: This document is prepared for printed and digital submission. It describes the CTAS SMS Desktop system, its operating procedure, technical design, database, gateway integration, role-based access, and validation results."
    for run in cell.paragraphs[0].runs:
        run.font.size = Pt(10)
        run.font.color.rgb = DARK

    doc.add_page_break()


def add_para(doc: Document, text: str, style: str | None = None):
    return doc.add_paragraph(text, style=style)


def add_bullets(doc: Document, items):
    for item in items:
        p = doc.add_paragraph(style="List Bullet")
        p.add_run(item)


def add_steps(doc: Document, steps):
    for step in steps:
        p = doc.add_paragraph(style="List Number")
        p.add_run(step)


def add_matrix(doc: Document, headers, rows, widths):
    table = doc.add_table(rows=1, cols=len(headers))
    table.style = "Table Grid"
    set_table_width(table, widths)
    for i, header in enumerate(headers):
        table.rows[0].cells[i].text = header
    style_table_header(table.rows[0])
    for values in rows:
        row = table.add_row()
        for i, value in enumerate(values):
            row.cells[i].text = str(value)
            set_cell_margins(row.cells[i])
            set_cell_borders(row.cells[i])
            for p in row.cells[i].paragraphs:
                p.paragraph_format.space_after = Pt(0)
                for run in p.runs:
                    run.font.size = Pt(9.5)
    doc.add_paragraph()
    return table


def add_caption(doc: Document, text: str):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run(text)
    run.font.size = Pt(9)
    run.font.italic = True
    run.font.color.rgb = MUTED


def add_screenshot(doc: Document, key: str, caption: str, width=6.1):
    path = SCREENSHOTS.get(key)
    if path and path.exists():
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        try:
            p.add_run().add_picture(str(path), width=Inches(width))
            add_caption(doc, caption)
            return
        except Exception:
            pass
    add_matrix(doc, ["Screenshot Placeholder"], [[caption]], [6.3])


def add_code_block(doc: Document, text: str):
    table = doc.add_table(rows=1, cols=1)
    set_table_width(table, [6.3])
    cell = table.cell(0, 0)
    set_cell_shading(cell, "F8FAFC")
    cell.text = text
    for p in cell.paragraphs:
        p.paragraph_format.space_after = Pt(0)
        for run in p.runs:
            run.font.name = "Consolas"
            run.font.size = Pt(9)
            run.font.color.rgb = DARK
    doc.add_paragraph()


def create_user_guide():
    doc = Document()
    setup_document(doc, "User Guide")
    add_cover(
        doc,
        "CTAS SMS Desktop",
        "User Guide for SMS-Based CTAS Activation Module",
        "User Guide",
    )

    doc.add_heading("1. Project Title", level=1)
    add_matrix(
        doc,
        ["Field", "Details"],
        [
            ("Project Title", "SMS-Based CTAS Activation Module"),
            ("Application Name", "CTAS SMS Desktop"),
            ("System Type", "Desktop-based SMS command, monitoring, and reporting system"),
            ("Primary Use", "Activate, deactivate, monitor, and log Community Tsunami Alerting Station (CTAS) SMS commands."),
            ("Developed By", "DNC/DSS"),
            ("Date Developed", "2026"),
        ],
        [1.65, 4.65],
    )

    doc.add_heading("2. Participant Name", level=1)
    add_para(
        doc,
        "Participant Name: [Type participant name here]",
    )
    add_para(
        doc,
        "This field may be completed before printing or digital submission. If the guide is submitted by a team, list the official participant or team representative name.",
    )

    doc.add_heading("3. Short Description of the System", level=1)
    add_para(
        doc,
        "CTAS SMS Desktop is a Windows desktop application for operating Community Tsunami Alerting Station (CTAS) siren devices through SMS. It is designed for tsunami early warning operations where authorized personnel must send activation, deactivation, and other TEWS-related SMS commands quickly, accurately, and with a clear record of action.",
    )
    add_para(
        doc,
        "The system connects to an Android phone used as an SMS gateway. The desktop app communicates with the phone through ADB port forwarding and Gateway V2 HTTP endpoints. Operators can sign in with a PIN, manage CTAS station records, search stations by name, province, or region, send station-specific commands, monitor failed or pending messages in the Outbox, receive station replies in the Inbox, view station locations on a map, and export logs or incident reports.",
    )
    add_para(
        doc,
        "The application is intended to reduce manual SMS encoding errors. For ACTIVATE and DEACTIVATE actions, the app uses the stored command configured for each station, such as ALARM EWST ON, ALARM EWST 1, ALARM EWST OFF, or ALARM EWST 0. This helps operators send the correct command even when different CTAS firmware versions require different command text.",
    )

    doc.add_heading("4. Target Users", level=1)
    add_matrix(
        doc,
        ["User Type", "Main Responsibility"],
        [
            ("Operator", "Uses the app during operations to select CTAS stations, send ACTIVATE/DEACTIVATE commands, monitor outbox status, and check station replies."),
            ("Administrator", "Manages gateway settings, station data, templates, user profiles, PIN codes, backups, and station data synchronization."),
            ("Reviewer or Supervisor", "Reviews Stations Logs, Inbox replies, Outbox status, incident reports, and overall system activity."),
            ("Technical Support Staff", "Checks ADB connection, Android gateway status, SIM number, diagnostics, database backup, and Gateway V2 operation."),
        ],
        [1.65, 4.65],
    )

    doc.add_heading("5. Main Features", level=1)
    add_matrix(
        doc,
        ["Feature", "Description"],
        [
            ("Dashboard", "Displays live operational status including phone connection, gateway readiness, SIM number, SMS sent today, failed SMS, pending SMS, and battery level."),
            ("Operator Login and PIN Confirmation", "Requires a valid operator account and PIN before the app can be used. Sensitive ACTIVATE and DEACTIVATE actions also require PIN confirmation."),
            ("ACTIVATE", "Sends the station-specific Activate Command saved in each CTAS station record."),
            ("DEACTIVATE", "Sends the station-specific Deactivate Command saved in each CTAS station record."),
            ("OTHER TEWS COMMANDS", "Sends other SMS commands using saved templates or manually typed text."),
            ("CTAS Station Search", "Allows searching by station name, province, region, or phone number. Operators can add one station, multiple stations, or an entire province/region group."),
            ("Stations Database", "Stores station name, phone number, province, region, municipality, activate command, deactivate command, latitude, longitude, and status."),
            ("Station Map", "Plots CTAS stations on a Leaflet map and allows zooming to a selected station."),
            ("Outbox", "Keeps pending, failed, and retryable messages so operators can retry, cancel, or delete them individually or in bulk."),
            ("Inbox", "Syncs received SMS replies from Gateway V2 and matches replies to known CTAS stations when possible."),
            ("Stations Logs", "Combines SMS log review and station conversation/history views."),
            ("Templates", "Stores reusable messages for OTHER TEWS COMMANDS."),
            ("Settings", "Provides Gateway Settings, CTAS Station Data Sync, About Information, and User Profiles."),
            ("Reports and Exports", "Exports station data, SMS logs, incident reports, and other operational records for documentation."),
        ],
        [1.55, 4.75],
    )

    doc.add_heading("6. Step-by-Step Instructions on How to Use the System", level=1)
    add_para(
        doc,
        "This section explains the normal workflow for operating the CTAS SMS Desktop system. Follow the sequence carefully during actual operations so station selection, command preview, gateway status, and logs remain traceable.",
    )

    doc.add_heading("6.1 Start the System", level=2)
    add_steps(
        doc,
        [
            "Connect the Android gateway phone to the PC using USB.",
            "Confirm that USB Debugging is enabled and the phone authorization prompt is accepted.",
            "Open the Android Gateway V2 app and tap Start Gateway V2.",
            "Open CTAS SMS Desktop.",
            "Select the operator account and enter the assigned PIN. The default PIN is 1234 until changed by an administrator.",
            "Go to Settings > Gateway Settings.",
            "Choose the correct gateway type. Use Gateway V2 with Inbox if the Android Gateway V2 app is installed.",
            "Confirm the ADB path, desktop port, Android port, gateway host, security token, and Gateway SIM Number.",
            "Click Save Settings. Configuration changes should only take effect after Save Settings is clicked.",
            "Click Start Port Forwarding and Test SMS Gateway.",
            "Confirm that Phone, Gateway, and ADB status show Ready or Connected.",
        ],
    )
    add_screenshot(doc, "dashboard", "Figure 1. Dashboard showing gateway and SMS operational status.")

    doc.add_heading("6.2 Activate CTAS Stations", level=2)
    add_steps(
        doc,
        [
            "Open the Activate CTAS tab.",
            "Select Recipient Type: ACTIVATE.",
            "Search a station name, province, or region in CTAS Stations.",
            "Select the station, province, or region result, then click Add Recipient.",
            "Repeat the search and add process until all required CTAS stations are selected.",
            "Check the selected CTAS station chips/cards. Remove any station that should not receive the command.",
            "Review the Recipient CTAS Stations Number field. The phone numbers should appear automatically based on selected stations.",
            "Do not manually edit station-specific ACTIVATE message text unless instructed by an administrator. Each station will use its stored Activate Command automatically.",
            "Click Preview to confirm recipients and activation commands.",
            "In the preview window, review station name, province, phone number, and command.",
            "Enter the operator PIN when prompted to confirm the sensitive action.",
            "Click Send to queue and transmit the activation SMS. The button label in the form changes to ACTIVATE when ACTIVATE mode is selected.",
            "After sending, check the Dashboard, Outbox, and Stations Logs to verify status.",
        ],
    )
    add_screenshot(doc, "activate", "Figure 2. Activate CTAS screen with recipient selection and command-based sending.")

    doc.add_heading("6.3 Deactivate CTAS Stations", level=2)
    add_steps(
        doc,
        [
            "Open the Activate CTAS tab.",
            "Select Recipient Type: DEACTIVATE.",
            "Search and add CTAS stations, provinces, or regions.",
            "Confirm that the selected stations are correct.",
            "Click Preview to confirm recipients and deactivation commands. Each station will use its stored Deactivate Command automatically.",
            "Enter the operator PIN when prompted.",
            "Click Send to transmit the deactivation SMS. The button label in the form changes to DEACTIVATE when DEACTIVATE mode is selected.",
            "Check Outbox and Stations Logs to confirm whether each message was accepted by the gateway or retained for retry.",
        ],
    )

    doc.add_heading("6.4 Send OTHER TEWS COMMANDS from Templates", level=2)
    add_steps(
        doc,
        [
            "Open Activate CTAS.",
            "Select Recipient Type: OTHER TEWS COMMANDS.",
            "Choose a Message Template. If the command is not in the template list, type the message manually in the Message field.",
            "Add CTAS stations using station, province, or region search, or enter recipient numbers manually if allowed by the operation.",
            "Check the character count before sending.",
            "Click Preview to confirm recipient numbers and message text.",
            "Click Send to queue and transmit the SMS command.",
        ],
    )

    doc.add_heading("6.5 Manage CTAS Stations", level=2)
    add_steps(
        doc,
        [
            "Open Stations.",
            "Click Add to create a station record.",
            "Enter station name, phone number, province, region, municipality, Activate Command, Deactivate Command, latitude, longitude, and status.",
            "Use latitude and longitude values with a maximum of five decimal places.",
            "Set Status to Active when the station is operational. Use Inactive for stations that should not normally be used in operations.",
            "Click Save Station.",
            "Use Edit or Delete in the Action column when updates are required.",
            "Use Import CSV or Export CSV for bulk station management.",
        ],
    )

    doc.add_heading("6.6 Receive Replies in the Inbox", level=2)
    add_steps(
        doc,
        [
            "Make sure Gateway Type is Gateway V2 with Inbox.",
            "Confirm that the Android Gateway V2 app is running and has SMS permissions.",
            "Open Inbox.",
            "Click Sync Inbox.",
            "Review received replies matched to CTAS stations.",
            "Use Mark Read for reviewed replies.",
            "Use Delete for one message or Delete All when the Inbox should be cleared.",
        ],
    )
    add_screenshot(doc, "inbox", "Figure 3. Inbox synchronization confirmation from Gateway V2.")

    doc.add_heading("6.7 Manage Outbox Messages", level=2)
    add_steps(
        doc,
        [
            "Open Outbox to review pending, failed, or cancelled SMS messages.",
            "Use Retry when a message failed but should be sent again.",
            "Use Cancel when a pending message should no longer be sent.",
            "Use Delete when a message should be removed from Outbox.",
            "Use the checkbox column to select multiple messages.",
            "Click Retry Selected, Cancel Selected, or Delete Selected for bulk actions.",
            "When retry sending becomes successful, the message should be removed from Outbox and reflected in logs.",
        ],
    )

    doc.add_heading("6.8 View Stations on the Map", level=2)
    add_steps(
        doc,
        [
            "Open Station Map.",
            "Use the map search bar to find a station, province, or region.",
            "Select a search result to zoom in to the station location.",
            "Click a station marker to view station name, province, phone number, and status.",
            "If a station is not plotted, verify that latitude and longitude are valid and have no more than five decimal places.",
        ],
    )
    add_screenshot(doc, "map", "Figure 4. CTAS Station Map with plotted station markers.")

    doc.add_heading("6.9 Manage Operators and PIN Codes", level=2)
    add_steps(
        doc,
        [
            "Log in using an Admin operator account.",
            "Open Settings and go to User Profiles.",
            "Create or edit an operator name, role, status, and PIN code.",
            "Use Admin for configuration and user management, Operator for daily sending, and Viewer for read-only monitoring.",
            "Change the default PIN immediately before operational use.",
        ],
    )

    doc.add_heading("6.10 Configure Settings", level=2)
    add_matrix(
        doc,
        ["Settings Tab", "Purpose"],
        [
            ("Gateway Settings", "Configure gateway type, ADB path, ports, host, device serial, theme, security token, SIM number, message limit, timeout, backup, and restore."),
            ("CTAS Station Data Sync", "Check contacts_provinces.xlsx against the database and update matching or new station records."),
            ("About Information", "Edit project title, organization, developer, developed date, and descriptive About page details."),
            ("User Profiles", "Create and maintain operator accounts, roles, statuses, and PIN codes."),
        ],
        [2.05, 4.25],
    )

    doc.add_heading("7. How to Input, Upload, Search, Process, or Export Data", level=1)
    add_para(
        doc,
        "The system supports manual data entry, spreadsheet-based station synchronization, fast searching, SMS processing, and reporting/export workflows. Administrators should back up the database before large imports or station data updates.",
    )

    doc.add_heading("7.1 Input Data Manually", level=2)
    add_matrix(
        doc,
        ["Data Type", "How to Input"],
        [
            ("CTAS Station", "Open Stations, click Add, complete all station details, then click Save Station."),
            ("Activate Command", "Enter the exact SMS command required by the station firmware in the Activate Command field."),
            ("Deactivate Command", "Enter the exact SMS command required for stopping/deactivating the station in the Deactivate Command field."),
            ("Message Template", "Open Templates, create a template name and message body, then save it for OTHER TEWS COMMANDS."),
            ("Operator Profile", "Open Settings > User Profiles, add or edit user name, role, status, and PIN."),
            ("About Information", "Open Settings > About Information and enter project/developer details to appear on the About page."),
        ],
        [1.65, 4.65],
    )

    doc.add_heading("7.2 Upload or Synchronize Station Data", level=2)
    add_steps(
        doc,
        [
            "Prepare or update contacts_provinces.xlsx using the required station columns.",
            "Open Settings > CTAS Station Data Sync.",
            "Click Check or Compare to review differences between the Excel file and the database.",
            "Review missing, changed, or duplicate station information before applying updates.",
            "Click Update/Sync to overwrite matching records and add new records.",
            "Open Stations after synchronization to confirm that updated station records appear correctly.",
        ],
    )

    doc.add_heading("7.3 Search Data", level=2)
    add_matrix(
        doc,
        ["Area", "Search Behavior"],
        [
            ("CTAS Stations Selection", "Search by station name, province, region, or number. Adding a province or region can add all matching stations with phone numbers."),
            ("Stations", "Search station records by station, province, region, municipality, or phone number."),
            ("Inbox", "Search replies by sender, station, province, region, status, or message content."),
            ("Outbox", "Search pending or failed messages by recipient, message, status, or timestamp."),
            ("Stations Logs", "Search sent messages, station history, delivery status, and command text."),
            ("Station Map", "Search station, province, or region to zoom to mapped stations."),
        ],
        [1.8, 4.5],
    )

    doc.add_heading("7.4 Process SMS Commands", level=2)
    add_matrix(
        doc,
        ["Process", "Expected Handling"],
        [
            ("ACTIVATE", "Uses each station's Activate Command and sends the correct command per station."),
            ("DEACTIVATE", "Uses each station's Deactivate Command and sends the correct command per station."),
            ("OTHER TEWS COMMANDS", "Uses selected template text or manual message text."),
            ("Gateway Send", "Messages are queued and sent through the Android gateway."),
            ("Failed Send", "Failed or pending messages remain in Outbox for review and retry."),
            ("Received Reply", "Gateway V2 replies are synchronized into Inbox and matched to stations when possible."),
        ],
        [1.8, 4.5],
    )

    doc.add_heading("7.5 Export Data and Reports", level=2)
    add_matrix(
        doc,
        ["Export Type", "Use"],
        [
            ("Stations CSV", "Exports station records for review, backup, or spreadsheet editing."),
            ("SMS Logs CSV", "Exports sent message records, recipients, statuses, timestamps, and command details."),
            ("Incident Report", "Exports operational event data for documentation after activation/deactivation activity."),
            ("Database Backup", "Creates a database backup before maintenance, import, or deployment activities."),
            ("PDF/DOCX Guide", "Provides printed and digital documentation for system submission or user training."),
        ],
        [1.75, 4.55],
    )

    doc.add_heading("8. Screenshots of the Working System", level=1)
    add_para(
        doc,
        "The screenshots below show the main working screens of the system. They may be replaced with updated screenshots before final submission if the user interface changes.",
    )
    add_screenshot(doc, "dashboard", "Figure 5. Dashboard live status screen.")
    add_screenshot(doc, "activate", "Figure 6. Activate CTAS command preparation screen.")
    add_screenshot(doc, "map", "Figure 7. Station Map with CTAS markers.")
    add_screenshot(doc, "inbox", "Figure 8. Inbox synchronization message.")

    doc.add_heading("9. Sample Output or Result", level=1)
    add_matrix(
        doc,
        ["Action", "Sample Input", "Sample Output / Result"],
        [
            ("ACTIVATE", "Selected station with Activate Command ALARM EWST ON", "Gateway sends ALARM EWST ON to the station phone number. The action appears in Stations Logs."),
            ("DEACTIVATE", "Selected station with Deactivate Command ALARM EWST OFF", "Gateway sends ALARM EWST OFF to the station phone number. The action appears in Stations Logs."),
            ("OTHER TEWS COMMANDS", "Selected template or manual TEWS command", "All selected recipients receive the same command message."),
            ("Failed SMS", "Gateway or SIM cannot send message", "Message remains in Outbox for retry, cancellation, or deletion."),
            ("Inbox Sync", "Gateway V2 has received station replies", "Replies appear in Inbox with sender, station match, province, region, message, and read status."),
            ("Incident Report Export", "Selected logs and station context", "CSV report is generated for operational documentation."),
        ],
        [1.35, 2.35, 2.6],
    )

    doc.add_heading("10. Troubleshooting Quick Reference", level=1)
    add_matrix(
        doc,
        ["Issue", "Recommended Action"],
        [
            ("ADB not ready", "Reconnect USB, accept phone prompt, enable USB Debugging, then test ADB in Settings."),
            ("Gateway not reachable", "Start Gateway V2 on phone, confirm ports 8787/8080, then start forwarding."),
            ("Inbox has no replies", "Use Gateway V2 mode, verify SMS permissions, then click Sync Inbox."),
            ("PIN rejected", "Confirm the selected operator account and ask an Admin to reset the PIN in Settings > User Profiles."),
            ("Messages remain in Outbox", "Check SIM signal/load, gateway status, phone connection, and retry."),
        ],
        [1.75, 4.55],
    )

    doc.save(OUT / "CTAS_SMS_Desktop_User_Guide.docx")


def create_developer_guide():
    doc = Document()
    setup_document(doc, "Developer Guide")
    add_cover(
        doc,
        "CTAS SMS Desktop",
        "Developer Guide and Technical Documentation",
        "Developer Guide",
    )

    doc.add_heading("1. System Overview and Purpose", level=1)
    add_para(
        doc,
        "The CTAS SMS Desktop system is an Electron-based Windows application that coordinates SMS activation, deactivation, and other TEWS commands for CTAS siren devices through an Android SMS gateway. It provides operator PIN login, role-based workflows, station management, command dispatch, inbox synchronization, outbox retry and bulk handling, diagnostics, mapping, and reporting. The system is designed for field operations where a phone SIM acts as the SMS transport.",
    )
    add_para(
        doc,
        "The main purpose of the system is to help operators send the correct SMS command to the correct CTAS station while keeping a clear operational record. The application separates station data, command templates, outgoing messages, received replies, and settings into persistent database tables so that data remains available after the desktop app is closed.",
    )
    add_matrix(
        doc,
        ["Area", "Description"],
        [
            ("Operational Objective", "Support fast and traceable activation/deactivation of CTAS sirens during tsunami early warning operations."),
            ("Technical Objective", "Provide a maintainable desktop application with local database persistence, Android gateway integration, and clear IPC boundaries."),
            ("Primary Users", "Operators, administrators, technical support staff, and reviewers/supervisors."),
            ("System Boundary", "The desktop app manages configuration, records, logs, and commands. The Android gateway performs actual SMS send/receive operations through the phone SIM."),
            ("Persistence", "Local SQLite database stores station records, messages, inbox replies, templates, settings, and user profiles."),
            ("Security Control", "Operator login and PIN confirmation protect sensitive ACTIVATE and DEACTIVATE workflows."),
        ],
        [1.85, 4.45],
    )

    doc.add_heading("2. Tools, Language, Framework, and Database Used", level=1)
    add_para(
        doc,
        "The system uses a desktop-first architecture. Electron provides the Windows application shell, Node.js handles local database and gateway operations, and the renderer layer provides the operator interface. The Android gateway is separated so the desktop app can still support existing gateway behavior while also supporting Gateway V2 inbox synchronization.",
    )
    add_matrix(
        doc,
        ["Component", "Technology"],
        [
            ("Desktop framework", "Electron 42"),
            ("Frontend", "HTML, CSS, JavaScript"),
            ("Backend/main process", "Node.js with Electron IPC"),
            ("Database", "SQLite via node:sqlite DatabaseSync"),
            ("Mapping", "Leaflet with local vendor assets and OpenStreetMap tiles"),
            ("Android gateway connection", "ADB port forwarding to HTTP gateway endpoint"),
            ("Packaging", "electron-builder, NSIS installer, portable Windows executable"),
            ("Branding", "Tsunami early warning siren icon under assets/app-icon.png and assets/app-icon.ico"),
            ("Android gateway", "Gateway V2 APK project under android_gateway_v2"),
        ],
        [2.0, 4.3],
    )
    add_matrix(
        doc,
        ["File / Tool", "Technical Role"],
        [
            ("index.html", "Defines the application screens, sidebar navigation, forms, tables, and settings tabs."),
            ("styles.css", "Defines light, dark, and modern sidebar UI styling."),
            ("app.js", "Renderer-side logic for UI state, station selection, previews, dashboard updates, validations, and IPC calls."),
            ("electron/preload.js", "Secure bridge that exposes approved backend functions to the renderer."),
            ("electron/main.js", "Main process responsible for SQLite schema, data access, gateway calls, ADB, exports, and IPC handlers."),
            ("contacts_provinces.xlsx", "Station master source file used by CTAS Station Data Sync."),
            ("android_gateway_v2", "Android project that provides send SMS, health/status, and received SMS endpoints."),
        ],
        [2.0, 4.3],
    )

    doc.add_heading("3. System Architecture Diagram", level=1)
    add_para(
        doc,
        "The architecture separates user interface concerns from backend concerns. The renderer cannot directly access the file system or database; it communicates with the Electron main process through a preload bridge. The main process performs trusted operations such as database writes, SMS queuing, ADB execution, gateway HTTP requests, exports, and configuration persistence.",
    )
    add_code_block(
        doc,
        "Operator\n"
        "  |\n"
        "  v\n"
        "CTAS SMS Desktop (Electron UI)\n"
        "  |-- Renderer: Dashboard, Activate CTAS, Stations, Map, Inbox, Outbox, Stations Logs\n"
        "  |-- Preload: secure IPC bridge\n"
        "  |-- Main Process: database, PIN verification, ADB, gateway HTTP requests, reports\n"
        "  |\n"
        "  v\n"
        "SQLite Database (%APPDATA%\\tews-sms-desktop\\sms_desktop.db)\n"
        "  |\n"
        "  v\n"
        "ADB Port Forwarding localhost:8787 -> Android:8080\n"
        "  |\n"
        "  v\n"
        "Android Gateway V2 -> SIM SMS Network -> CTAS Stations",
    )
    add_matrix(
        doc,
        ["Layer", "Responsibilities"],
        [
            ("Presentation Layer", "Displays dashboard, CTAS command form, station records, map, inbox, outbox, stations logs, templates, diagnostics, settings, and about information."),
            ("Application Logic Layer", "Validates inputs, prepares recipient lists, resolves per-station activate/deactivate commands, previews messages, and manages UI state."),
            ("IPC Boundary", "Limits renderer access to approved methods exposed by electron/preload.js."),
            ("Main Process Layer", "Owns database operations, ADB commands, gateway communication, report export, audit logging, and schema migration."),
            ("Data Layer", "SQLite database and contacts_provinces.xlsx station sync source."),
            ("Gateway Layer", "Android Gateway V2 sends outgoing SMS and exposes received SMS for desktop sync."),
        ],
        [1.8, 4.5],
    )

    doc.add_heading("4. Context Diagram", level=1)
    add_para(
        doc,
        "The context diagram shows the external actors and systems that interact with CTAS SMS Desktop. The desktop app is the central coordination point, but it depends on the Android phone gateway and the mobile network for real SMS delivery.",
    )
    add_matrix(
        doc,
        ["External Entity", "Interaction with System"],
        [
            ("Operator", "Logs in, selects recipients, sends ACTIVATE/DEACTIVATE/OTHER TEWS COMMANDS, monitors Outbox and Inbox, and exports reports."),
            ("Administrator", "Maintains gateway configuration, CTAS station data, templates, user profiles, About information, backups, and station sync."),
            ("Android Phone Gateway", "Sends outgoing SMS, reports gateway health, exposes battery/SIM details when available, and provides received SMS through Gateway V2 endpoint."),
            ("CTAS Station", "Receives station-specific commands and may send SMS reply/status messages."),
            ("Supervisor/Reviewer", "Reviews station logs, inbox replies, reports, and operational status."),
        ],
        [2.0, 4.3],
    )
    add_code_block(
        doc,
        "[Operator/Admin/Reviewer]\n"
        "        |\n"
        "        v\n"
        "[CTAS SMS Desktop] <--> [SQLite Database]\n"
        "        |\n"
        "        v\n"
        "[Android Gateway Phone] <--> [Mobile SMS Network] <--> [CTAS Stations]"
    )

    doc.add_heading("5. Level 1 Data Flow Diagram", level=1)
    add_para(
        doc,
        "The Level 1 Data Flow Diagram breaks the system into major processes. Each process receives input from a user or gateway, performs validation or transformation, and stores results in the local database.",
    )
    add_code_block(
        doc,
        "1. Manage Station Data\n"
        "   Operator -> Stations UI -> stations table\n\n"
        "2. Authenticate Operator\n"
        "   Operator -> PIN dialog -> app_users table -> role permissions\n\n"
        "3. Prepare SMS Command\n"
        "   Operator -> ACTIVATE/DEACTIVATE/OTHER TEWS COMMANDS -> recipient/message resolver\n\n"
        "4. Queue and Send SMS\n"
        "   Resolver -> sms_outbox -> Android Gateway -> sms_logs\n\n"
        "5. Receive Replies\n"
        "   Gateway V2 /received-sms -> sms_inbox -> Inbox and Conversation views\n\n"
        "6. Report and Audit\n"
        "   sms_logs + sms_inbox + audit_events -> CSV exports and diagnostics",
    )
    add_matrix(
        doc,
        ["Process", "Input", "Output / Data Store"],
        [
            ("1. Manage Station Data", "Manual station entry, CSV import, or contacts_provinces.xlsx sync", "stations table, station export files"),
            ("2. Authenticate Operator", "Selected operator and PIN", "verified operator session, audit event"),
            ("3. Prepare SMS Command", "Recipient type, selected stations/provinces/regions, templates, station commands", "resolved recipient-command list"),
            ("4. Queue and Send SMS", "Resolved recipient-command list", "sms_outbox, sms_logs, gateway response"),
            ("5. Receive Replies", "Gateway V2 received SMS endpoint", "sms_inbox with station/province/region match"),
            ("6. Report and Audit", "sms_logs, sms_inbox, stations, audit events", "CSV exports, diagnostics, incident reports"),
        ],
        [1.7, 2.25, 2.35],
    )

    doc.add_heading("6. Entity Relationship Diagram", level=1)
    add_para(
        doc,
        "The database uses a local SQLite schema. Station records are the master reference for command generation, station matching, mapping, and reporting. SMS outbox, SMS logs, and inbox replies are stored separately so pending messages, sent records, and received replies can be reviewed independently.",
    )
    add_code_block(
        doc,
        "stations (1) ----< sms_logs\n"
        "stations (1) ----< sms_inbox [matched by phone/station fields]\n"
        "stations (1) ----< sms_outbox [station context stored at queue time]\n"
        "message_templates ---- used by OTHER TEWS COMMANDS\n"
        "app_users ---- verifies login and sensitive send PIN\n"
        "settings ---- stores gateway, theme, SIM number, About information\n"
        "audit_events ---- records administrative and operational actions"
    )
    add_matrix(
        doc,
        ["Entity", "Relationship"],
        [
            ("stations", "Referenced by sms_logs, sms_inbox, command resolution, map plotting, and conversation matching through phone number/station_id."),
            ("sms_outbox", "Stores pending, failed, cancelled, and retryable messages before final logging."),
            ("sms_logs", "Stores sent SMS attempts, delivery status, station context, and incident id."),
            ("sms_inbox", "Stores received SMS replies and optional station matching fields."),
            ("message_templates", "Stores reusable command/message text for OTHER TEWS COMMANDS mode."),
            ("audit_events", "Stores operator and system actions for traceability."),
            ("app_users", "Stores operator accounts, role-based permissions, status, and local PIN code."),
            ("settings", "Stores configuration values such as gateway mode, ports, token, Gateway SIM Number, About information, and theme."),
        ],
        [1.6, 4.7],
    )

    doc.add_heading("7. Data Dictionary", level=1)
    add_para(
        doc,
        "The data dictionary summarizes the main records used by the application. Field names follow the database or application naming convention. User-facing labels may differ slightly for clarity; for example, the station command field appears in the UI as Activate Command while the database column is command.",
    )
    add_matrix(
        doc,
        ["Table", "Important Fields", "Purpose"],
        [
            ("stations", "id, name, phone, province, region, municipality, command, deactivate_command, latitude, longitude, status", "CTAS station master record, map source, and command source."),
            ("sms_logs", "request_id, recipient, message, status, delivery_status, station_name, created_at", "Historical record of SMS sending results."),
            ("sms_outbox", "id, request_id, recipient, message, status, attempts, delivery_status, sent_by, created_at", "Queue for pending/failed SMS and bulk handling."),
            ("sms_inbox", "id, sender, message, received_at, station_name, province, status", "Received station replies."),
            ("message_templates", "id, name, message", "Reusable SMS command templates."),
            ("audit_events", "id, action, actor, target, detail, created_at", "Administrative and operator audit trail."),
            ("app_users", "id, name, role, status, pin_code", "Role-based access control and local PIN verification."),
            ("settings", "key, value", "Persistent application configuration."),
        ],
        [1.2, 3.1, 2.0],
    )
    add_matrix(
        doc,
        ["Field", "Table", "Description"],
        [
            ("name", "stations", "CTAS station name displayed in station lists, map popups, previews, and logs."),
            ("phone", "stations", "SMS recipient number used for sending commands and matching replies."),
            ("province", "stations", "Province grouping used for filtering, searching, and bulk recipient selection."),
            ("region", "stations", "Regional grouping used for filtering, searching, reporting, and station organization."),
            ("municipality", "stations", "Municipality/city location of the CTAS station."),
            ("command", "stations", "Activate Command sent when Recipient Type is ACTIVATE."),
            ("deactivate_command", "stations", "Deactivate Command sent when Recipient Type is DEACTIVATE."),
            ("latitude / longitude", "stations", "Map coordinates. Manual entry accepts up to five decimal places."),
            ("status", "stations", "Station status such as Active or Inactive."),
            ("gateway_id", "sms_inbox", "Gateway V2 message identifier or generated content key used to avoid duplicate inbox records."),
            ("pin_code", "app_users", "Operator PIN used for login and sensitive command confirmation."),
        ],
        [1.55, 1.35, 3.4],
    )

    doc.add_heading("8. Database Schema or Table Structure", level=1)
    add_para(doc, "The SQLite database is stored at %APPDATA%\\tews-sms-desktop\\sms_desktop.db. The schema is created and migrated in electron/main.js through ensureDatabaseSchema().")
    add_matrix(
        doc,
        ["Table", "Primary Key", "Notes"],
        [
            ("stations", "id", "Includes activate command, deactivate command, coordinates, and station status."),
            ("message_templates", "id", "Reusable message templates."),
            ("sms_logs", "id", "Request id and delivery status are tracked."),
            ("sms_outbox", "id", "Outbox retry and cancellation workflow."),
            ("sms_inbox", "id", "Gateway V2 received messages with station matching."),
            ("audit_events", "id", "Operator action history."),
            ("app_users", "id", "Operator role and PIN configuration."),
            ("settings", "key", "Key-value application settings."),
        ],
        [1.6, 1.4, 3.3],
    )
    add_matrix(
        doc,
        ["Table", "Representative Columns"],
        [
            ("stations", "id, name, phone, province, region, municipality, command, deactivate_command, latitude, longitude, status, updated_at"),
            ("sms_outbox", "id, request_id, recipient, message, status, attempts, delivery_status, gateway_message_id, sent_by, created_at, updated_at"),
            ("sms_logs", "id, request_id, recipient, message, status, delivery_status, station_name, province, region, created_at"),
            ("sms_inbox", "id, gateway_id, sender, message, received_at, station_name, province, region, status, created_at"),
            ("message_templates", "id, name, message, created_at, updated_at"),
            ("app_users", "id, name, role, status, pin_code, created_at"),
            ("settings", "key, value"),
        ],
        [1.6, 4.7],
    )
    add_para(
        doc,
        "Schema migration is handled defensively. When the app starts, ensureDatabaseSchema() creates missing tables and adds missing compatibility columns. This allows the app to keep working even when a previous database file was created before newer features such as inbox gateway identifiers, region, deactivate command, Gateway SIM Number, or user profiles.",
    )

    doc.add_heading("9. Main Modules / Features", level=1)
    add_para(
        doc,
        "The application is organized into screen modules in the renderer and service-style operations in the Electron main process. The renderer prepares user intent; the main process validates, persists, and performs privileged work.",
    )
    add_matrix(
        doc,
        ["Module", "Primary Files / Functions"],
        [
            ("UI Shell", "index.html, styles.css"),
            ("Renderer Logic", "app.js: navigation, validation, station/province/region search, preview, dashboard refresh"),
            ("Electron Main", "electron/main.js: database, migrations, PIN verification, ADB, gateway calls, inbox/outbox, IPC handlers"),
            ("Secure Bridge", "electron/preload.js: exposes whitelisted APIs to renderer, including verify-operator-pin"),
            ("Station Map", "Leaflet vendor files and renderStationMap()"),
            ("Android Gateway V2", "android_gateway_v2 project for send/receive SMS endpoints"),
        ],
        [1.8, 4.5],
    )
    add_matrix(
        doc,
        ["Feature Module", "Developer Notes"],
        [
            ("Dashboard", "Reads gateway health, battery, SIM number, outbox totals, sent counts, and recent logs."),
            ("Activate CTAS", "Resolves recipient mode. ACTIVATE and DEACTIVATE use station-specific command fields; OTHER TEWS COMMANDS uses template/manual message text."),
            ("Stations", "Provides CRUD, CSV import/export, search, province/region filters, and coordinate validation."),
            ("CTAS Station Data Sync", "Compares contacts_provinces.xlsx with database records, updates existing stations, and inserts new stations."),
            ("Outbox", "Keeps pending/failed messages available for retry, cancellation, deletion, and bulk selection."),
            ("Inbox", "Syncs Gateway V2 received messages and deduplicates gateway/native duplicate SMS records."),
            ("Stations Logs", "Combines SMS log list and station conversation/history views."),
            ("Diagnostics", "Tests ADB, gateway health, inbox sync, outbox state, and connected phone information."),
            ("Settings", "Separates Gateway Settings, CTAS Station Data Sync, About Information, and User Profiles."),
        ],
        [1.8, 4.5],
    )

    doc.add_heading("10. Folder and File Structure", level=1)
    add_para(
        doc,
        "The following structure lists the most important project folders and files. Generated folders such as node_modules and dist may be large and are usually not edited manually.",
    )
    add_code_block(
        doc,
        "sms_desktop/\n"
        "  android_gateway_v2/        Android gateway source/project\n"
        "  assets/                    DOST-PHIVOLCS logo, tsunami app icon PNG, and installer icon ICO\n"
        "  dist/                      Built installer and portable app\n"
        "  electron/                  Electron main and preload processes\n"
        "  platform-tools/            Bundled ADB tools\n"
        "  vendor/                    Leaflet and local vendor assets\n"
        "  app.js                     Renderer application logic\n"
        "  index.html                 Desktop UI layout\n"
        "  styles.css                 UI styling and themes\n"
        "  config.json                Default configuration\n"
        "  package.json               NPM scripts and build settings\n"
        "  INSTALLATION_GUIDE.md      Installation notes\n"
        "  DEPLOYMENT.md              Deployment readiness notes\n"
        "  contacts_provinces.xlsx    Station import/sync source file",
    )
    add_matrix(
        doc,
        ["Path", "Purpose"],
        [
            ("assets/app-icon.png", "Runtime window/app icon used by Electron."),
            ("assets/app-icon.ico", "Windows installer/package icon used by electron-builder."),
            ("documentation/", "Generated User Guide, Developer Guide, PDF exports, and rendered page previews."),
            ("electron/main.js", "Backend logic, database schema, gateway calls, exports, and IPC handlers."),
            ("electron/preload.js", "Safe API bridge between renderer and main process."),
            ("android_gateway_v2/app/src/main", "Android Gateway V2 source code and manifest."),
            ("platform-tools/adb.exe", "ADB executable used for USB device communication and port forwarding."),
            ("vendor/leaflet", "Local Leaflet assets for station map rendering."),
        ],
        [2.1, 4.2],
    )

    doc.add_heading("11. Installation and Setup Instructions", level=1)
    add_para(
        doc,
        "A deployment-ready setup requires both the Windows desktop app and the Android gateway phone. The desktop app can be installed using the generated installer or portable executable. The Android phone must run Gateway V2 or a compatible legacy gateway depending on the selected Gateway Type.",
    )
    add_steps(
        doc,
        [
            "Install CTAS SMS Desktop using the NSIS installer or run the portable executable.",
            "Install Android Gateway V2 APK on the gateway phone.",
            "Grant SMS permissions on Android.",
            "Enable USB Debugging and authorize the PC.",
            "Configure Gateway Type, ports, host, token, Gateway SIM Number, and theme in Settings.",
            "Configure operator roles and replace default PIN codes before operational use.",
            "Start ADB port forwarding and test the SMS gateway.",
            "Use Diagnostics to verify ADB, gateway, inbox, outbox, and battery status.",
        ],
    )
    add_code_block(
        doc,
        "Common development commands:\n"
        "  npm install\n"
        "  npm start\n"
        "  npm run check\n\n"
        "Common gateway setup commands:\n"
        "  .\\platform-tools\\adb.exe devices\n"
        "  .\\platform-tools\\adb.exe forward tcp:8787 tcp:8080\n"
        "  Invoke-RestMethod http://127.0.0.1:8787/health -Headers @{Authorization='Bearer TEWS_SECRET_123'}"
    )

    doc.add_heading("12. Testing and Validation Results", level=1)
    add_para(
        doc,
        "Testing focuses on syntax validation, database migration, gateway connectivity, message handling, and user workflow validation. The system should be tested with both normal and failure scenarios because SMS sending depends on the connected Android phone, SIM load, mobile signal, and gateway status.",
    )
    add_matrix(
        doc,
        ["Test Area", "Validation Result"],
        [
            ("JavaScript syntax", "npm run check passes for electron/main.js, electron/preload.js, and app.js."),
            ("Packaging", "electron-builder configured for NSIS installer and portable executable."),
            ("Database", "SQLite migrations ensure required tables and compatibility columns exist."),
            ("Gateway compatibility", "Supports legacy gateway mode and Gateway V2 with inbox sync."),
            ("Operator security", "Startup login and sensitive Activate/Deactivate sends require operator PIN verification."),
            ("Outbox workflow", "Failed or pending SMS remains retryable and can be handled individually or in bulk using Retry Selected, Cancel Selected, Delete Selected, and Retry All Failed."),
            ("Inbox workflow", "Gateway V2 received messages sync into sms_inbox and can be deleted."),
            ("Reply matching", "Phone matching normalizes +63, 63, 09, and raw 9-prefixed formats."),
        ],
        [2.0, 4.3],
    )
    add_matrix(
        doc,
        ["Test Case", "Expected Result"],
        [
            ("Start app with existing database", "Schema migration completes and existing station/template/log data remains available."),
            ("Save Gateway Settings", "Dropdown/input changes persist only after Save Settings is clicked."),
            ("ACTIVATE preview", "Preview shows station, province, phone, and station-specific Activate Command."),
            ("DEACTIVATE preview", "Preview shows station, province, phone, and station-specific Deactivate Command."),
            ("Failed gateway send", "Message remains in Outbox instead of being treated as a final successful log."),
            ("Retry outbox item", "Successful retry removes the item from Outbox and records result in logs."),
            ("Sync Inbox twice", "Duplicate Gateway V2/native inbox rows are deduplicated by content/gateway key."),
            ("Station sync", "contacts_provinces.xlsx updates matching station records and adds new records."),
            ("Map plotting", "Stations with valid five-decimal coordinates are plotted on the map."),
            ("User PIN", "Admin/Operator/Viewer roles and PIN confirmation are enforced."),
        ],
        [2.0, 4.3],
    )

    doc.add_heading("13. Known Limitations and Future Improvements", level=1)
    add_para(
        doc,
        "The current system is suitable for local desktop operation with a phone-based SMS gateway. The limitations below should be considered during deployment, acceptance testing, and future development planning.",
    )
    add_bullets(
        doc,
        [
            "SMS delivery depends on phone signal, SIM load, USB connection, and gateway app availability.",
            "Map tiles require internet access unless an offline tile provider is configured.",
            "The Android Gateway V2 APK must be installed and granted SMS permissions for inbox support.",
            "Operator PIN is intended as local application control. A future hardening pass should hash stored PIN values and add installer code signing.",
            "Future improvements may include signed installers, offline maps, encrypted settings, scheduled activations, centralized web deployment, and centralized user management.",
        ],
    )
    add_matrix(
        doc,
        ["Improvement Area", "Recommended Enhancement"],
        [
            ("Security", "Hash stored PIN values, protect sensitive settings, and code-sign installer builds."),
            ("Reliability", "Add gateway heartbeat history, automatic reconnect guidance, and optional offline mode indicators."),
            ("Mapping", "Support offline map tiles for field operations without internet access."),
            ("Reporting", "Add richer PDF incident reports with station map snapshots and operator confirmation details."),
            ("Administration", "Add import review rollback and more granular role permissions."),
            ("Gateway", "Add stronger delivery receipts, SIM status details, and optional multi-SIM/gateway failover."),
        ],
        [1.8, 4.5],
    )

    doc.add_heading("14. Required Digital Submission Checklist", level=1)
    add_matrix(
        doc,
        ["Required Item", "Suggested Folder/File"],
        [
            ("Source code / app folder", "sms_desktop/"),
            ("User Guide file", "documentation/CTAS_SMS_Desktop_User_Guide.docx"),
            ("Developer Guide file", "documentation/CTAS_SMS_Desktop_Developer_Guide.docx"),
            ("Sample input data", "contacts_provinces.xlsx or exported stations CSV"),
            ("Sample output files", "Exported SMS logs or incident report CSV"),
            ("Screenshots of working system", "documentation/screenshots/ or embedded in User Guide"),
            ("Database file or export", "%APPDATA%\\tews-sms-desktop\\sms_desktop.db or exported CSV"),
            ("Required setup files", "dist/ installer, portable app, Gateway V2 APK, INSTALLATION_GUIDE.md, DEPLOYMENT.md"),
        ],
        [2.0, 4.3],
    )

    doc.save(OUT / "CTAS_SMS_Desktop_Developer_Guide.docx")


if __name__ == "__main__":
    create_user_guide()
    create_developer_guide()
    print(OUT / "CTAS_SMS_Desktop_User_Guide.docx")
    print(OUT / "CTAS_SMS_Desktop_Developer_Guide.docx")
