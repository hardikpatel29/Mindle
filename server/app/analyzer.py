import html
import re
from difflib import SequenceMatcher
from typing import Optional

STOPWORDS = {"a", "an", "the", "my", "your", "our", "of", "on", "in", "at", "to", "for", "and"}

# Blocklist for profanity, sexual, self-harm, illegal, and hate terms (checked whole-word + de-leeted)
BLOCKED_WORDS = {
    "fuck", "fucking", "shit", "bitch", "asshole", "bastard", "dick", "cunt",
    "nigger", "nigga", "faggot", "retard", "slut", "whore", "kike", "chink",
    "porn", "porno", "pornography", "hentai", "sex", "sexy", "nude", "nudes",
    "naked", "boobs", "tits", "penis", "vagina", "cum", "orgasm", "dildo",
    "rape", "rapist", "molest", "pedophile", "pedo", "cp", "incest",
    "suicide", "kill", "murder", "bomb", "terrorist", "cocaine", "heroin", "meth",
}

LEET_MAP = str.maketrans({"0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", "$": "s"})


def _deleet(text: str) -> str:
    return text.lower().translate(LEET_MAP)


def sanitize_text(raw: str) -> str:
    """Strip HTML tags, control characters, and normalize whitespace."""
    no_html = re.sub(r"<[^>]+>", "", raw)
    unescaped = html.unescape(no_html)
    no_ctrl = re.sub(r"[\x00-\x1f\x7f]", " ", unescaped)
    return re.sub(r"\s+", " ", no_ctrl).strip()

# Curated cluster keyword hints so common associations group naturally
CLUSTER_KEYWORDS = {
    1: {
        "Crypto & finance": ["crypto", "bitcoin", "blockchain", "stocks", "nft", "investing", "finance", "web3"],
        "Taxes & law": ["tax", "taxes", "law", "legal", "insurance", "contract", "mortgage", "terms"],
        "Politics & economy": ["politics", "economy", "inflation", "gdp", "policy", "government"],
        "AI & tech": ["ai", "quantum", "algorithm", "code", "tech", "cloud"],
        "Wine & art": ["wine", "art", "modern art", "jazz", "opera", "poetry"],
    },
    2: {
        "The elevator / rescue": ["elevator", "stuck", "help", "button", "rescue", "floor", "alarm"],
        "Weather & small talk": ["weather", "rain", "hot", "cold", "traffic", "small talk"],
        "Work & jobs": ["work", "job", "office", "career", "boss", "meeting"],
        "Names & introductions": ["name", "who", "going", "weekend", "hello"],
    },
}


def validate_answer(raw: str) -> Optional[str]:
    """Return an error string if input is empty, profane, or obvious gibberish, else None."""
    text = sanitize_text(raw)
    if len(text) < 2:
        return "Please write at least 2 characters."
    if len(text) > 120:
        return "Keep your answer under 120 characters."

    letters = re.findall(r"[a-zA-Z]", text)
    if len(letters) < 2:
        return "Please enter a real word or phrase."

    # Reject long repeated-character spam like "aaaaaa"
    if re.search(r"(.)\1{4,}", text.lower()):
        return "Please enter a real word or phrase."

    # Check de-leeted spaced-out bypasses (e.g., "s e x" or "p.0.r.n")
    deleet_alpha = re.sub(r"[^a-z]", "", _deleet(text))
    if deleet_alpha in BLOCKED_WORDS:
        return "Please keep your answer appropriate."

    # Reject keyboard-mash words (>6 letters with zero vowels) & blocked words
    words = re.findall(r"[a-zA-Z0-9@$]+", text)
    for raw_w in words:
        w = re.sub(r"[^a-z]", "", _deleet(raw_w))
        if w in BLOCKED_WORDS:
            return "Please keep your answer appropriate."
        alpha_only = re.sub(r"[^a-z]", "", raw_w.lower())
        if len(alpha_only) >= 6 and not re.search(r"[aeiouy]", alpha_only):
            return "That looks like random letters—try a real word or phrase."

    return None


def _stem_word(word: str) -> str:
    if len(word) > 4 and word.endswith("ies"):
        return word[:-3] + "y"
    if len(word) > 3 and word.endswith("s") and not word.endswith("ss"):
        return word[:-1]
    if len(word) > 5 and word.endswith("ing"):
        return word[:-3]
    return word


def normalize_text(raw: str) -> str:
    cleaned = re.sub(r"[^a-zA-Z0-9\s]", " ", raw.lower())
    tokens = [t for t in cleaned.split() if t and t not in STOPWORDS]
    if not tokens:
        tokens = cleaned.split()
    stemmed = [_stem_word(t) for t in tokens]
    return " ".join(stemmed).strip()


def similarity(a: str, b: str) -> float:
    if not a or not b:
        return 0.0
    if a == b:
        return 1.0
    return SequenceMatcher(None, a, b).ratio()


def assign_q1_cluster(conn, mindle_id: str, set_number: int, raw_text: str, norm_text: str) -> str:
    # 1. Check curated keyword hints for this set
    hints = CLUSTER_KEYWORDS.get(set_number, {})
    norm_tokens = set(norm_text.split())
    for cluster_name, kw_list in hints.items():
        for kw in kw_list:
            kw_norm = normalize_text(kw)
            if kw_norm in norm_tokens or kw_norm in norm_text:
                return cluster_name

    # 2. Check fuzzy similarity against existing Q1 responses in DB
    rows = conn.execute(
        "SELECT DISTINCT norm_text, cluster_label FROM q1_responses WHERE mindle_id = ? AND set_number = ?",
        (mindle_id, set_number),
    ).fetchall()

    best_score = 0.0
    best_cluster = None
    for row in rows:
        score = similarity(norm_text, row["norm_text"])
        if score > best_score:
            best_score = score
            best_cluster = row["cluster_label"]

    if best_score >= 0.72 and best_cluster:
        return best_cluster

    # 3. Form a new organic cluster label from the user's phrase
    return raw_text.strip().capitalize()


def compute_q1_stats(conn, mindle_id: str, set_number: int, user_cluster: str) -> dict:
    total_row = conn.execute(
        "SELECT COUNT(*) as cnt FROM q1_responses WHERE mindle_id = ? AND set_number = ?",
        (mindle_id, set_number),
    ).fetchone()
    total = total_row["cnt"] or 1

    cluster_rows = conn.execute(
        """
        SELECT cluster_label, COUNT(*) as cnt
        FROM q1_responses
        WHERE mindle_id = ? AND set_number = ?
        GROUP BY cluster_label
        ORDER BY cnt DESC
        LIMIT 5
        """,
        (mindle_id, set_number),
    ).fetchall()

    user_cnt_row = conn.execute(
        """
        SELECT COUNT(*) as cnt
        FROM q1_responses
        WHERE mindle_id = ? AND set_number = ? AND cluster_label = ?
        """,
        (mindle_id, set_number, user_cluster),
    ).fetchone()
    user_cnt = user_cnt_row["cnt"] if user_cnt_row else 1
    resemblance_pct = max(1, round((user_cnt / total) * 100))

    top_clusters = [
        {
            "label": r["cluster_label"],
            "count": r["cnt"],
            "percentage": max(1, round((r["cnt"] / total) * 100)),
        }
        for r in cluster_rows
    ]

    word_rows = conn.execute(
        """
        SELECT MIN(raw_text) as word, COUNT(*) as cnt
        FROM q1_responses
        WHERE mindle_id = ? AND set_number = ?
        GROUP BY norm_text
        ORDER BY cnt DESC
        LIMIT 5
        """,
        (mindle_id, set_number),
    ).fetchall()

    most_common_words = [
        {
            "word": r["word"],
            "count": r["cnt"],
            "percentage": max(1, round((r["cnt"] / total) * 100)),
        }
        for r in word_rows
    ]

    return {
        "clusterLabel": user_cluster,
        "resemblancePercent": resemblance_pct,
        "totalResponses": total,
        "topClusters": top_clusters,
        "mostCommonWords": most_common_words,
    }


def analyze_q2_uniqueness(conn, mindle_id: str, set_number: int, norm_text: str) -> dict:
    rows = conn.execute(
        "SELECT raw_text, norm_text FROM q2_responses WHERE mindle_id = ? AND set_number = ?",
        (mindle_id, set_number),
    ).fetchall()

    total_before = len(rows)
    matching_count = 0
    matched_phrase = None

    for row in rows:
        if row["norm_text"] == norm_text or similarity(norm_text, row["norm_text"]) >= 0.86:
            matching_count += 1
            if not matched_phrase:
                matched_phrase = row["raw_text"]

    total_after = total_before + 1
    is_first = matching_count == 0
    match_percent = 0 if is_first else max(1, round((matching_count / total_after) * 100))

    # Pick up to 4 most unique words (lowest count first, excluding user's own word if possible)
    unique_rows = conn.execute(
        """
        SELECT MIN(raw_text) as word, COUNT(*) as cnt
        FROM q2_responses
        WHERE mindle_id = ? AND set_number = ? AND norm_text != ?
        GROUP BY norm_text
        ORDER BY cnt ASC, MAX(id) DESC
        LIMIT 4
        """,
        (mindle_id, set_number, norm_text),
    ).fetchall()
    most_unique_words = [{"word": r["word"], "count": r["cnt"]} for r in unique_rows]
    outliers = [r["word"] for r in unique_rows]

    return {
        "isFirst": is_first,
        "matchCount": matching_count,
        "matchPercent": match_percent,
        "totalParticipants": total_after,
        "matchedPhrase": matched_phrase,
        "outliers": outliers,
        "mostUniqueWords": most_unique_words,
    }
