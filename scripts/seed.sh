cd forge-app

# 1. Set your Atlassian site URL, login email, and API token
export JIRA_BASE_URL="<YOUR-ATLASSIAN-DEPLOYMENT-SITE>"
export JIRA_EMAIL="your-email@example.com"
export JIRA_API_TOKEN="your-copied-api-token"
export DEMO_SCENARIO_KEYS="<ESISTING TASK KEYS>"


# 3. Execute the TypeScript script directly
npx tsx ../forge-app/scripts/seedDemo.ts