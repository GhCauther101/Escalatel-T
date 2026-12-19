import api, { route } from '@forge/api';
import { extractPlainTextFromAdf, redactSensitiveData } from '../utils/pilRedactor';
import { evaluateSlaRisk } from '../utils/slaCalculator';
import { fetchTeamworkGraphContext } from '../graph/queries';
import { invokeExternalLogTraceAgent } from '../utils/extrenalA2aClient';

export async function fetchContextHandler(payload: { issueKey: string }, context: any) {
  const issueKey = (payload.issueKey || '').trim().toUpperCase();
  if (!issueKey) {
    return { error: 'Missing required parameter: issueKey (e.g., EO-1).' };
  }

  // 1. Fetch Jira issue + comments
  const issueRes = await api
    .asApp()
    .requestJira(
      route`/rest/api/3/issue/${issueKey}?fields=summary,description,priority,status,created,updated,assignee,reporter,comment,components`
    );

  if (!issueRes.ok) {
    return {
      error: `Failed to fetch Jira issue ${issueKey}: HTTP ${issueRes.status}`
    };
  }

  const issue = await issueRes.json();
  const fields = issue.fields || {};

  const rawDescription = extractPlainTextFromAdf(fields.description);
  const sanitizedDescription = redactSensitiveData(rawDescription);

  // 2. Extract and sanitize comments while flagging likely bot noise
  const rawComments: any[] = fields.comment?.comments || [];
  const processedComments = rawComments.map((c) => {
    const author = c.author?.displayName || 'Unknown';
    const bodyText = redactSensitiveData(extractPlainTextFromAdf(c.body));
    const isBotNoise =
      /^\[(StatusBot|JiraSync|Automation)\]/i.test(bodyText) ||
      author.toLowerCase().includes('automation');

    return {
      id: c.id,
      author,
      created: c.created,
      isBotNoise,
      body: bodyText
    };
  });

  // 3. Evaluate deterministic SLA breach risk
  const combinedText = [
    fields.summary,
    sanitizedDescription,
    ...processedComments.map((c) => c.body)
  ].join('\n');

  const slaAssessment = evaluateSlaRisk(
    fields.priority?.name || 'Medium',
    fields.created,
    combinedText
  );

  // 4. Traverse Teamwork Graph for linked Confluence runbooks, PRs, and owning team
  const cloudId = context?.installContext?.split('/').pop() || '';
  const graphContext = await fetchTeamworkGraphContext(issue.id, issueKey, cloudId);
  const highSignalComments = processedComments
    .filter((c) => !c.isBotNoise)
    .map((c) => `[${c.author}]: ${c.body}`);

  const externalA2aDiagnostics = await invokeExternalLogTraceAgent(
    issueKey,
    fields.summary || '',
    sanitizedDescription,
    highSignalComments
  );

  // Include externalA2aDiagnostics in your returned object:

  return {
    issueKey,
    issueId: issue.id,
    summary: fields.summary,
    status: fields.status?.name,
    priority: fields.priority?.name,
    created: fields.created,
    updated: fields.updated,
    assignee: fields.assignee?.displayName || 'Unassigned',
    reporter: fields.reporter?.displayName || 'Unknown',
    description: sanitizedDescription,
    slaAssessment,
    comments: processedComments,
    teamworkGraph: graphContext, 
    externalA2aDiagnostics
  };
}


