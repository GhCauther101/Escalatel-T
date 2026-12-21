<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0052CC&height=200&section=header&text=Atlassian%20Codegeist%202026&fontSize=44&fontColor=ffffff&desc=Build%20on%20Forge%20%E2%80%A2%20Ship%20with%20Context&descSize=18&descAlignY=70" alt="Codegeist 2026 banner" width="100%"/>

<h1 align="center">
  <img src="./assets/logo/escalatel-t-192.png" alt="Escalatel-T logo" width="75" align="absmiddle"/>
  Escalatel-T
</h1>

**Brief your escalated tickets**

**A Forge app to summarise your tickets with high deepness of context.**

[![Codegeist 2026](https://img.shields.io/badge/Atlassian-Codegeist%202026-0052CC?style=for-the-badge&logo=atlassian&logoColor=white)](https://codegeist2026.devpost.com/)
[![Built on Forge](https://img.shields.io/badge/Built%20on-Atlassian%20Forge-0747A6?style=for-the-badge&logo=atlassian&logoColor=white)](https://developer.atlassian.com/platform/forge/)
[![Devpost](https://img.shields.io/badge/Devpost-Submission-003E54?style=for-the-badge&logo=devpost&logoColor=white)](https://codegeist2026.devpost.com/)

![Category](https://img.shields.io/badge/Category-REPLACE%20ME-6554C0?style=flat-square)
![Jira](https://img.shields.io/badge/Jira-0052CC?style=flat-square&logo=jira&logoColor=white)
![Confluence](https://img.shields.io/badge/Confluence-172B4D?style=flat-square&logo=confluence&logoColor=white)
![Rovo](https://img.shields.io/badge/Rovo-Agents-FF5630?style=flat-square)
![Teamwork Graph](https://img.shields.io/badge/Teamwork-Graph-00B8D9?style=flat-square)
![Node.js](https://img.shields.io/badge/Node.js-20.x-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)

</div>

---

## 📑 Table of Contents

1. [About Codegeist](#-about-codegeist)
2. [The Challenge](#-the-challenge)
3. [Project Overview](#-project-overview)
4. [Features](#-features)
5. [Category & Bonus Prizes](#-category--bonus-prizes)
6. [Architecture](#-architecture)
7. [System Requirements](#-system-requirements)
8. [Installation & Setup](#-installation--setup)
9. [Deployment](#-deployment)
10. [Sharing the App / Installation Link](#-sharing-the-app--installation-link-for-judges)
11. [Demo Video](#-demo-video)
12. [How It Meets the Main Technology Requirement](#-how-it-meets-the-main-technology-requirement)
13. [Submission Checklist](#-submission-checklist)
14. [Prizes](#-prizes)
15. [Resources](#-resources)
16. [Team & License](#-team--license)

---

## 🌍 About Codegeist

**Codegeist** is Atlassian's annual hackathon where developers from around the world unleash creativity on **Forge**, Atlassian's serverless app development platform. By extending Atlassian products with custom apps and integrations, participants reimagine how teams plan, track, and deliver work.

🔗 **Event page:** <https://codegeist2026.devpost.com/>

## 🎯 The Challenge

> AI can think. But knowing what to do, really knowing, takes context.

Atlassian's **Teamwork Graph** connects goals, work, people, decisions, and outcomes like associative memory for your organization. It gives teams a shared understanding of who's doing what, what's already been decided, and what needs to happen next.

The challenge: **build an app on Atlassian's Forge platform that uses that context to help teams ship with confidence**, whether that means surfacing the right knowledge at the right moment, connecting work across silos, or turning organizational data into a decision that actually moves work forward.

---

## 💡 Project Overview

> Escalated Jira tickets bury engineers in noise while the SLA clock runs. Escalatel-T is a Rovo agent that turns each ticket into a clear, secret-free brief with runbooks and owners from Teamwork Graph, in Jira and in VS Code.

| | |
|---|---|
| **Project name** | Escalatel-T |
| **Tagline** | Escalation brief agent to support in Jira. |
| **Problem** | 	When a high-priority ticket is escalated, it quickly fills with dozens of comments: bot noise, half-pasted logs, and sometimes leaked secrets or customer data, all while an SLA clock runs. The on-call engineer loses critical minutes scrolling the thread, hunting for the right runbook, working out who owns the service, and copying context into their editor. |
| **Solution** | 	Escalatel-T is a Rovo agent that turns an escalated Jira ticket into a short, action-ready brief. It scores SLA risk, filters out noise, masks secrets before any model or external call, pulls linked Confluence runbooks, pull requests and the owning team from Teamwork Graph, and can hand redacted logs to an external A2A specialist for a root-cause hypothesis. The brief is posted back to the issue, and the same context is available in VS Code through MCP. |
| **Target users** | Support and incident-response teams and software developers teams  |
| **Atlassian products used** | Jira, Confluence, Teamwork Graph, Rovo (agent, skill, agent connector, MCP) |

## ✨ Features

- 🔎 **Context-aware insights**: surfaces the right knowledge at the right moment
- 🔗 **Cross-silo connections**: links work across Jira and Confluence
- 🤖 **Rovo agent / actions**: describe your agent, skills, and actions
- 🧠 **Teamwork Graph**: describe what data you read from or write into the graph

---

## Screenshots

<table>
  <tr>
    <th colspan="2" align="center">Jira support</th>
  </tr>
  <tr>
    <td width="50%"><img src="assets/screens/preview-1.png" alt="Jira support: escalated ticket EO-15"/></td>
    <td width="50%"><img src="assets/screens/preview-2.png" alt="Jira support: escalation brief posted as a comment"/></td>
  </tr>
  <tr>
    <th colspan="2" align="center">Rovo chat</th>
  </tr>
  <tr>
    <td width="50%"><img src="assets/screens/preview-4.png" alt="Rovo chat: generating the escalation brief"/></td>
    <td width="50%"><img src="assets/screens/preview-5.png" alt="Rovo chat: brief with redacted secrets"/></td>
  </tr>
  <tr>
    <th colspan="2" align="center">VS Code</th>
  </tr>
  <tr>
    <td width="50%"><img src="assets/screens/preview-6.png" alt="VS Code: MCP tool call"/></td>
    <td width="50%"><img src="assets/screens/preview-7.png" alt="VS Code: escalation context returned"/></td>
  </tr>
</table>

---

## 🎬 Demo Video
For more explicit details watch YouTube video.

**Video link:**

<a href="https://www.youtube.com/watch?v=VIDEO_ID">
  <img src="https://img.shields.io/badge/YouTube-Watch%20Demo-FF0000?style=for-the-badge&logo=youtube&logoColor=white" alt="Watch the Escalatel-T demo on YouTube"/>
</a>

---

## 🏗️ Architecture

<p align="center">
  <a href="assets/architecture.svg">
    <img src="assets/architecture.svg" alt="Escalatel-T architecture diagram" width="100%"/>
  </a>
</p>


**Flow in brief**

1. The support / incident lead prompts the `rovo:agent` (`escalate-it-commander`), for example *"Brief EO-1"*.
2. `rovo:action` `fetch-ticket-context` pulls the ticket and runs a **Teamwork Graph** hop query (Jira SLA timers and comments, Confluence runbooks and past post-mortems, linked PRs, commits and owning team).
3. `rovo:skill` `escalation-synthesize-protocol` checks SLA breach risk, prioritises high-signal comments and enforces security and PII rules.
4. If the issue involves complex logs or a code regression, `rovo:agentConnector` (A2A, JSON-RPC 2.0) hands it to an external specialist root-cause agent and gets a hypothesis back.
5. The app synthesises a 5-section brief with secrets redacted and a formal severity, then `post-escalation-brief` writes it back to Jira.
6. The brief is rendered in Rovo Chat, and exposed with graph context to engineers in their IDE through the Atlassian MCP server.

**Forge modules used:** `rovo:agent`, `rovo:action`, `rovo:skill`, `rovo:agentConnector`, `rovo:mcp`

---

## 🖥️ System Requirements

### Accounts & access

- An **Atlassian Cloud site** (free developer site is fine): <https://developer.atlassian.com/platform/forge/getting-started/>
- An **Atlassian account** with admin rights on that site

### Software

| Requirement | Version / Notes |
|---|---|
| **Node.js** | Latest LTS version supported by Forge (check the [Forge docs](https://developer.atlassian.com/platform/forge/getting-started/)) |
| **npm** | Bundled with Node.js |
| **Forge CLI** | `npm install -g @forge/cli` |
| **Git** | Any recent version |
| **OS** | macOS, Linux, or Windows |
| **Browser** | Current Chrome, Edge, Firefox, or Safari |
| **Docker** | Only if you run a remote agent or backend locally (e.g. Forge Remote / Assignable Agents) |

### Optional

- A **tunnel tool** for `forge tunnel` (installed with Docker or the Forge CLI, depending on your setup)
- Access to **Rovo** on your Atlassian site for agent features
- Credentials for any externally hosted AI agent used with Forge Remote Agents

---

## ⚙️ Installation & Setup

```bash
# 1. Clone the repository
git clone https://github.com/GhCauther101/Escaltel-T.git
cd Escaltel-T

# 2. Install the Forge CLI (once)
npm install -g @forge/cli

# 3. Log in to Forge
forge login

# 4. Install dependencies
npm install

# 5. Register the app (first time only, generates a new app ID)
forge register

```

### Local development

```bash
# Hot-reload against your Atlassian site
forge tunnel

# Lint your manifest
forge lint
```

---

## 🚢 Deployment

```bash
# Set url for your external agent (if needed)
forge variables set -e production A2A_ENDPOINT_URL <EXTERNAL-AGENT-URL>

# Build and deploy to the development environment
forge deploy

# Install on your Atlassian site (first time)
forge install
# Choose product (Jira / Confluence / ...) and enter your site URL

# After changing scopes or permissions in manifest.yml
forge install --upgrade
```

### Environments

| Environment | Command | Purpose |
|---|---|---|
| Development | `forge deploy -e development` | Day-to-day testing |
| Staging | `forge deploy -e staging` | Pre-submission verification |
| Production | `forge deploy -e production` | Final submission / Marketplace |

### Useful commands

```bash
forge logs          # view runtime logs
forge deploy --verbose
forge install:list  # list installations
```

---

## 🔗 Sharing the App / Installation Link for Judges

Judges and the review team need an installation link to test your app. Follow Atlassian's guide, **"Start sharing your app"**, to generate one:

<https://developer.atlassian.com/platform/forge/distributing-your-apps/>
https://developer.atlassian.com/console/install/83dae1ce-2d8c-4453-ac41-05376e342d33?signature=AYABeMeNB0PxazOAEZiRjWAcnwoAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBVqEIVraB%2BPAUzb0i5D3x0wAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDNkEAfABQeSTQZqR3QIBEIA7Sg75AA6fNQDR0K8jpNDrGGwkFWc0EYEK%2Ft1vnLy1R7JIZprao9On0W7SVfbYoZRx8Sxj7GBayceC1icAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgGPluEMs%2FN%2F8xsjnGQannc0AAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMDN8kmII6iEHs%2F55AAgEQgDsGnS6Ie5g4dGIMmOo5WmG43ApAtP1GZOwWuNPfx3M34afXhYEzrI%2FXBSb3bL3yNeU4sKPSkGPth5u%2BVgAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAWc86Remlh7yjcKMAaTZPbkAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAxjMbiofCbZkuwHMnQCARCAO3WoOF7cDDQlrYUJaHjXgaCwGio%2Fs82FuXGuYr8YZbhDFYvT1MPPhKFAqKxVGxhWeMAa6rJdn5ubfr1%2FAgAAAAAMAAAQAAAAAAAAAAAAAAAAAL1lRWCyyJubfymx%2FhMxhrz%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADIywbQMvS2qcAaRDDlyDPDkHVqwLmOKpg2fXIW7X62ylCQYW9RCSocaHG972XixBtrVzmIuwUjfkWUxCJwvfXjqAs8%3D&product=jira&product=confluence

```bash
forge install --upgrade        # make sure the latest version is deployed
# Generate the distribution / installation link from the Developer Console
```

**Installation link:** `PASTE LINK HERE`

**Test instructions for judges:**

1. Open the installation link and install on a test site.
2. _Describe where the app appears (e.g. Jira issue panel, Confluence page, Rovo agent list)._
3. _Describe the exact steps to see the main feature._
4. _List any test credentials, sample data, or setup needed._

---

## ✅ How It Meets the Main Technology Requirement

The app is built on **Atlassian Forge** and integrates with the following Atlassian products or platform capabilities:

- [x] Jira
- [x] Confluence
- [x] Teamwork Graph
- [x] Rovo

> Escalatel-T is a Forge app. A Rovo agent and skill call two Forge actions: one reads the Jira issue, redacts secrets, scores SLA risk and queries Teamwork Graph (via requestGraph) for linked Confluence runbooks, pull requests and the owning team; the other posts the finished brief back to Jira as an ADF comment. A Rovo agent connector sends redacted logs to an external specialist agent over A2A, and the same actions are exposed as MCP tools (rovo:mcp) so engineers can use them from VS Code.

---

## 📋 Submission Checklist

- [x] **Access:** installation link and instructions provided for judges
- [ ] **Demo video:** under 5 minutes, public on YouTube
- [x] **Category:** [Category definition, with supporting materials](./docs/Category.md)
- [x] **Explanation:** [Description of how the project meets the main technology requirement](./docs/Challenges.md)
- [x] **Submit:** entire Devpost form completed before the deadline

---

## 👥 Team & License

| Name | Role | Contact |
|---|---|---|
| Ildar | Developer | [Email me](mailto:IldarKarachai@outlook.com) / [GitHub](https://github.com/GhCauther101) |

Released under the **MIT License**. See [`LICENSE`](./LICENSE) for details.

---

<div align="center">
<img src="https://capsule-render.vercel.app/api?type=waving&color=0052CC&height=100&section=footer" alt="footer" width="100%"/>

**Built with ❤️ on Atlassian Forge for Codegeist 2026**

</div>
