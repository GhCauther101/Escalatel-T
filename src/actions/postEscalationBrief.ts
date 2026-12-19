import api, { route } from '@forge/api';
import { buildEscalationBriefAdf } from '../utils/adfFormatter';
import { redactSensitiveData } from '../utils/pilRedactor';

interface PostBriefInput {
  issueKey: string;
  severity: string;
  briefMarkdown: string;
  targetOwner?: string;
}

export async function postBriefHandler(payload: PostBriefInput) {
  const issueKey = (payload.issueKey || '').trim().toUpperCase();
  if (!issueKey || !payload.briefMarkdown) {
    return { error: 'issueKey and briefMarkdown are required.' };
  }

  // Defense-in-depth redaction before writing back to Jira
  const safeBrief = redactSensitiveData(payload.briefMarkdown);
  const adfBody = buildEscalationBriefAdf(
    payload.severity || 'HIGH (P2)',
    safeBrief,
    payload.targetOwner
  );

  // 1. Post structured ADF comment onto the Jira ticket
  const commentRes = await api
    .asApp()
    .requestJira(route`/rest/api/3/issue/${issueKey}/comment`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ body: adfBody })
    });

  if (!commentRes.ok) {
    const errText = await commentRes.text();
    return {
      error: `Failed to post escalation brief to ${issueKey}: ${commentRes.status} - ${errText}`
    };
  }

  const createdComment = await commentRes.json();

  // 2. Add 'escalatelt-briefed' label for tracking and MCP filtering
  await api.asApp().requestJira(route`/rest/api/3/issue/${issueKey}`, {
    method: 'PUT',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      update: {
        labels: [{ add: 'escalatelt-briefed' }]
      }
    })
  });

  return {
    success: true,
    issueKey,
    commentId: createdComment.id,
    message: `Escalation brief successfully posted to ${issueKey}.`
  };
}
