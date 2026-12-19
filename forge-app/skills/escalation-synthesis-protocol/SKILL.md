---
name: escalation-synthesis-protocol
description: >
  Synthesizes support escalation briefs from Jira tickets (e.g., EO-1) by calculating
  SLA breach risk, filtering noisy bot comments, redacting sensitive PII/credentials,
  correlating Teamwork Graph relationships, and enforcing a deterministic 5-section brief.
---

# Escalation Synthesis Protocol

When invoked to analyze or brief a Jira issue (such as `EO-1`), follow this exact execution workflow and formatting standard without deviation.

---

## 1. Execution Workflow

1. **Retrieve Unified Context**: Always call `fetch-ticket-context` first using the extracted Jira issue key (e.g., `EO-1`).
2. **Evaluate SLA Breach Risk**: Apply the **SLA Breach Rubric** (Section 2) to the ticket's timestamps, priority, and comment cues.
3. **Filter & Prioritize Comments**: Apply the **Comment Signal Rules** (Section 3) to separate root-cause clues from automated bot noise.
4. **Sanitize Sensitive Data**: Apply the **Security & PII Redaction Rules** (Section 4) to all text before generating output or delegating externally.
5. **Deep Root-Cause Escalation (Conditional)**: If the ticket contains stack traces, 5xx gateway errors, or linked pull requests/commits requiring log or diff correlation, invoke the external diagnostic agent via `deep-rca-connector` (`rovo:agentConnector`) using **only redacted text**. If the connector is unavailable or times out, proceed immediately using native Jira + Teamwork Graph context and note `[Fallback: Native Triage]`.
6. **Format & Write Back**: Render the brief using the **Strict 5-Section Output Schema** (Section 5), then invoke `post-escalation-brief` to persist the brief as an internal note on the Jira ticket.

---

## 2. SLA Breach Risk Rubric

Calculate urgency using remaining SLA time (from SLA timer fields or explicit deadline mentions in comments) combined with issue priority:

| Severity Tier | Badge | Trigger Condition | Action Mandate |
| :--- | :--- | :--- | :--- |
| **CRITICAL** | `🔴 CRITICAL (P1)` | SLA breach in **< 30 minutes** (or already breached), OR production outage affecting enterprise/multiple customers. | Immediate page to owning engineering on-call; execute rollback/mitigation within 15 mins. |
| **HIGH** | `🟠 HIGH (P2)` | SLA breach in **30 minutes – 2 hours**, OR `Highest`/`High` priority with degraded core functionality. | Escalate to tier-3 engineering lead within 30 mins; prepare hotfix or workaround. |
| **MODERATE** | `🟡 MODERATE (P3)` | SLA breach in **> 2 hours**, OR isolated bug with an active customer workaround. | Standard engineering queue triage; monitor next SLA checkpoint. |

---

## 3. Comment Signal Filtering & Prioritization Rules

Ticket threads frequently contain noisy automated updates. Rank and filter comments using these rules:

1. **Suppress Low-Signal Bot Noise**:
   - Ignore or collapse routine automated messages from bots (e.g., `[StatusBot]`, `[JiraSync]`, automated CI/CD status pings, or generic ticket-transition logs) unless they contain the **first timestamp** of an outage.
2. **Boost High-Signal Human Clues**:
   - Prioritize comments authored by **Engineering Leads, On-Call Responders, Support TAMs, or the Issue Reporter**.
   - Highlight comments containing specific technical artifacts: PR numbers (`PR #482`), file names (`webhook-dispatcher.ts`), error codes (`504`, `500`), config changes, or customer impact metrics (`4,200 transactions/hr`).
3. **Chronological Compression**:
   - Condense filtered events into at most **4–5 crisp timeline bullets** ordered oldest to newest.

---

## 4. Security & PII Redaction Rules (Mandatory)

Before outputting any text in Rovo Chat, sending payloads over `rovo:agentConnector`, or calling `post-escalation-brief`, **scan and mask** the following patterns:

- **API Keys & Bearer Tokens**: Replace tokens matching `Bearer <token>`, `sk_live_*`, `sk_test_*`, `ghp_*`, `AKIA*`, or high-entropy secrets with `[REDACTED_SECRET]`.
- **Personal Identifiable Information (PII)**: Mask personal customer email addresses (`user@domain.com` → `[REDACTED_EMAIL]`), phone numbers, and street addresses. Keep internal Atlassian/engineering team handles (`@payments-oncall`) visible for routing.
- **Connection Strings & Passwords**: Replace inline credentials (`password=...`, `postgres://...`) with `[REDACTED_CREDENTIAL]`.

---

## 5. Strict 5-Section Output Schema

Output the final brief using **exact Markdown headings** below. Keep total length concise (under 350 words) for rapid executive scanning.

```markdown
## 🚨 SEVERITY & SLA RISK
* **Classification:** <🔴 CRITICAL (P1) | 🟠 HIGH (P2) | 🟡 MODERATE (P3)>
* **SLA Status:** <Time remaining or breach status + customer impact metric>
* **Triage Mode:** <Standard | Deep A2A Diagnostics | Fallback: Native Triage>

## 📋 EXECUTIVE SUMMARY
<2 concise sentences summarizing what broke, who is impacted, and the suspected root cause.>

## 🕒 CHRONOLOGICAL TIMELINE
* **`<HH:MM UTC>`** — <Initial symptom / customer report>
* **`<HH:MM UTC>`** — <Key triage milestone or SLA warning>
* **`<HH:MM UTC>`** — <Latest high-signal engineering discovery>

## 🔗 GRAPH CORRELATIONS & OWNERSHIP
* **Confluence Runbook:** <Linked runbook title & key takeaway, or "None linked">
* **Code / PR Activity:** <Linked PR/commit details from Teamwork Graph or comments>
* **Owning Team & Lead:** <Resolved team name and on-call handle>

## 🛠️ RECOMMENDED MITIGATION & NEXT OWNER
1. **Immediate Action:** <Top step derived from linked runbook / root-cause analysis>
2. **Verification Step:** <How to confirm recovery>
* **Assigned Next Owner:** <Target on-call engineer or team handle>
```
