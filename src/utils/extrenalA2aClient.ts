import { fetch } from '@forge/api';

export interface ExternalA2aResult {
  triggered: boolean;
  status: 'connected' | 'skipped' | 'fallback';
  diagnosticReport: string;
}

const LOG_TRACE_PATTERN =
  /(504|502|500|timeout|deadlock|connection pool|econnreset|sql|otel|span|latency|exception|traceback|stack|nullpointer|typeerror|oomkilled|pr #)/i;

export async function invokeExternalLogTraceAgent(
  issueKey: string,
  summary: string,
  redactedDescription: string,
  filteredComments: string[]
): Promise<ExternalA2aResult> {
  const combinedText = [summary, redactedDescription, ...filteredComments].join('\n');

  // Yellow Decision Diamond: Only delegate when log/trace/regression signals exist
  if (!LOG_TRACE_PATTERN.test(combinedText)) {
    return {
      triggered: false,
      status: 'skipped',
      diagnosticReport: 'Standard escalation: No stack traces or 5xx anomalies requiring external A2A triage.'
    };
  }

  const endpointUrl = (process.env.A2A_ENDPOINT_URL || '').trim();
  if (!endpointUrl) {
    return {
      triggered: true,
      status: 'fallback',
      diagnosticReport: '[Fallback: Native Triage] A2A_ENDPOINT_URL not configured in Forge variables.'
    };
  }

  const jsonRpcBody = {
    jsonrpc: '2.0',
    id: `forge-${issueKey}-${Date.now()}`,
    method: 'SendMessage',
    params: {
      message: {
        role: 'user',
        parts: [
          {
            text: `Issue: ${issueKey} - ${summary}\n\nDescription:\n${redactedDescription}\n\nLogs/Comments:\n${filteredComments.join('\n')}`
          }
        ]
      }
    }
  };

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(endpointUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(jsonRpcBody),
      signal: controller.signal
    });

    clearTimeout(timer);

    if (!response.ok) {
      return {
        triggered: true,
        status: 'fallback',
        diagnosticReport: `[Fallback: Native Triage] External A2A returned HTTP ${response.status}.`
      };
    }

    const rpcResponse = await response.json();
    const diagnosticText = (rpcResponse?.result?.parts || [])
      .map((p: any) => p?.text || '')
      .filter(Boolean)
      .join('\n');

    return {
      triggered: true,
      status: 'connected',
      diagnosticReport: diagnosticText || '[Fallback: Native Triage] Empty A2A diagnostic payload.'
    };
  } catch (err: any) {
    console.warn(`External A2A unreachable for ${issueKey}:`, err?.message || err);
    return {
      triggered: true,
      status: 'fallback',
      diagnosticReport: '[Fallback: Native Triage] External A2A service unreachable or timed out.'
    };
  }
}
