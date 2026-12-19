import api, { route } from '@forge/api';
import { redactSensitiveData } from '../utils/pilRedactor';

export interface GraphContext {
  runbooks: Array<{ id: string; title: string; excerpt: string; url: string }>;
  pullRequests: Array<{ title: string; status: string; url: string }>;
  owningTeam: string;
  graphSource: 'teamwork-graph-graphql' | 'remote-links-fallback';
}

export async function fetchTeamworkGraphContext(
  issueId: string,
  issueKey: string,
  cloudId: string
): Promise<GraphContext> {
  const issueAri = `ari:cloud:jira:${cloudId}:issue/${issueId}`;

  const query = `
    query EscalateltGraphTraversal($issueAri: ID!) {
      teamworkGraph {
        node(id: $issueAri) {
          ... on JiraIssue {
            id
            key
            relationships(first: 20) {
              edges {
                relationshipType
                node {
                  ... on ConfluencePage {
                    id
                    title
                    url
                    excerpt
                  }
                  ... on DevOpsPullRequest {
                    title
                    status
                    url
                  }
                  ... on AtlassianTeam {
                    displayName
                  }
                }
              }
            }
          }
        }
      }
    }
  `;

  try {
    const gqlRes = await api.asApp().requestGraph(query, { issueAri });
    const payload = await gqlRes.json();
    const edges = payload?.data?.teamworkGraph?.node?.relationships?.edges || [];

    const runbooks: GraphContext['runbooks'] = [];
    const pullRequests: GraphContext['pullRequests'] = [];
    let owningTeam = 'Unassigned Team';

    for (const edge of edges) {
      const target = edge?.node;
      if (!target) continue;

      if (target.title && target.excerpt !== undefined) {
        runbooks.push({
          id: target.id,
          title: target.title,
          excerpt: redactSensitiveData(target.excerpt || ''),
          url: target.url || ''
        });
      } else if (target.status && target.url) {
        pullRequests.push({
          title: target.title,
          status: target.status,
          url: target.url
        });
      } else if (target.displayName) {
        owningTeam = target.displayName;
      }
    }

    if (runbooks.length > 0 || pullRequests.length > 0) {
      return {
        runbooks,
        pullRequests,
        owningTeam,
        graphSource: 'teamwork-graph-graphql'
      };
    }
  } catch (err) {
    console.warn(`Teamwork Graph GraphQL fallback triggered for ${issueKey}:`, err);
  }

  // Fallback: Query Jira Remote Links + Confluence Page Body when Teamwork Graph EAP is disabled
  const remoteRes = await api.asApp().requestJira(route`/rest/api/3/issue/${issueKey}/remotelink`);
  const remoteLinks = remoteRes.ok ? await remoteRes.json() : [];

  const runbooks: GraphContext['runbooks'] = [];
  const pullRequests: GraphContext['pullRequests'] = [];
  let owningTeam = 'Payments Core Engineering (@payments-oncall)';

  for (const link of remoteLinks) {
    const url: string = link?.object?.url || '';
    const title: string = link?.object?.title || 'Linked Resource';

    if (url.includes('/wiki/') || link?.application?.type === 'com.atlassian.confluence') {
      const pageIdMatch = url.match(/pages\/(\d+)/);
      let excerpt = '';
      if (pageIdMatch) {
        const pageRes = await api
          .asApp()
          .requestConfluence(route`/wiki/api/v2/pages/${pageIdMatch[1]}?body-format=storage`);
        if (pageRes.ok) {
          const pageData = await pageRes.json();
          const rawHtml: string = pageData?.body?.storage?.value || '';
          excerpt = redactSensitiveData(rawHtml.replace(/<[^>]+>/g, ' ').slice(0, 600));
          const teamMatch = excerpt.match(/Owner Team:\s*([^\n]+)/i);
          if (teamMatch) owningTeam = teamMatch[1].trim();
        }
      }
      runbooks.push({ id: pageIdMatch?.[1] || 'unknown', title, excerpt, url });
    } else if (url.includes('github.com') || url.includes('bitbucket.org') || title.includes('PR')) {
      pullRequests.push({ title, status: 'MERGED / OPEN', url });
    }
  }

  return {
    runbooks,
    pullRequests,
    owningTeam,
    graphSource: 'remote-links-fallback'
  };
}
