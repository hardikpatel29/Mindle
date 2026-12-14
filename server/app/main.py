import secrets
import time
from datetime import date, datetime, timedelta
from collections import defaultdict
from fastapi import FastAPI, HTTPException, Request, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from .config import (
    ALLOWED_ORIGINS,
    RATE_LIMIT_PER_MINUTE,
    ADMIN_KEY,
    ADMIN_LOCKOUT_SECONDS,
    ADMIN_MAX_FAILURES,
)
from .db import get_db, init_db
from .analyzer import (
    sanitize_text,
    validate_answer,
    normalize_text,
    assign_q1_cluster,
    compute_q1_stats,
    analyze_q2_uniqueness,
)
from .analytics_service import compute_product_analytics

app = FastAPI(title="Mindle API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Lightweight sliding-window rate limiter (per IP)
_rate_buckets: dict[str, list[float]] = defaultdict(list)
_security_stats = {
    "blockedInputs": 0,
    "rateLimited": 0,
    "failedAdmin": 0,
}


def get_client_ip(request: Request) -> str:
    cf_ip = request.headers.get("cf-connecting-ip")
    if cf_ip:
        return cf_ip.strip()
    xff = request.headers.get("x-forwarded-for")
    if xff:
        return xff.split(",")[0].strip()
    return request.client.host if request.client else "local"


def check_rate_limit(request: Request):
    ip = get_client_ip(request)
    now = time.time()
    window_start = now - 60.0
    recent = [ts for ts in _rate_buckets.get(ip, []) if ts > window_start]
    if len(recent) >= RATE_LIMIT_PER_MINUTE:
        _rate_buckets[ip] = recent
        _security_stats["rateLimited"] += 1
        raise HTTPException(status_code=429, detail="Too many requests. Take a breath and try again.")
    recent.append(now)
    _rate_buckets[ip] = recent
    if len(_rate_buckets) > 5000:
        stale = [k for k, v in _rate_buckets.items() if not v or v[-1] <= window_start]
        for k in stale:
            _rate_buckets.pop(k, None)


@app.on_event("startup")
def on_startup():
    init_db()


class Q1Payload(BaseModel):
    sessionId: str
    playerName: str = "Anonymous"
    answer: str


class SubmitSetPayload(BaseModel):
    sessionId: str
    playerName: str = "Anonymous"
    q1Answer: str
    q2Answer: str


class ContactPayload(BaseModel):
    email: str
    message: str


class TrackEventPayload(BaseModel):
    sessionId: str
    eventName: str
    mindleId: str = ""
    setNumber: int = 0
    variant: str = "A"


ALLOWED_EVENTS = {"landing_view", "start_playing", "submit_answer", "view_result", "share_result"}


@app.get("/")
def root():
    return {"service": "mindle-api", "status": "ok"}


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/contact")
def submit_contact(payload: ContactPayload, request: Request):
    check_rate_limit(request)
    email = sanitize_text(payload.email)[:120]
    message = sanitize_text(payload.message)[:1000]
    if "@" not in email or len(email) < 5:
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")
    if len(message) < 3:
        raise HTTPException(status_code=400, detail="Please write a short message.")

    with get_db() as conn:
        conn.execute(
            "INSERT INTO contact_messages (email, message) VALUES (?, ?)",
            (email, message),
        )
    return {"saved": True}


@app.post("/api/track")
def track_event(payload: TrackEventPayload, request: Request):
    check_rate_limit(request)
    if payload.eventName not in ALLOWED_EVENTS:
        raise HTTPException(status_code=400, detail="Unsupported event.")
    session_id = sanitize_text(payload.sessionId)[:80]
    if not session_id:
        raise HTTPException(status_code=400, detail="Missing sessionId.")
    today_iso = date.today().isoformat()
    variant = "B" if payload.variant.strip().upper() == "B" else "A"
    with get_db() as conn:
        conn.execute(
            """
            INSERT INTO analytics_events (session_id, event_name, mindle_id, set_number, variant, event_date)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (session_id, payload.eventName, sanitize_text(payload.mindleId)[:40], payload.setNumber, variant, today_iso),
        )
    return {"tracked": True}


@app.get("/api/mindle/today")
def get_today_mindle():
    today_iso = date.today().isoformat()
    with get_db() as conn:
        conn.execute("UPDATE site_stats SET value = value + 1 WHERE key = ?", ("total_views",))
        mindle = conn.execute(
            "SELECT id, number, title, date_label, scheduled_date FROM mindles WHERE is_active = 1 AND scheduled_date = ? ORDER BY number DESC LIMIT 1",
            (today_iso,),
        ).fetchone()
        if not mindle:
            mindle = conn.execute(
                "SELECT id, number, title, date_label, scheduled_date FROM mindles WHERE is_active = 1 ORDER BY number DESC LIMIT 1"
            ).fetchone()
        if not mindle:
            raise HTTPException(status_code=404, detail="No active Mindle found.")

        sets_rows = conn.execute(
            """
            SELECT set_number, q1_prompt, q1_hint, q1_placeholder, q2_prompt, q2_hint, q2_placeholder
            FROM mindle_sets
            WHERE mindle_id = ?
            ORDER BY set_number ASC
            """,
            (mindle["id"],),
        ).fetchall()

        sets = []
        total_sets = len(sets_rows)
        for row in sets_rows:
            sets.append(
                {
                    "setNumber": row["set_number"],
                    "label": f"Set {row['set_number']} of {total_sets}",
                    "q1": {
                        "prompt": row["q1_prompt"],
                        "hint": row["q1_hint"],
                        "placeholder": row["q1_placeholder"],
                    },
                    "q2": {
                        "prompt": row["q2_prompt"],
                        "hint": row["q2_hint"],
                        "placeholder": row["q2_placeholder"],
                    },
                }
            )

        return {
            "id": mindle["id"],
            "number": mindle["number"],
            "title": mindle["title"],
            "date": mindle["date_label"],
            "estimatedTime": "60 sec",
            "sets": sets,
        }


@app.post("/api/mindle/{mindle_id}/set/{set_number}/q1")
def save_q1(mindle_id: str, set_number: int, payload: Q1Payload, request: Request):
    check_rate_limit(request)
    err = validate_answer(payload.answer)
    if err:
        _security_stats["blockedInputs"] += 1
        raise HTTPException(status_code=400, detail=err)

    clean_q1 = sanitize_text(payload.answer)
    player = sanitize_text(payload.playerName)[:40] or "Anonymous"
    norm = normalize_text(clean_q1)
    with get_db() as conn:
        cluster = assign_q1_cluster(conn, mindle_id, set_number, clean_q1, norm)
        # Avoid duplicate Q1 insert for same session + set
        existing = conn.execute(
            "SELECT id FROM q1_responses WHERE mindle_id = ? AND set_number = ? AND session_id = ?",
            (mindle_id, set_number, payload.sessionId),
        ).fetchone()
        if existing:
            conn.execute(
                "UPDATE q1_responses SET raw_text = ?, norm_text = ?, cluster_label = ? WHERE id = ?",
                (clean_q1, norm, cluster, existing["id"]),
            )
        else:
            conn.execute(
                """
                INSERT INTO q1_responses (mindle_id, set_number, session_id, player_name, raw_text, norm_text, cluster_label)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (mindle_id, set_number, payload.sessionId, player, clean_q1, norm, cluster),
            )
    return {"saved": True}


@app.post("/api/mindle/{mindle_id}/set/{set_number}/submit")
def submit_set(mindle_id: str, set_number: int, payload: SubmitSetPayload, request: Request):
    check_rate_limit(request)

    err1 = validate_answer(payload.q1Answer)
    if err1:
        _security_stats["blockedInputs"] += 1
        raise HTTPException(status_code=400, detail=err1)

    err2 = validate_answer(payload.q2Answer)
    if err2:
        _security_stats["blockedInputs"] += 1
        raise HTTPException(status_code=400, detail=err2)

    clean_q1 = sanitize_text(payload.q1Answer)
    clean_q2 = sanitize_text(payload.q2Answer)
    q1_norm = normalize_text(clean_q1)
    q2_norm = normalize_text(clean_q2)
    player = sanitize_text(payload.playerName)[:40] or "Anonymous"

    with get_db() as conn:
        # Ensure Q1 is stored
        existing_q1 = conn.execute(
            "SELECT cluster_label FROM q1_responses WHERE mindle_id = ? AND set_number = ? AND session_id = ?",
            (mindle_id, set_number, payload.sessionId),
        ).fetchone()

        if existing_q1:
            cluster = existing_q1["cluster_label"]
        else:
            cluster = assign_q1_cluster(conn, mindle_id, set_number, clean_q1, q1_norm)
            conn.execute(
                """
                INSERT INTO q1_responses (mindle_id, set_number, session_id, player_name, raw_text, norm_text, cluster_label)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (mindle_id, set_number, payload.sessionId, player, clean_q1, q1_norm, cluster),
            )

        q1_stats = compute_q1_stats(conn, mindle_id, set_number, cluster)

        # Analyze Q2 uniqueness BEFORE inserting, then insert atomically in same transaction
        q2_stats = analyze_q2_uniqueness(conn, mindle_id, set_number, q2_norm)

        existing_q2 = conn.execute(
            "SELECT id FROM q2_responses WHERE mindle_id = ? AND set_number = ? AND session_id = ?",
            (mindle_id, set_number, payload.sessionId),
        ).fetchone()

        if not existing_q2:
            conn.execute(
                """
                INSERT INTO q2_responses (mindle_id, set_number, session_id, player_name, raw_text, norm_text, is_first)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    mindle_id,
                    set_number,
                    payload.sessionId,
                    player,
                    clean_q2,
                    q2_norm,
                    1 if q2_stats["isFirst"] else 0,
                ),
            )

        return {
            "setNumber": set_number,
            "q1": clean_q1,
            "q2": clean_q2,
            "q1Stats": q1_stats,
            "q2Stats": q2_stats,
        }


class SetInput(BaseModel):
    q1Prompt: str
    q1Hint: str = "Don't overthink it. Write the first thing that comes to mind."
    q1Placeholder: str = "Type your first thought..."
    q2Prompt: str
    q2Hint: str = "Think outside the obvious. If no one else picked it, you'll be the first."
    q2Placeholder: str = "Type something unexpected..."


class AdminMindlePayload(BaseModel):
    number: int
    scheduledDate: str  # YYYY-MM-DD
    set1: SetInput
    set2: SetInput


_admin_failures: dict[str, list[float]] = defaultdict(list)


def verify_admin(request: Request, x_admin_key: str = Header(default="")):
    if not ADMIN_KEY:
        raise HTTPException(status_code=503, detail="Admin endpoints are disabled in this environment.")

    ip = get_client_ip(request)
    now = time.time()
    cutoff = now - ADMIN_LOCKOUT_SECONDS
    _admin_failures[ip] = [ts for ts in _admin_failures[ip] if ts > cutoff]

    if len(_admin_failures[ip]) >= ADMIN_MAX_FAILURES:
        _security_stats["rateLimited"] += 1
        raise HTTPException(
            status_code=429,
            detail="Too many failed admin attempts. Temporarily locked.",
        )

    if not secrets.compare_digest(x_admin_key, ADMIN_KEY):
        _admin_failures[ip].append(now)
        _security_stats["failedAdmin"] += 1
        raise HTTPException(status_code=401, detail="Invalid admin passcode.")

    _admin_failures[ip].clear()


@app.get("/api/admin/stats")
def get_admin_stats(request: Request, x_admin_key: str = Header(default="")):
    verify_admin(request, x_admin_key)
    with get_db() as conn:
        players_row = conn.execute(
            "SELECT COUNT(DISTINCT session_id) as cnt FROM q1_responses WHERE session_id NOT LIKE ?",
            ("seed-%",),
        ).fetchone()
        q1_count_row = conn.execute(
            "SELECT COUNT(*) as cnt FROM q1_responses WHERE session_id NOT LIKE ?",
            ("seed-%",),
        ).fetchone()
        q2_count_row = conn.execute(
            "SELECT COUNT(*) as cnt FROM q2_responses WHERE session_id NOT LIKE ?",
            ("seed-%",),
        ).fetchone()

        recent_rows = conn.execute(
            """
            SELECT q2.mindle_id, q2.set_number, q2.player_name, q1.raw_text as q1_text, q2.raw_text as q2_text, q2.is_first, q2.created_at
            FROM q2_responses q2
            LEFT JOIN q1_responses q1
              ON q1.mindle_id = q2.mindle_id AND q1.set_number = q2.set_number AND q1.session_id = q2.session_id
            WHERE q2.session_id NOT LIKE ?
            ORDER BY q2.id DESC
            LIMIT 15
            """,
            ("seed-%",),
        ).fetchall()

        contact_rows = conn.execute(
            "SELECT email, message, created_at FROM contact_messages ORDER BY id DESC LIMIT 15"
        ).fetchall()
        views_row = conn.execute("SELECT value FROM site_stats WHERE key = ?", ("total_views",)).fetchone()

        return {
            "totalViews": views_row["value"] if views_row else 0,
            "totalPlayers": players_row["cnt"] if players_row else 0,
            "totalQ1Answers": q1_count_row["cnt"] if q1_count_row else 0,
            "totalQ2Answers": q2_count_row["cnt"] if q2_count_row else 0,
            "security": dict(_security_stats),
            "recentSubmissions": [
                {
                    "mindleId": r["mindle_id"],
                    "setNumber": r["set_number"],
                    "playerName": r["player_name"],
                    "q1": r["q1_text"] or "-",
                    "q2": r["q2_text"],
                    "isFirst": bool(r["is_first"]),
                    "createdAt": str(r["created_at"]) if r["created_at"] else "",
                }
                for r in recent_rows
            ],
            "contactMessages": [
                {
                    "email": c["email"],
                    "message": c["message"],
                    "createdAt": str(c["created_at"]) if c["created_at"] else "",
                }
                for c in contact_rows
            ],
        }


@app.get("/api/admin/analytics")
def get_admin_analytics(request: Request, x_admin_key: str = Header(default="")):
    verify_admin(request, x_admin_key)
    with get_db() as conn:
        return compute_product_analytics(conn)


@app.get("/api/admin/mindles")
def list_admin_mindles(request: Request, x_admin_key: str = Header(default="")):
    verify_admin(request, x_admin_key)
    with get_db() as conn:
        rows = conn.execute(
            "SELECT id, number, title, date_label, scheduled_date FROM mindles ORDER BY scheduled_date DESC, number DESC"
        ).fetchall()
        result = []
        for m in rows:
            sets = conn.execute(
                "SELECT set_number, q1_prompt, q2_prompt FROM mindle_sets WHERE mindle_id = ? ORDER BY set_number ASC",
                (m["id"],),
            ).fetchall()
            result.append(
                {
                    "id": m["id"],
                    "number": m["number"],
                    "title": m["title"],
                    "dateLabel": m["date_label"],
                    "scheduledDate": m["scheduled_date"],
                    "sets": [
                        {
                            "setNumber": s["set_number"],
                            "q1Prompt": s["q1_prompt"],
                            "q2Prompt": s["q2_prompt"],
                        }
                        for s in sets
                    ],
                }
            )
        return {"mindles": result}


@app.post("/api/admin/mindles")
def upsert_admin_mindle(payload: AdminMindlePayload, request: Request, x_admin_key: str = Header(default="")):
    verify_admin(request, x_admin_key)
    try:
        dt = datetime.strptime(payload.scheduledDate, "%Y-%m-%d")
        date_label = dt.strftime("%B %d, %Y").replace(" 0", " ")
    except ValueError:
        raise HTTPException(status_code=400, detail="scheduledDate must be YYYY-MM-DD.")

    mindle_id = f"mindle-{payload.number}"
    title = f"Mindle #{payload.number}"

    with get_db() as conn:
        existing = conn.execute("SELECT id FROM mindles WHERE id = ?", (mindle_id,)).fetchone()
        if existing:
            conn.execute(
                "UPDATE mindles SET number = ?, title = ?, date_label = ?, scheduled_date = ?, is_active = 1 WHERE id = ?",
                (payload.number, title, date_label, payload.scheduledDate, mindle_id),
            )
        else:
            conn.execute(
                "INSERT INTO mindles (id, number, title, date_label, scheduled_date, is_active) VALUES (?, ?, ?, ?, ?, 1)",
                (mindle_id, payload.number, title, date_label, payload.scheduledDate),
            )

        for idx, s in [(1, payload.set1), (2, payload.set2)]:
            conn.execute(
                """
                INSERT INTO mindle_sets (
                    mindle_id, set_number, q1_prompt, q1_hint, q1_placeholder,
                    q2_prompt, q2_hint, q2_placeholder
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(mindle_id, set_number) DO UPDATE SET
                    q1_prompt = excluded.q1_prompt,
                    q1_hint = excluded.q1_hint,
                    q1_placeholder = excluded.q1_placeholder,
                    q2_prompt = excluded.q2_prompt,
                    q2_hint = excluded.q2_hint,
                    q2_placeholder = excluded.q2_placeholder
                """,
                (
                    mindle_id,
                    idx,
                    s.q1Prompt.strip(),
                    s.q1Hint.strip(),
                    s.q1Placeholder.strip(),
                    s.q2Prompt.strip(),
                    s.q2Hint.strip(),
                    s.q2Placeholder.strip(),
                ),
            )

    return {"saved": True, "id": mindle_id, "title": title, "scheduledDate": payload.scheduledDate}
