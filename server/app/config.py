import os

DATABASE_URL = os.getenv("DATABASE_URL", "")
DATABASE_PATH = os.getenv("MINDLE_DB_PATH", os.path.join(os.path.dirname(__file__), "..", "mindle.db"))
REDIS_URL = os.getenv("REDIS_URL", "")
ALLOWED_ORIGINS = [
    o.strip().rstrip("/")
    for o in os.getenv(
        "ALLOWED_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173",
    ).split(",")
    if o.strip()
]
RATE_LIMIT_PER_MINUTE = int(os.getenv("RATE_LIMIT_PER_MINUTE", "40"))
IS_PROD = os.getenv("MINDLE_ENV", "dev").lower() == "production"
ADMIN_KEY = os.getenv("MINDLE_ADMIN_KEY", "" if IS_PROD else "Hardik@7470702671_")
ADMIN_LOCKOUT_SECONDS = int(os.getenv("ADMIN_LOCKOUT_SECONDS", "900"))
ADMIN_MAX_FAILURES = int(os.getenv("ADMIN_MAX_FAILURES", "5"))
