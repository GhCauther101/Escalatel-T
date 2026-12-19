import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { CanvasError } from "@microsoft/copilot-sdk/extension";

const CANVAS_ID = "escalatelt-jira-ticket-list";
const FORMAT = "escalatelt-jira-ticket-list";
const FORMAT_VERSION = 1;
const MAX_TICKETS = 1000;

function invalidInput(message) {
  throw new CanvasError("invalid_input", message);
}

export function validateIdentity(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    invalidInput("Provide a Jira site URL and project key.");
  }

  if (typeof input.siteUrl !== "string" || typeof input.projectKey !== "string") {
    invalidInput("Provide a Jira site URL and project key.");
  }

  let site;
  try {
    site = new URL(input.siteUrl.trim());
  } catch {
    invalidInput("siteUrl must be an HTTPS Jira site origin.");
  }

  if (
    site.protocol !== "https:" ||
    site.username ||
    site.password ||
    site.pathname !== "/" ||
    site.search ||
    site.hash
  ) {
    invalidInput("siteUrl must be an HTTPS Jira site origin, without a path or credentials.");
  }

  const projectKey = input.projectKey.trim().toUpperCase();
  if (!/^[A-Z][A-Z0-9_]{0,20}$/.test(projectKey)) {
    invalidInput("projectKey must be a valid Jira project key.");
  }

  return { siteUrl: site.origin, projectKey };
}

function normalizeTicket(ticket, projectKey) {
  if (!ticket || typeof ticket !== "object" || Array.isArray(ticket)) {
    invalidInput("Each ticket must be an object.");
  }

  const key = typeof ticket.key === "string" ? ticket.key.trim().toUpperCase() : "";
  const expectedKeyPrefix = `${projectKey}-`;
  if (!key.startsWith(expectedKeyPrefix) || !/^[A-Z][A-Z0-9_]*-\d+$/.test(key)) {
    invalidInput(`Ticket keys must belong to project ${projectKey}.`);
  }

  const summary = typeof ticket.summary === "string" ? ticket.summary.trim() : "";
  const status = typeof ticket.status === "string" ? ticket.status.trim() : "";
  if (!summary || summary.length > 5000 || !status || status.length > 200) {
    invalidInput(`Ticket ${key} must have a summary (up to 5000 characters) and status (up to 200 characters).`);
  }

  const normalized = { key, summary, status };
  for (const field of ["priority", "assignee", "updated"]) {
    if (ticket[field] !== undefined) {
      if (typeof ticket[field] !== "string" || ticket[field].length > 500) {
        invalidInput(`Ticket ${key} has an invalid ${field} value.`);
      }
      normalized[field] = ticket[field].trim();
    }
  }

  return normalized;
}

function storageDirectory() {
  const copilotHome = process.env.COPILOT_HOME || path.join(os.homedir(), ".copilot");
  return path.join(copilotHome, "extension-data", CANVAS_ID);
}

function storagePath(identity) {
  const identityHash = createHash("sha256")
    .update(`${identity.siteUrl.toLowerCase()}\n${identity.projectKey}`)
    .digest("hex");
  return path.join(storageDirectory(), `${identityHash}.json`);
}

function emptyRecord(identity) {
  return {
    format: FORMAT,
    version: FORMAT_VERSION,
    siteUrl: identity.siteUrl,
    projectKey: identity.projectKey,
    updatedAt: null,
    tickets: []
  };
}

function validateRecord(record, identity) {
  if (
    !record ||
    typeof record !== "object" ||
    record.format !== FORMAT ||
    record.version !== FORMAT_VERSION ||
    record.siteUrl !== identity.siteUrl ||
    record.projectKey !== identity.projectKey ||
    (record.updatedAt !== null && typeof record.updatedAt !== "string") ||
    !Array.isArray(record.tickets) ||
    record.tickets.length > MAX_TICKETS
  ) {
    throw new CanvasError("storage_corrupt", "The saved Jira ticket list is invalid or uses an unsupported format.");
  }

  try {
    const tickets = record.tickets.map((ticket) => normalizeTicket(ticket, identity.projectKey));
    if (new Set(tickets.map((ticket) => ticket.key)).size !== tickets.length) {
      throw new Error("Duplicate ticket keys.");
    }
    return { ...record, tickets };
  } catch {
    throw new CanvasError("storage_corrupt", "The saved Jira ticket list contains invalid ticket data.");
  }
}

export async function readTicketList(input) {
  const identity = validateIdentity(input);
  let contents;
  try {
    contents = await readFile(storagePath(identity), "utf8");
  } catch (error) {
    if (error.code === "ENOENT") {
      return emptyRecord(identity);
    }
    throw new CanvasError("storage_failed", "Unable to read the saved Jira ticket list.");
  }

  let record;
  try {
    record = JSON.parse(contents);
  } catch {
    throw new CanvasError("storage_corrupt", "The saved Jira ticket list is not valid JSON.");
  }
  return validateRecord(record, identity);
}

export async function saveTicketList(input) {
  const identity = validateIdentity(input);
  if (!Array.isArray(input.tickets) || input.tickets.length > MAX_TICKETS) {
    invalidInput(`tickets must be an array containing no more than ${MAX_TICKETS} issues.`);
  }

  const tickets = input.tickets.map((ticket) => normalizeTicket(ticket, identity.projectKey));
  if (new Set(tickets.map((ticket) => ticket.key)).size !== tickets.length) {
    invalidInput("tickets must not contain duplicate issue keys.");
  }

  const record = {
    format: FORMAT,
    version: FORMAT_VERSION,
    ...identity,
    updatedAt: new Date().toISOString(),
    tickets
  };
  const target = storagePath(identity);
  const temporary = `${target}.${process.pid}.${randomUUID()}.tmp`;

  try {
    await mkdir(storageDirectory(), { recursive: true });
    await writeFile(temporary, JSON.stringify(record), { encoding: "utf8", flag: "wx" });
    await rename(temporary, target);
  } catch {
    throw new CanvasError("storage_failed", "Unable to save the Jira ticket list.");
  }

  return record;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

export function renderTicketList(identity, record) {
  const rows = record.tickets.map((ticket) => {
    const issueUrl = `${identity.siteUrl}/browse/${encodeURIComponent(ticket.key)}`;
    return `<tr>
      <td><a href="${escapeHtml(issueUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(ticket.key)}</a></td>
      <td>${escapeHtml(ticket.summary)}</td>
      <td>${escapeHtml(ticket.status)}</td>
      <td>${escapeHtml(ticket.priority || "Not set")}</td>
      <td>${escapeHtml(ticket.assignee || "Unassigned")}</td>
      <td>${escapeHtml(ticket.updated || "Not provided")}</td>
    </tr>`;
  }).join("");

  const emptyState = record.tickets.length === 0
    ? '<p id="empty-state">No tickets have been added yet. Ask the agent to retrieve Jira issues and publish them here.</p>'
    : "";
  const updatedLabel = record.updatedAt
    ? `Last refreshed ${escapeHtml(new Date(record.updatedAt).toLocaleString())}`
    : "Not yet refreshed";

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Jira tickets - ${escapeHtml(identity.projectKey)}</title>
    <style>
      :root { color-scheme: light dark; font-family: system-ui, sans-serif; }
      body { margin: 0; padding: 1.5rem; }
      main { max-width: 1100px; margin: 0 auto; }
      h1 { margin-bottom: .25rem; }
      .meta { color: GrayText; margin-top: 0; }
      .toolbar { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; margin: 1.25rem 0; }
      label { font-weight: 600; }
      input { font: inherit; padding: .5rem; min-width: 16rem; }
      input:focus-visible, a:focus-visible { outline: 3px solid #579dff; outline-offset: 2px; }
      .table-wrap { overflow-x: auto; }
      table { width: 100%; border-collapse: collapse; text-align: left; }
      caption { text-align: left; font-weight: 600; padding: .5rem 0; }
      th, td { border-bottom: 1px solid GrayText; padding: .65rem .5rem; vertical-align: top; }
      th { white-space: nowrap; }
      td:nth-child(2) { min-width: 15rem; }
      #empty-state { padding: 1rem; border: 1px solid GrayText; border-radius: .35rem; }
    </style>
  </head>
  <body>
    <main>
      <h1>Jira tickets: ${escapeHtml(identity.projectKey)}</h1>
      <p class="meta"><a href="${escapeHtml(identity.siteUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(identity.siteUrl)}</a> · ${record.tickets.length} ${record.tickets.length === 1 ? "ticket" : "tickets"} · ${updatedLabel}</p>
      <div class="toolbar">
        <label for="ticket-filter">Filter tickets</label>
        <input id="ticket-filter" type="search" autocomplete="off" aria-controls="ticket-rows">
        <span id="filter-status" role="status" aria-live="polite"></span>
      </div>
      ${emptyState}
      <div class="table-wrap">
        <table>
          <caption>Issues in ${escapeHtml(identity.projectKey)}</caption>
          <thead><tr><th scope="col">Key</th><th scope="col">Summary</th><th scope="col">Status</th><th scope="col">Priority</th><th scope="col">Assignee</th><th scope="col">Updated</th></tr></thead>
          <tbody id="ticket-rows">${rows}</tbody>
        </table>
      </div>
    </main>
    <script>
      const filter = document.querySelector("#ticket-filter");
      const rows = [...document.querySelectorAll("#ticket-rows tr")];
      const status = document.querySelector("#filter-status");
      filter.addEventListener("input", () => {
        const query = filter.value.trim().toLocaleLowerCase();
        let visible = 0;
        for (const row of rows) {
          const matches = row.textContent.toLocaleLowerCase().includes(query);
          row.hidden = !matches;
          if (matches) visible += 1;
        }
        status.textContent = query ? visible + " of " + rows.length + " tickets shown" : "";
      });
    </script>
  </body>
</html>`;
}
