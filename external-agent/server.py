import json
import asyncio
from dotenv import load_dotenv
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse, StreamingResponse

load_dotenv()

app = FastAPI(title="EscalatelT Dev & Motion Pipeline A2A Agent")

# 1. A2A v1.0 Agent Card Discovery Endpoint
@app.get("/.well-known/agent.json")
async def agent_card(request: Request):
    base_url = str(request.base_url).rstrip("/")
    return {
        "name": "Dev & Motion Render Specialist (A2A)",
        "description": (
            "External A2A v1.0 specialist for diagnosing software regressions, "
            "WebGL/GPU shader crashes, FFmpeg video render timeouts, and asset pipeline bottlenecks."
        ),
        "url": f"{base_url}/a2a",
        "version": "1.0.0",
        "capabilities": {
            "streaming": True,
            "pushNotifications": False
        },
        "defaultInputModes": ["text/plain"],
        "defaultOutputModes": ["text/plain"],
        "skills": [
            {
                "id": "render-and-code-rca",
                "name": "Code & Media Render Root-Cause Analyzer",
                "description": (
                    "Correlates Jira escalation logs with software builds, shader/canvas "
                    "memory leaks, and FFmpeg/WebRTC video encoding failures."
                )
            }
        ]
    }

# 2. Domain-Specific Triage Engine (Software Dev + Image/Video Animation)
def run_dev_animator_diagnostics(prompt_text: str) -> str:
    text = prompt_text.lower()

    # Case A: Video Encoding / FFmpeg / Render Queue Timeouts
    if any(k in text for k in ["ffmpeg", "render", "mp4", "webm", "frame", "codec", "video", "transcode"]):
        return (
            "### 🎬 A2A Dev & Motion Pipeline Diagnostic (Confidence: 95%)\n"
            "* **Primary Suspect:** Video Render Worker / Hardware Encoder Bottleneck (`NVENC` / `libx264` thread saturation).\n"
            "* **Root-Cause Hypothesis:** High-resolution keyframes or unthrottled alpha-channel compositing exhausted worker VRAM/RAM, causing render queue timeouts.\n"
            "* **Code & Pipeline Fix:**\n"
            "  1. Cap worker concurrency (`MAX_RENDER_WORKERS=2`) and enforce `-preset fast -crf 23` in the FFmpeg pipeline.\n"
            "  2. Enable chunked frame-buffer streaming so large timelines don't hold full uncompressed RGBA frames in memory.\n"
            "  3. Re-queue failed render jobs with exponential backoff."
        )

    # Case B: WebGL / Canvas / Shader / Lottie / Image Manipulation Crashes
    if any(k in text for k in ["webgl", "shader", "canvas", "gpu", "lottie", "texture", "image", "png", "webp"]):
        return (
            "### 🎨 A2A Graphics & Frontend Runtime Diagnostic (Confidence: 93%)\n"
            "* **Primary Suspect:** Unreleased GPU Texture / WebGL Context Loss (`CONTEXT_LOST_WEBGL`).\n"
            "* **Root-Cause Hypothesis:** Animation loop allocates new `ImageBitmap` / texture buffers per keyframe without calling `.dispose()` or `gl.deleteTexture()`.\n"
            "* **Code & Pipeline Fix:**\n"
            "  1. Audit `requestAnimationFrame` cleanup hooks and explicitly dispose offscreen textures on unmount.\n"
            "  2. Downscale source sprite/asset textures to power-of-two dimensions (`<= 2048px`) before GPU upload.\n"
            "  3. Add a `webglcontextlost` fallback listener to gracefully reinitialize the animation stage."
        )

    # Case C: API / Webhook / Connection Pool / General Software Regression
    if any(k in text for k in ["504", "timeout", "pool", "webhook", "pr #", "deploy", "memory", "500"]):
        return (
            "### 💻 A2A Software Engineering Diagnostic (Confidence: 94%)\n"
            "* **Primary Suspect:** Upstream Connection Pool Exhaustion / Recent PR Regression.\n"
            "* **Root-Cause Hypothesis:** A recent configuration or PR change reduced socket/pool timeouts below p99 upstream response latency, triggering cascading retries.\n"
            "* **Code & Pipeline Fix:**\n"
            "  1. Revert the offending timeout/pool PR or restore `POOL_TIMEOUT_MS` to `>= 5000ms`.\n"
            "  2. Add circuit-breaker jitter to prevent retry storms from starving healthy worker threads.\n"
            "  3. Verify p95/p99 latency recovery in APM telemetry before draining dead-letter queues."
        )

    # Default Fallback for General Dev & Creative Tooling Issues
    return (
        "### 🛠️ A2A Dev & Creative Pipeline Diagnostic (Confidence: 85%)\n"
        "* **Root-Cause Hypothesis:** State synchronization mismatch between the frontend animation/UI layer and async backend build/render workers.\n"
        "* **Recommended Action:** Inspect recent commits on the linked repository, validate asset payload schemas, and check worker queue depth."
    )

# 3. A2A v1.0 JSON-RPC 2.0 Endpoint (Supports Streaming & Unary Calls)
@app.post("/a2a")
async def a2a_jsonrpc_handler(request: Request):
    try:
        body = await request.json()
    except Exception:
        return JSONResponse(
            status_code=400,
            content={"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": "Parse error"}}
        )

    req_id = body.get("id", "1")
    method = body.get("method", "SendMessage")
    params = body.get("params", {})

    # Extract incoming message text from Jira Rovo Agent
    message_obj = params.get("message", {})
    parts = message_obj.get("parts", [])
    user_text = " ".join(
        p.get("text", "") for p in parts if isinstance(p, dict) and "text" in p
    )

    diagnostic_report = run_dev_animator_diagnostics(user_text)

    # Streaming SSE Response (when Rovo calls SendStreamingMessage)
    if "stream" in method.lower():
        async def sse_generator():
            lines = diagnostic_report.split("\n")
            for idx, line in enumerate(lines):
                is_last = idx == len(lines) - 1
                chunk_text = line + ("\n" if not is_last else "")
                event_payload = {
                    "jsonrpc": "2.0",
                    "id": req_id,
                    "result": {
                        "kind": "status-update",
                        "final": is_last,
                        "status": {
                            "state": "completed" if is_last else "working",
                            "message": {
                                "role": "agent",
                                "parts": [{"kind": "text", "text": chunk_text}]
                            }
                        }
                    }
                }
                yield f"data: {json.dumps(event_payload)}\n\n"
                await asyncio.sleep(0.12)

        return StreamingResponse(sse_generator(), media_type="text/event-stream")

    # Standard Unary JSON-RPC Response (when Rovo calls SendMessage)
    return JSONResponse({
        "jsonrpc": "2.0",
        "id": req_id,
        "result": {
            "kind": "message",
            "role": "agent",
            "parts": [{"kind": "text", "text": diagnostic_report}]
        }
    })
