import json
from fastapi.testclient import TestClient
from server import app

client = TestClient(app, client=("https://fastapi-example-wy7e.onrender.com", 10000))


def post_rpc(text: str, method: str = "SendMessage"):
    return client.post(
        "/a2a",
        json={
            "jsonrpc": "2.0",
            "id": "req-1",
            "method": method,
            "params": {"message": {"role": "user", "parts": [{"text": text}]}},
        },
    )


def test_agent_card():
    res = client.get("/.well-known/agent.json")
    assert res.status_code == 200
    data = res.json()
    assert data["name"] == "Log & Trace RCA Agent"
    assert data["capabilities"]["streaming"] is True


def test_db_pool_log_route():
    res = post_rpc("trace_id=9f8e7d6c5b4a3210 ERROR connection pool exhausted on postgres")
    reply = res.json()["result"]["parts"][0]["text"]
    assert "Database & Pool Trace Diagnostic" in reply
    assert "9f8e7d6c5b4a3210" in reply


def test_gateway_span_route():
    res = post_rpc("504 Gateway Timeout on otel span ingress-proxy")
    assert "Distributed Trace & Gateway Diagnostic" in res.json()["result"]["parts"][0]["text"]


def test_stack_trace_route():
    res = post_rpc("Traceback: TypeError in worker pod, OOMKilled")
    assert "Stack Trace & Exception Diagnostic" in res.json()["result"]["parts"][0]["text"]


def test_fallback_route():
    res = post_rpc("General service health notice on staging")
    assert "Log Correlation Summary" in res.json()["result"]["parts"][0]["text"]


def test_streaming_sse():
    with client.stream("POST", "/a2a", json={
        "jsonrpc": "2.0",
        "id": "s-1",
        "method": "SendStreamingMessage",
        "params": {"message": {"role": "user", "parts": [{"text": "502 upstream span error"}]}},
    }) as res:
        assert res.status_code == 200
        frames = [
            json.loads(line.removeprefix("data: "))
            for line in res.iter_lines()
            if line.startswith("data: ")
        ]
    assert len(frames) >= 2
    assert frames[-1]["result"]["final"] is True
    assert frames[-1]["result"]["status"]["state"] == "completed"


def test_bad_json():
    res = client.post("/a2a", content="{bad", headers={"Content-Type": "application/json"})
    assert res.status_code == 400
    assert res.json()["error"]["code"] == -32700
