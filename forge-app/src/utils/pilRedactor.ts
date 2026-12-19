export function redactSensitiveData(input: string): string {
  if (!input) return '';

  return input
    // Mask Bearer tokens and common API key prefixes
    .replace(/Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, 'Bearer [REDACTED_SECRET]')
    .replace(/\b(sk_live_|sk_test_|ghp_|gho_|AKIA|xoxb-|xoxp-)[A-Za-z0-9\-_]+/g, '[REDACTED_SECRET]')
    // Mask inline connection strings / passwords
    .replace(/(password|passwd|secret|token|api_key)\s*[:=]\s*['"]?[^\s'"]+['"]?/gi, '$1=[REDACTED_CREDENTIAL]')
    .replace(/(postgres|mysql|mongodb):\/\/[^\s]+/gi, '[REDACTED_CONNECTION_URI]')
    // Mask customer emails while preserving internal team mentions (@payments-oncall)
    .replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, '[REDACTED_EMAIL]');
}

export function extractPlainTextFromAdf(adfNode: any): string {
  if (!adfNode) return '';
  if (typeof adfNode === 'string') return adfNode;
  if (adfNode.type === 'text' && adfNode.text) return adfNode.text;
  if (Array.isArray(adfNode.content)) {
    return adfNode.content
      .map((child: any) => extractPlainTextFromAdf(child))
      .join(adfNode.type === 'paragraph' ? '\n' : ' ')
      .trim();
  }
  return '';
}
