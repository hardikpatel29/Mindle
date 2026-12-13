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
                ("mindle-1", 1, "Mindle #1", "December 11, 2026", "2026-12-11"),
            )
            sets = [
                (
                    "mindle-1",
                    1,
                    "What comes to your mind when you hear Sunday?",
                    "Don't overthink it. Write the first thing that comes to mind.",
                    "e.g., coffee, sleeping in, family, monday...",
                    "What word could never come to one's mind when hearing Sunday?",
                    "Think outside the obvious. If no one else picked it, you'll be the first.",
                    "e.g., tax audit, submarine, dentist...",
                ),
                (
                    "mindle-1",
                    2,
                    "What comes to your mind when you hear Midnight?",
                    "Don't overthink it. Write the first thing that comes to mind.",
                    "e.g., stars, silence, clock, sleep...",
                    "What word could never come to one's mind when hearing Midnight?",
                    "Pick something completely out of place—let's see if anyone else beat you to it.",
                    "e.g., sunscreen, school bus, lawnmower...",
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
                ("mindle-1", 1, "Coffee & slow mornings", ["coffee", "morning coffee", "espresso", "slow breakfast"], 18),
                ("mindle-1", 1, "Family meal", ["family", "family lunch", "sunday dinner", "home"], 11),
                ("mindle-1", 1, "Monday dread", ["monday", "work tomorrow", "sunday scaries"], 9),
                ("mindle-1", 1, "Sleeping in", ["sleep", "sleeping in", "nap", "rest"], 8),
                ("mindle-1", 1, "Church & quiet bells", ["church", "bells", "quiet"], 5),
                ("mindle-1", 2, "Moon & stars", ["stars", "moon", "night sky", "dark"], 16),
                ("mindle-1", 2, "Deep sleep", ["sleep", "bed", "dream"], 12),
                ("mindle-1", 2, "12:00 / Clock", ["clock", "twelve", "cinderella"], 9),
                ("mindle-1", 2, "Quiet & silence", ["silence", "quiet", "peace"], 8),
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
                ("mindle-1", 1, "tax audit", "tax audit", 3),
                ("mindle-1", 1, "dentist", "dentist", 2),
                ("mindle-1", 1, "monday alarm", "monday alarm", 5),
                ("mindle-1", 1, "neon nightclub", "neon nightclub", 3),
                ("mindle-1", 2, "sunscreen", "sunscreen", 4),
                ("mindle-1", 2, "school bus", "school bus", 2),
                ("mindle-1", 2, "breakfast cereal", "breakfast cereal", 3),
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
