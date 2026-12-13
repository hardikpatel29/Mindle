import json
import sqlite3
from contextlib import contextmanager
from .config import DATABASE_PATH


@contextmanager
def get_db():
    conn = sqlite3.connect(DATABASE_PATH, timeout=15.0, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL;")
    conn.execute("PRAGMA busy_timeout=5000;")
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db():
    with get_db() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS mindles (
                id TEXT PRIMARY KEY,
                number INTEGER NOT NULL,
                title TEXT NOT NULL,
                date_label TEXT NOT NULL,
                scheduled_date TEXT DEFAULT '2026-12-11',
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

            CREATE INDEX IF NOT EXISTS idx_q1_lookup ON q1_responses(mindle_id, set_number, cluster_label);
            CREATE INDEX IF NOT EXISTS idx_q2_lookup ON q2_responses(mindle_id, set_number, norm_text);
            """
        )

        # Ensure scheduled_date column exists on older DBs
        cols = [r["name"] for r in conn.execute("PRAGMA table_info(mindles)").fetchall()]
        if "scheduled_date" not in cols:
            conn.execute("ALTER TABLE mindles ADD COLUMN scheduled_date TEXT DEFAULT '2026-12-11'")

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

            # Seed realistic baseline responses so Day-1 players get rich analysis immediately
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
