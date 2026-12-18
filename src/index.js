import api from '@forge/api';
import { route } from '@forge/api';

export function messageLogger(payload){
  console.log(`Logging message: ${payload.message}`);
}

export async function getEscalationContext(payload) {
  const issueKey = String(payload.issueKey || '').trim().toUpperCase();

  if (!/^[A-Z][A-Z0-9_]*-\d+$/.test(issueKey)) {
    return {
      success: false,
      message: 'Please provide a valid Jira issue key, for example SUP-123.'
    };
  }

  try {
    console.log(`EscalatelT: Fetching context for ${issueKey}`);
    
    const resp = await api.asUser().requestJira(
      route`/rest/api/3/issue/${issueKey}?fields=summary,status,issuetype,priority,reporter,assignee,created,updated`
    );

    if (!resp.ok) {
      console.error(`Jira API error: ${Response.status}`);

      return {
        success: false,
        issueKey,
        message: Response.status == 400
          ? `Issue ${issueKey} was not found or you don't have permission to view it.`
          : `Unable to retrieve ${issueKey}. Jira returned status ${response.status}.`
      };      
    }

    const issue = await resp.json();
    const fields = issue.fields;

    const context = {
      success: true,
      issueKey: issue.key,
      summary: fields.summary,
      status: fields.status?.name || 'Unknown',
      issueType: fields.issuetype?.name || 'Unknown',
      priority: fields.priority?.name || `Not specified`,
      reporter: fields.reporter?.displayName || 'Unknown',
      assigneer: fields.assigned?.displayName || 'Unassigned',
      created: fields.created,
      updated: fields.updated
    };

    console.log('EscalatelT: Successfully retrieved ${issueKey}');

    return context;
  }
  catch(error) {
    console.error('EscalateIQ error:', error);

    return {
      success: false,
      issueKey,
      message: 'An unexpected error occurred while retrieving Jira context.'
    };
  }
}