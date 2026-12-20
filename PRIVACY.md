Privacy Policy — Escalatel-T

Effective Date: December 20, 2026
Last Updated: December 20, 2026

1. Overview

Escalatel-T ("the App") is an Atlassian Forge and Rovo application designed to help engineering and support teams synthesize Jira escalation threads, assess SLA breach risk, correlate linked Confluence runbooks and Teamwork Graph relationships, and optionally delegate sanitized log/trace analysis to an external Agent-to-Agent (A2A) diagnostic service.
This Privacy Policy explains what data the App accesses, how it protects sensitive information, and how data is processed.

2. Information We Access

Escalatel-T only accesses data strictly required to perform user-initiated triage actions within your Atlassian Cloud site:
• Jira Issue Data (read:jira-work, write:jira-work, read:jira-user): Issue keys, summaries, descriptions, priority levels, timestamps, labels, and comment threads.
• Confluence & Teamwork Graph Metadata (read:page:confluence, read:graph:*): Linked Confluence recovery runbooks, related pull request references, and owning Atlassian team metadata connected to the target Jira issue.
• Authentication Context (read:app-user-token): Standard Atlassian Forge user/app authorization tokens required to execute actions within your site's permission boundaries.

3. Built-In PII & Credential Redaction

Before issue descriptions, comments, or log snippets are passed to AI models, Model Context Protocol (MCP) clients, or external A2A endpoints, Escalatel-T executes deterministic server-side redaction (pilRedactor) to mask:
• API keys, bearer tokens, and cloud credentials (e.g., Bearer tokens, sk_live_*, ghp_*, AKIA*).
• Database connection strings containing embedded credentials.
• External customer email addresses (while preserving internal team routing handles).

4. How Data Is Processed & Sub-Processors

• Atlassian Cloud (Forge & Rovo): Core execution, SLA risk calculation, Teamwork Graph queries, and Atlassian Document Format (ADF) comment write-back occur natively within Atlassian Cloud's serverless Forge runtime.
• External A2A Log & Trace Service (Optional): When enabled and triggered by stack traces, 5xx errors, or distributed trace anomalies, Escalatel-T transmits only redacted diagnostic text over encrypted HTTPS (JSON-RPC 2.0) to the configured A2A endpoint (A2A_ENDPOINT_URL). This external service processes the payload in memory to generate a root-cause hypothesis and does not persist customer records.
• Atlassian MCP (rovo:mcp): When an authorized developer connects an IDE (such as VS Code or Cursor) via Atlassian MCP, data is transmitted directly over OAuth 2.0-authenticated HTTPS sessions controlled by your Atlassian site permissions.

5. Data Storage & Retention

• No External Database: Escalatel-T does not operate an external database or retain copies of your Jira issues, Confluence pages, or logs outside Atlassian Cloud.
• In-Product Persistence: Generated escalation briefs and tracking labels (Escalatel-T-briefed) are written directly back to the originating Jira issue and remain subject to your organization's Atlassian Cloud retention policies.

6. Security & User Control

• All network communications use TLS/HTTPS encryption.
• Site administrators can review, restrict, or revoke the App's OAuth scopes and MCP tool availability at any time via Atlassian Admin (admin.atlassian.com) → Sites → Connected apps.
• Uninstalling the App immediately revokes all access tokens and permissions.

7. Open-Source License & Contact

Escalatel-T is released under the MIT License (see LICENSE).
For privacy questions, security disclosures, or support requests, please open an issue on our GitHub repository:
• Repository & Issues: https://github.com/<your-username>/Escalatel-T/issues
