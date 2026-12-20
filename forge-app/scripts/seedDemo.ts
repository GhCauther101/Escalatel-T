/**
 * Escalatel-T Multi-Ticket Demo Reset & Seeder Script
 *
 * Resets and seeds multiple Jira issues (e.g., EO-15, EO-16, EO-17) with distinct
 * escalation scenarios to demonstrate:
 *   1. Critical P1 + Secret Redaction + DB Pool A2A Diagnostics
 *   2. High P2 + Distributed Trace / Gateway Timeout A2A Diagnostics
 *   3. Moderate P3 + Standard Native Triage (A2A Skipped cleanly)
 *
 * Usage:
 *   npx tsx scripts/seedDemo.ts
 *   # Or override target keys:
 *   $env:DEMO_SCENARIO_KEYS="EO-15,EO-1,EO-2"; npx tsx scripts/seedDemo.ts
 */

const JIRA_BASE_URL = (process.env.JIRA_BASE_URL || 'https://atlassian.net').replace(/\/$/, '');
const JIRA_EMAIL = process.env.JIRA_EMAIL || '';
const JIRA_API_TOKEN = process.env.JIRA_API_TOKEN || '';

if (!JIRA_EMAIL || !JIRA_API_TOKEN) {
  console.error('❌ Missing JIRA_EMAIL or JIRA_API_TOKEN in your environment variables.');
  process.exit(1);
}

const authHeader = 'Basic ' + Buffer.from(`${JIRA_EMAIL}:${JIRA_API_TOKEN}`).toString('base64');

interface DemoScenario {
  defaultKey: string;
  label: string;
  description: string;
  comments: string[];
}

const SCENARIOS: DemoScenario[] = [
  {
    defaultKey: 'EO-15',
    label: 'Critical P1 (DB Pool Exhaustion + Secret Leak + A2A)',
    description:
      'Production payment webhook gateway returning HTTP 504 Gateway Timeout for enterprise checkout traffic. ' +
      'Debug header leaked in staging capture: Authorization: Bearer sk_live_998877665544332211aabbcc. ' +
      'Customer email reported: alex.mercer@enterprise-client.io. SLA breach in 22 minutes.',
    comments: [
      '[StatusBot] Automated healthcheck #4412: Retry queue depth exceeded threshold on edge-ingress.',
      '[JiraSync] Mirroring ticket status to Slack #inc-2026-payments (automated sync).',
      'On-call SRE (@payments-oncall): Correlated trace_id=9f8e7d6c5b4a3210 — upstream postgres connection pool exhausted after PR #482 reduced POOL_TIMEOUT_MS from 5000ms to 250ms. See Confluence runbook for rollback.',
    ],
  },
  {
    defaultKey: 'EO-16',
    label: 'High P2 (OpenTelemetry Span Latency + Gateway 502)',
    description:
      'Regional API ingress reporting intermittent HTTP 502 Bad Gateway errors on /v2/orders/sync. ' +
      'High latency observed across upstream mesh proxy. SLA target: 2 hours.',
    comments: [
      '[StatusBot] Alert #8821 triggered: p99 upstream span latency > 4800ms.',
      'Platform Lead (@core-infra): Captured otel span trace_id=a1b2c3d4e5f67890 showing edge ingress timing out waiting on downstream inventory RPC.',
    ],
  },
  {
    defaultKey: 'EO-17',
    label: 'Moderate P3 (Standard Triage — Native Fallback / A2A Skipped)',
    description:
      'Enterprise admin reported CSV export column alignment mismatch in the monthly billing report UI. ' +
      'No service outage or backend errors reported.',
    comments: [
      '[JiraSync] Linked customer support conversation #90412.',
      'TAM (@support-lead): Verified reproduction steps in Chrome 131; cosmetic formatting regression in export template.',
    ],
  },
];

function toAdfParagraph(text: string) {
  return {
    type: 'doc',
    version: 1,
    content: [
      {
        type: 'paragraph',
        content: [{ type: 'text', text }],
      },
    ],
  };
}

async function jiraFetch(path: string, init: RequestInit = {}) {
  return fetch(`${JIRA_BASE_URL}${path}`, {
    ...init,
    headers: {
      Authorization: authHeader,
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });
}

async function resetAndSeedTicket(issueKey: string, scenario: DemoScenario) {
  console.log(`\n🔄 Processing ${issueKey} — [${scenario.label}]...`);

  // 1. Delete old EscalateIT briefs and previous demo seed comments
  const commentsRes = await jiraFetch(`/rest/api/3/issue/${issueKey}/comment`);
  if (!commentsRes.ok) {
    console.warn(`⚠️  Skipping ${issueKey}: Could not fetch issue (HTTP ${commentsRes.status}). Make sure ${issueKey} exists in Jira.`);
    return;
  }

  const commentsData = await commentsRes.json();
  const existingComments: any[] = commentsData.comments || [];

  for (const comment of existingComments) {
    const rawJson = JSON.stringify(comment.body || {});
    if (
      rawJson.includes('ESCALATE-IT AUTOMATED BRIEF') ||
      rawJson.includes('[StatusBot]') ||
      rawJson.includes('[JiraSync]') ||
      rawJson.includes('trace_id=') ||
      rawJson.includes('TAM (@support-lead)')
    ) {
      const delRes = await jiraFetch(`/rest/api/3/issue/${issueKey}/comment/${comment.id}`, {
        method: 'DELETE',
      });
      if (delRes.ok) {
        console.log(`   🗑️  Deleted old comment ${comment.id}`);
      }
    }
  }

  // 2. Remove 'escalateit-briefed' label and update description
  const updateRes = await jiraFetch(`/rest/api/3/issue/${issueKey}`, {
    method: 'PUT',
    body: JSON.stringify({
      update: {
        labels: [{ remove: 'escalateit-briefed' }],
      },
      fields: {
        description: toAdfParagraph(scenario.description),
      },
    }),
  });

  if (!updateRes.ok) {
    console.warn(`   ⚠️  Failed to update ${issueKey} fields: HTTP ${updateRes.status}`);
    return;
  }
  console.log(`   🏷️  Reset label & updated description on ${issueKey}`);

  // 3. Seed scenario comments
  for (const text of scenario.comments) {
    const postRes = await jiraFetch(`/rest/api/3/issue/${issueKey}/comment`, {
      method: 'POST',
      body: JSON.stringify({ body: toAdfParagraph(text) }),
    });
    if (postRes.ok) {
      console.log(`   💬 Added comment: "${text.slice(0, 56)}..."`);
    }
  }

  console.log(`   ✅ ${issueKey} ready!`);
}

async function runAll() {
  const customKeys = (process.env.DEMO_SCENARIO_KEYS || '')
    .split(',')
    .map((k) => k.trim().toUpperCase())
    .filter(Boolean);

  console.log(`🚀 Seeding EscalateIT demo scenarios on ${JIRA_BASE_URL}...`);

  for (let i = 0; i < SCENARIOS.length; i++) {
    const scenario = SCENARIOS[i];
    const targetKey = customKeys[i] || scenario.defaultKey;
    await resetAndSeedTicket(targetKey, scenario);
  }

  console.log('\n🎉 Multi-ticket demo environment is ready!');
}

runAll().catch((err) => {
  console.error('❌ Multi-ticket seed failed:', err);
  process.exit(1);
});
