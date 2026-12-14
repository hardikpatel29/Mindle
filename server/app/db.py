import sqlite3
from contextlib import contextmanager
from .config import DATABASE_PATH, DATABASE_URL

IS_POSTGRES = bool(DATABASE_URL and DATABASE_URL.startswith(("postgres://", "postgresql://")))

if IS_POSTGRES:
    import psycopg
    from psycopg.rows import dict_row


class _CompatConn:
    """Thin wrapper so `?` placeholders and `.execute()` work identically on SQLite and PostgreSQL."""

    def __init__(self, raw_conn, is_pg: bool):
        self._conn = raw_conn
        self._is_pg = is_pg

    def execute(self, sql: str, params=()):
        if self._is_pg:
            sql_pg = sql.replace("?", "%s")
            if params:
                return self._conn.execute(sql_pg, params)
            return self._conn.execute(sql_pg)
        return self._conn.execute(sql, params)

    def executemany(self, sql: str, seq_of_params):
        if self._is_pg:
            sql_pg = sql.replace("?", "%s")
            with self._conn.cursor() as cur:
                cur.executemany(sql_pg, seq_of_params)
            return
        return self._conn.executemany(sql, seq_of_params)


@contextmanager
def get_db():
    if IS_POSTGRES:
        raw = psycopg.connect(DATABASE_URL, row_factory=dict_row)
        conn = _CompatConn(raw, True)
        try:
            yield conn
            raw.commit()
        except Exception:
            raw.rollback()
            raise
        finally:
            raw.close()
    else:
        raw = sqlite3.connect(DATABASE_PATH, timeout=15.0, check_same_thread=False)
        raw.row_factory = sqlite3.Row
        raw.execute("PRAGMA journal_mode=WAL;")
        raw.execute("PRAGMA busy_timeout=5000;")
        conn = _CompatConn(raw, False)
        try:
            yield conn
            raw.commit()
        except Exception:
            raw.rollback()
            raise
        finally:
            raw.close()


def init_db():
    with get_db() as conn:
        if IS_POSTGRES:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS mindles (
                    id TEXT PRIMARY KEY,
                    number INTEGER NOT NULL,
                    title TEXT NOT NULL,
                    date_label TEXT NOT NULL,
                    scheduled_date TEXT DEFAULT '2026-12-13',
                    is_active INTEGER DEFAULT 1
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS mindle_sets (
                    id SERIAL PRIMARY KEY,
                    mindle_id TEXT NOT NULL,
                    set_number INTEGER NOT NULL,
                    q1_prompt TEXT NOT NULL,
                    q1_hint TEXT NOT NULL,
                    q1_placeholder TEXT NOT NULL,
                    q2_prompt TEXT NOT NULL,
                    q2_hint TEXT NOT NULL,
                    q2_placeholder TEXT NOT NULL,
                    UNIQUE(mindle_id, set_number)
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS q1_responses (
                    id SERIAL PRIMARY KEY,
                    mindle_id TEXT NOT NULL,
                    set_number INTEGER NOT NULL,
                    session_id TEXT NOT NULL,
                    player_name TEXT NOT NULL,
                    raw_text TEXT NOT NULL,
                    norm_text TEXT NOT NULL,
                    cluster_label TEXT NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS q2_responses (
                    id SERIAL PRIMARY KEY,
                    mindle_id TEXT NOT NULL,
                    set_number INTEGER NOT NULL,
                    session_id TEXT NOT NULL,
                    player_name TEXT NOT NULL,
                    raw_text TEXT NOT NULL,
                    norm_text TEXT NOT NULL,
                    is_first INTEGER NOT NULL DEFAULT 0,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS contact_messages (
                    id SERIAL PRIMARY KEY,
                    email TEXT NOT NULL,
                    message TEXT NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS site_stats (
                    key TEXT PRIMARY KEY,
                    value INTEGER NOT NULL DEFAULT 0
                )
                """
            )
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS analytics_events (
                    id SERIAL PRIMARY KEY,
                    session_id TEXT NOT NULL,
                    event_name TEXT NOT NULL,
                    mindle_id TEXT DEFAULT '',
                    set_number INTEGER DEFAULT 0,
                    variant TEXT DEFAULT 'A',
                    event_date TEXT NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
                """
            )
            conn.execute("ALTER TABLE analytics_events ADD COLUMN IF NOT EXISTS variant TEXT DEFAULT 'A'")
            conn.execute("CREATE INDEX IF NOT EXISTS idx_analytics_session ON analytics_events(session_id, event_date)")
            conn.execute("CREATE INDEX IF NOT EXISTS idx_analytics_event ON analytics_events(event_name, event_date)")
            conn.execute("CREATE INDEX IF NOT EXISTS idx_q1_lookup ON q1_responses(mindle_id, set_number, cluster_label)")
            conn.execute("CREATE INDEX IF NOT EXISTS idx_q2_lookup ON q2_responses(mindle_id, set_number, norm_text)")
        else:
            conn._conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS mindles (
                    id TEXT PRIMARY KEY,
                    number INTEGER NOT NULL,
                    title TEXT NOT NULL,
                    date_label TEXT NOT NULL,
                    scheduled_date TEXT DEFAULT '2026-12-13',
                    is_active INTEGER DEFAULT 1
                );

                CREATE TABLE IF NOT EXISTS mindle_sets (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    mindle_id TEXT NOT NULL,
                    set_number INTEGER NOT NULL,
                    q1_prompt TEXT NOT NULL,
                    q1_hint TEXT NOT NULL,
                    q1_placeholder TEXT NOT NULL,
                    q2_prompt TEXT NOT NULL,
                    q2_hint TEXT NOT NULL,
                    q2_placeholder TEXT NOT NULL,
                    UNIQUE(mindle_id, set_number)
                );

                CREATE TABLE IF NOT EXISTS q1_responses (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    mindle_id TEXT NOT NULL,
                    set_number INTEGER NOT NULL,
                    session_id TEXT NOT NULL,
                    player_name TEXT NOT NULL,
                    raw_text TEXT NOT NULL,
                    norm_text TEXT NOT NULL,
                    cluster_label TEXT NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );

                CREATE TABLE IF NOT EXISTS q2_responses (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    mindle_id TEXT NOT NULL,
                    set_number INTEGER NOT NULL,
                    session_id TEXT NOT NULL,
                    player_name TEXT NOT NULL,
                    raw_text TEXT NOT NULL,
                    norm_text TEXT NOT NULL,
                    is_first INTEGER NOT NULL DEFAULT 0,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );

                CREATE TABLE IF NOT EXISTS contact_messages (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    email TEXT NOT NULL,
                    message TEXT NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );

                CREATE TABLE IF NOT EXISTS site_stats (
                    key TEXT PRIMARY KEY,
                    value INTEGER NOT NULL DEFAULT 0
                );

                CREATE TABLE IF NOT EXISTS analytics_events (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    session_id TEXT NOT NULL,
                    event_name TEXT NOT NULL,
                    mindle_id TEXT DEFAULT '',
                    set_number INTEGER DEFAULT 0,
                    variant TEXT DEFAULT 'A',
                    event_date TEXT NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );

                CREATE INDEX IF NOT EXISTS idx_analytics_session ON analytics_events(session_id, event_date);
                CREATE INDEX IF NOT EXISTS idx_analytics_event ON analytics_events(event_name, event_date);

                CREATE INDEX IF NOT EXISTS idx_q1_lookup ON q1_responses(mindle_id, set_number, cluster_label);
                CREATE INDEX IF NOT EXISTS idx_q2_lookup ON q2_responses(mindle_id, set_number, norm_text);
                """
            )
            cols = [r["name"] for r in conn.execute("PRAGMA table_info(mindles)").fetchall()]
            if "scheduled_date" not in cols:
                conn.execute("ALTER TABLE mindles ADD COLUMN scheduled_date TEXT DEFAULT '2026-12-13'")
            ev_cols = [r["name"] for r in conn.execute("PRAGMA table_info(analytics_events)").fetchall()]
            if "variant" not in ev_cols:
                conn.execute("ALTER TABLE analytics_events ADD COLUMN variant TEXT DEFAULT 'A'")

        # Ensure total_views row exists
        views_row = conn.execute("SELECT value FROM site_stats WHERE key = ?", ("total_views",)).fetchone()
        if not views_row:
            conn.execute("INSERT INTO site_stats (key, value) VALUES (?, ?)", ("total_views", 0))

        # Seed Mindle #1 if not present
        existing = conn.execute("SELECT id FROM mindles WHERE id = 'mindle-1'").fetchone()
        if not existing:
            conn.execute(
                "INSERT INTO mindles (id, number, title, date_label, scheduled_date, is_active) VALUES (?, ?, ?, ?, ?, 1)",
                ("mindle-1", 1, "Mindle #1", "December 13, 2026", "2026-12-13"),
            )
            sets = [
                (
                    "mindle-1",
                    1,
                    "What do people pretend to understand in conversations even when they have zero clue?",
                    "Don't overthink it. Write the first thing that comes to mind.",
                    "e.g., crypto, taxes, politics, AI...",
                    "What is something nobody would ever pretend to understand?",
                    "Think outside the obvious. If no one else picked it, you'll be the first.",
                    "e.g., pigeon language, microwave physics...",
                ),
                (
                    "mindle-1",
                    2,
                    "If you were stuck in an elevator for 3 hours with a total stranger, what's the first thing you'd talk about?",
                    "Don't overthink it. Write the first thing that comes to mind.",
                    "e.g., weather, work, why it stopped...",
                    "What topic could NEVER come up in an elevator stuck with a stranger for 3 hours?",
                    "Pick something completely off-limits—let's see if anyone else beat you to it.",
                    "e.g., browser history, toenails, tax returns...",
                ),
            ]
            conn.executemany(
                """
                INSERT INTO mindle_sets (
                    mindle_id, set_number, q1_prompt, q1_hint, q1_placeholder,
                    q2_prompt, q2_hint, q2_placeholder
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                sets,
            )

            q1_seed = [
                ("mindle-1", 1, "Crypto & finance", ["crypto", "bitcoin", "stocks", "blockchain"], 16),
                ("mindle-1", 1, "Taxes & law", ["taxes", "tax law", "insurance", "contracts"], 12),
                ("mindle-1", 1, "Politics & economy", ["politics", "economy", "inflation"], 9),
                ("mindle-1", 1, "AI & tech", ["ai", "machine learning", "quantum"], 7),
                ("mindle-1", 1, "Wine & art", ["wine", "modern art", "jazz"], 5),
                ("mindle-1", 2, "The elevator / rescue", ["how to get out", "the elevator", "help button", "time"], 15),
                ("mindle-1", 2, "Weather & small talk", ["weather", "traffic", "the heat"], 12),
                ("mindle-1", 2, "Work & jobs", ["work", "job", "what we do", "office"], 9),
                ("mindle-1", 2, "Names & introductions", ["name", "where are you going", "weekend"], 7),
            ]
            for mid, snum, cluster, phrases, count in q1_seed:
                for i in range(count):
                    phrase = phrases[i % len(phrases)]
                    conn.execute(
                        """
                        INSERT INTO q1_responses (mindle_id, set_number, session_id, player_name, raw_text, norm_text, cluster_label)
                        VALUES (?, ?, ?, ?, ?, ?, ?)
                        """,
                        (mid, snum, f"seed-{snum}-{i}", "Seed", phrase, phrase, cluster),
                    )

            q2_seed = [
                ("mindle-1", 1, "pigeon language", "pigeon language", 2),
                ("mindle-1", 1, "receipts", "receipt", 3),
                ("mindle-1", 1, "toaster repair", "toaster repair", 2),
                ("mindle-1", 2, "browser history", "browser history", 4),
                ("mindle-1", 2, "salary", "salary", 3),
                ("mindle-1", 2, "exes", "ex", 3),
            ]
            for mid, snum, raw, norm, count in q2_seed:
                for i in range(count):
                    conn.execute(
                        """
                        INSERT INTO q2_responses (mindle_id, set_number, session_id, player_name, raw_text, norm_text, is_first)
                        VALUES (?, ?, ?, ?, ?, ?, ?)
                        """,
                        (mid, snum, f"seed-q2-{snum}-{i}", "Seed", raw, norm, 1 if i == 0 else 0),
                    )
