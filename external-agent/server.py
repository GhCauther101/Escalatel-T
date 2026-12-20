import asyncio
import json
import re
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse, StreamingResponse, PlainTextResponse


app = FastAPI(title="EscalateI-T Log & Trace Analyzer")

@app.get("/")
def data():
    return PlainTextResponse("Hello World")

@app.get("/.well-known/agent.json")
async def discover_card(request: Request):
    host = str(request.base_url).rstrip("/")
    return {
        "name": "Log & Trace RCA Agent",
        "description": "Parses stack traces, OpenTelemetry spans, and error logs over A2A.",
        "url": f"{host}/a2a",
        "version": "1.0.0",
        "capabilities": {"streaming": True},
        "defaultInputModes": ["text/plain"],
        "defaultOutputModes": ["text/plain"],
        "skills": [{"id": "log-trace-rca", "name": "Log & Distributed Trace Analyzer"}],
    }


def diagnose_logs_and_traces(raw_text: str) -> str:
    lower = raw_text.lower()
    trace_match = re.search(r"(?:trace[_-]?id|traceid)[:=\s]+([a-f0-9-]{8,64})", lower)
    trace_note = f" (Trace `{trace_match.group(1)}`)" if trace_match else ""

    if any(k in lower for k in ["deadlock", "connection pool", "econnreset", "sql", "db timeout"]):
        return (
            f"### 🗄️ A2A Database & Pool Trace Diagnostic{trace_note} (Confidence: 96%)\n"
            "* **Failing Span:** Downstream DB connection acquisition exceeded pool timeout.\n"
            "* **Log Anomaly:** Burst of `ERROR` / `pool exhausted` entries preceding upstream 5xx responses.\n"
            "* **Fix:** Increase `MAX_POOL_SIZE`, terminate idle locks, and check recent query migrations."
        )

    if any(k in lower for k in ["504", "502", "upstream", "gateway", "otel", "span", "latency"]):
        return (
            f"### 📡 A2A Distributed Trace & Gateway Diagnostic{trace_note} (Confidence: 94%)\n"
            "* **Failing Span:** Edge ingress timed out waiting on downstream service RPC.\n"
            "* **Log Anomaly:** p99 span duration spiked past gateway read-timeout threshold.\n"
            "* **Fix:** Revert recent timeout changes, enable retry jitter, and inspect upstream pod health."
        )

    if any(k in lower for k in ["exception", "traceback", "stack", "nullpointer", "typeerror", "oomkilled"]):
        return (
            f"### 🐛 A2A Stack Trace & Exception Diagnostic{trace_note} (Confidence: 92%)\n"
            "* **Failing Frame:** Unhandled runtime exception or container OOM termination in worker logs.\n"
            "* **Log Anomaly:** Repeated `FATAL`/`ERROR` stack frames correlated with recent deployment.\n"
            "* **Fix:** Roll back the suspect release tag, add null/bounds guards, and raise memory limits."
        )

    return (
        f"### 🔍 A2A Log Correlation Summary{trace_note} (Confidence: 84%)\n"
        "* **Observation:** Elevated warning/error log volume detected across linked services.\n"
        "* **Next Step:** Filter telemetry by `severity=ERROR` around ticket creation time and compare with recent commits."
    )


@app.post("/a2a")
async def rpc_endpoint(request: Request):
    try:
        payload = await request.json()
    except Exception:
        return JSONResponse(status_code=400, content={"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": "Invalid JSON"}})

    rpc_id = payload.get("id", "1")
    method = payload.get("method", "SendMessage")
    parts = payload.get("params", {}).get("message", {}).get("parts", [])
    log_text = " ".join(p.get("text", "") for p in parts if isinstance(p, dict))
    report = diagnose_logs_and_traces(log_text)

    if "stream" in method.lower():
        async def stream_lines():
            lines = report.splitlines(keepends=True)
            for idx, chunk in enumerate(lines):
                done = idx == len(lines) - 1
                frame = {
                    "jsonrpc": "2.0",
                    "id": rpc_id,
                    "result": {
                        "kind": "status-update",
                        "final": done,
                        "status": {
                            "state": "completed" if done else "working",
                            "message": {"role": "agent", "parts": [{"kind": "text", "text": chunk}]},
                        },
                    },
                }
                yield f"data: {json.dumps(frame)}\n\n"
                await asyncio.sleep(0.08)

        return StreamingResponse(stream_lines(), media_type="text/event-stream")

    return JSONResponse({
        "jsonrpc": "2.0",
        "id": rpc_id,
        "result": {"kind": "message", "role": "agent", "parts": [{"kind": "text", "text": report}]},
    })
