Category Definition

Primary Track: Atlassian Forge & Rovo AI Agents

Escalatel-T is submitted under the Main Track (Atlassian Forge & Rovo AI Agents). The application is built natively on Atlassian Forge (nodejs26.x) and addresses incident triage overload in Jira by pairing an autonomous Rovo Agent (escalate-it-commander) with a portable Rovo Skill (skills/escalation-synthesis-protocol/SKILL.md). Together, they automate SLA breach risk evaluation, filter out automated bot noise, apply deterministic PII and credential redaction (pilRedactor.ts), and publish structured executive briefs back to Jira using native Atlassian Document Format (postEscalationBrief.ts).

Implemented Bonus Criteria & Platform Capabilities

To demonstrate an end-to-end workflow spanning support triage and engineering execution, we also implemented three bonus criteria available on the Atlassian platform:
1. Teamwork Graph Integration (requestGraph)
	• Scope Implemented: Queries the Atlassian Teamwork Graph from the Jira issue's ARI (api.asApp().requestGraph()) to automatically retrieve linked Confluence recovery runbooks, related pull requests, and owning Atlassian teams, supported by a Jira Remote Links and Confluence v2 REST fallback (forge-app/src/graph/queries.ts).
2. Agent-to-Agent (A2A v1.0) Interoperability (rovo:agentConnector)
	• Scope Implemented: Delegates PII-redacted diagnostic payloads over JSON-RPC 2.0 (SendMessage and streaming SSE SendStreamingMessage) to an external Python FastAPI Log & Trace Analyzer (a2a-agent/server.py) whenever stack traces, 5xx errors, or trace anomalies appear, merging its root-cause findings into the Jira brief (forge-app/src/utils/externalA2aClient.ts).
3. Atlassian Model Context Protocol (rovo:mcp)
	• Scope Implemented: Exposes fetch-ticket-context and post-escalation-brief as MCP tools (Escalatel-T-mcp in forge-app/manifest.yml and .vscode/mcp.json), enabling engineers in VS Code or Cursor to pull sanitized triage context into their local IDE and post resolution summaries back to Jira.

Future Development Projection

Building upon this hackathon prototype, our next development milestones focus on deeper observability and automation:
• Live APM & OpenTelemetry Integration: Connect the external A2A diagnostic agent directly to live telemetry backends (such as Datadog, Sentry, or Jaeger) for automated span lookup by trace ID.
• Recurring Incident Pattern Matching: Expand Teamwork Graph queries to surface historically resolved incidents with similar root causes and suggest proven remediation steps.
• Automated Hotfix Branch & PR Workflows via MCP: Allow engineers to trigger draft fix branches from their IDE and link pull requests back to the Jira escalation ticket automatically.
• Customizable Governance & Redaction Policies: Introduce project-level admin settings for custom PII/secret redaction rules and SLA escalation thresholds.

Supporting Materials

• Repository & Architecture: Full implementation, architecture diagram (research/diagram.svg), and setup documentation (README.md).
• Live Demonstration: End-to-end walkthrough on Jira issue EO-15 demonstrating secret redaction, Teamwork Graph context retrieval, external A2A log correlation, ADF comment write-back, and VS Code MCP handoff.