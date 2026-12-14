from collections import defaultdict
from datetime import date, datetime


def _pct(num: int, den: int) -> float:
    if den <= 0:
        return 0.0
    return round((num / den) * 100, 1)


def _has_consecutive_days(date_strs: list[str]) -> bool:
    if len(date_strs) < 2:
        return False
    parsed = sorted({datetime.strptime(d, "%Y-%m-%d").date() for d in date_strs})
    for i in range(1, len(parsed)):
        if (parsed[i] - parsed[i - 1]).days == 1:
            return True
    return False


def compute_product_analytics(conn) -> dict:
    today_date = date.today()
    today_iso = today_date.isoformat()

    events = conn.execute(
        "SELECT session_id, event_name, set_number, variant, event_date FROM analytics_events"
    ).fetchall()

    # Map session -> active dates & event set
    session_dates: dict[str, set[str]] = defaultdict(set)
    session_events: dict[str, set[str]] = defaultdict(set)
    event_sessions: dict[str, set[str]] = defaultdict(set)
    today_sessions: set[str] = set()
    ab_views: dict[str, set[str]] = {"A": set(), "B": set()}
    ab_shares: dict[str, set[str]] = {"A": set(), "B": set()}

    for ev in events:
        sid = ev["session_id"]
        ename = ev["event_name"]
        edate = ev["event_date"]
        var = "B" if (ev["variant"] or "A").upper() == "B" else "A"
        session_dates[sid].add(edate)
        session_events[sid].add(ename)
        event_sessions[ename].add(sid)
        if edate == today_iso:
            today_sessions.add(sid)
        if ename == "view_result":
            ab_views[var].add(sid)
        elif ename == "share_result":
            ab_shares[var].add(sid)

    # Include real q1/q2 submissions for sessions that may have played before /api/track existed
    q1_rows = conn.execute(
        "SELECT session_id, set_number, DATE(created_at) as d FROM q1_responses WHERE session_id NOT LIKE ?",
        ("seed-%",),
    ).fetchall()
    q2_rows = conn.execute(
        "SELECT session_id, set_number, DATE(created_at) as d FROM q2_responses WHERE session_id NOT LIKE ?",
        ("seed-%",),
    ).fetchall()

    for r in q1_rows:
        sid = r["session_id"]
        d = str(r["d"]) if r["d"] else today_iso
        session_dates[sid].add(d)
        session_events[sid].add("start_playing")
        event_sessions["start_playing"].add(sid)
        if d == today_iso:
            today_sessions.add(sid)

    for r in q2_rows:
        sid = r["session_id"]
        d = str(r["d"]) if r["d"] else today_iso
        session_dates[sid].add(d)
        session_events[sid].add("submit_answer")
        session_events[sid].add("view_result")
        event_sessions["submit_answer"].add(sid)
        event_sessions["view_result"].add(sid)
        if d == today_iso:
            today_sessions.add(sid)

    # A. KPI Definitions
    dau = len(today_sessions)
    starters = len(event_sessions["start_playing"])
    submitters = len(event_sessions["submit_answer"])
    viewers = len(event_sessions["view_result"])
    sharers = len(event_sessions["share_result"])

    completion_rate = _pct(submitters, starters)
    share_rate = _pct(sharers, viewers)

    # Average answers per daily question (Q1 + Q2 across real sets)
    active_sets_row = conn.execute("SELECT COUNT(*) as cnt FROM mindle_sets").fetchone()
    total_sets = active_sets_row["cnt"] if active_sets_row else 1
    avg_answers_per_question = round((len(q1_rows) + len(q2_rows)) / max(1, total_sets * 2), 1)

    # B. Funnel Analysis
    landing_cnt = max(len(event_sessions["landing_view"]), starters)
    funnel_steps = [
        {"step": "Landing page", "count": landing_cnt},
        {"step": "Start playing", "count": starters},
        {"step": "Submit answer", "count": submitters},
        {"step": "View result", "count": viewers},
        {"step": "Share result", "count": sharers},
    ]

    biggest_dropoff = {"from": "N/A", "to": "N/A", "dropPercent": 0.0}
    for i, item in enumerate(funnel_steps):
        if i == 0:
            item["conversionFromPrev"] = 100.0
        else:
            prev = funnel_steps[i - 1]["count"]
            conv = _pct(item["count"], prev)
            item["conversionFromPrev"] = conv
            drop = round(100.0 - conv, 1) if prev > 0 else 0.0
            if prev > 0 and drop >= biggest_dropoff["dropPercent"]:
                biggest_dropoff = {
                    "from": funnel_steps[i - 1]["step"],
                    "to": item["step"],
                    "dropPercent": drop,
                }

    # C. User Segmentation
    new_users = 0
    returning_users = 0
    streak_users = 0
    play_no_share = 0
    stopped_returning = 0

    # D. Cohort Retention Analysis
    cohorts_map: dict[str, list[str]] = defaultdict(list)

    for sid, dates_set in session_dates.items():
        sorted_dates = sorted(dates_set)
        first_date_str = sorted_dates[0]
        last_date_str = sorted_dates[-1]
        cohorts_map[first_date_str].append(sid)

        if len(sorted_dates) == 1:
            new_users += 1
        else:
            returning_users += 1

        if _has_consecutive_days(sorted_dates):
            streak_users += 1

        evs = session_events[sid]
        if "submit_answer" in evs and "share_result" not in evs:
            play_no_share += 1

        try:
            last_dt = datetime.strptime(last_date_str, "%Y-%m-%d").date()
            if len(sorted_dates) == 1 and (today_date - last_dt).days >= 3:
                stopped_returning += 1
        except ValueError:
            pass

    cohort_rows = []
    d7_eligible_total = 0
    d7_retained_total = 0

    for cohort_date_str in sorted(cohorts_map.keys(), reverse=True)[:10]:
        sids = cohorts_map[cohort_date_str]
        try:
            cohort_dt = datetime.strptime(cohort_date_str, "%Y-%m-%d").date()
        except ValueError:
            continue

        age_days = (today_date - cohort_dt).days
        d1_cnt = 0
        d7_cnt = 0
        d30_cnt = 0

        for sid in sids:
            for d_str in session_dates[sid]:
                try:
                    d_dt = datetime.strptime(d_str, "%Y-%m-%d").date()
                except ValueError:
                    continue
                delta = (d_dt - cohort_dt).days
                if delta == 1:
                    d1_cnt += 1
                if delta >= 7:
                    d7_cnt += 1
                if delta >= 30:
                    d30_cnt += 1

        if age_days >= 7:
            d7_eligible_total += len(sids)
            d7_retained_total += d7_cnt

        cohort_rows.append(
            {
                "cohortDate": cohort_date_str,
                "users": len(sids),
                "d1Rate": _pct(d1_cnt, len(sids)) if age_days >= 1 else None,
                "d7Rate": _pct(d7_cnt, len(sids)) if age_days >= 7 else None,
                "d30Rate": _pct(d30_cnt, len(sids)) if age_days >= 30 else None,
            }
        )

    day7_retention = _pct(d7_retained_total, d7_eligible_total)

    # Set 1 vs Set 2 completion comparison
    set1_cnt = sum(1 for r in q2_rows if r["set_number"] == 1)
    set2_cnt = sum(1 for r in q2_rows if r["set_number"] == 2)

    # E. Product Insights & Recommendation
    total_tracked = max(1, len(session_dates))
    streak_ratio = _pct(streak_users, total_tracked)

    if biggest_dropoff["to"] == "Share result":
        recommendation = "Share rate is the main bottleneck. Make the 'Share my Mindle' button more prominent right after the Q2 uniqueness reveal and pre-fill a punchier challenge line."
    elif biggest_dropoff["to"] == "Start playing":
        recommendation = "Visitors are bouncing before entering a name. Test letting players answer Set 1 Q1 immediately on the first screen and ask for their name only before revealing results."
    elif biggest_dropoff["to"] == "Submit answer":
        recommendation = "Players start but drop off before finishing Set 1. Keep prompts punchy and under 12 words so the 3D card feels effortless."
    else:
        recommendation = "Funnel is healthy. Focus on daily retention by promoting tomorrow's Mindle countdown and teasing Set 2's redemption dare."

    return {
        "kpis": {
            "dau": dau,
            "completionRate": completion_rate,
            "shareRate": share_rate,
            "day7Retention": day7_retention,
            "avgAnswersPerQuestion": avg_answers_per_question,
        },
        "funnel": {
            "steps": funnel_steps,
            "biggestDropoff": biggest_dropoff,
        },
        "segments": {
            "newUsers": new_users,
            "returningUsers": returning_users,
            "streakUsers": streak_users,
            "playWithoutSharing": play_no_share,
            "stoppedReturning": stopped_returning,
        },
        "cohorts": cohort_rows,
        "abTest": {
            "name": "Share CTA Copy (A vs B)",
            "variantA": {
                "label": "Share my Mindle",
                "views": len(ab_views["A"]),
                "shares": len(ab_shares["A"]),
                "shareRate": _pct(len(ab_shares["A"]), len(ab_views["A"])),
            },
            "variantB": {
                "label": "Dare a friend to beat this",
                "views": len(ab_views["B"]),
                "shares": len(ab_shares["B"]),
                "shareRate": _pct(len(ab_shares["B"]), len(ab_views["B"])),
            },
            "status": (
                "Need 100+ views per variant for statistical confidence"
                if len(ab_views["A"]) < 100 or len(ab_views["B"]) < 100
                else (
                    "Variant A leading"
                    if _pct(len(ab_shares["A"]), len(ab_views["A"])) >= _pct(len(ab_shares["B"]), len(ab_views["B"]))
                    else "Variant B leading"
                )
            ),
        },
        "insights": {
            "whereDroppingOff": (
                f"Largest drop-off is from {biggest_dropoff['from']} to {biggest_dropoff['to']} ({biggest_dropoff['dropPercent']}% drop)."
                if biggest_dropoff["dropPercent"] > 0
                else "Not enough funnel data yet—play through Set 1 & Set 2 to populate live drop-off metrics."
            ),
            "streaksCorrelation": f"{streak_users} of {len(session_dates)} tracked players ({streak_ratio}%) built multi-day streaks, compared to {returning_users} total returning players.",
            "sharingBehavior": f"Share rate is {share_rate}% ({sharers} shares out of {viewers} result views); {play_no_share} players completed without sharing.",
            "questionFormatPerformance": f"Set 1 has {set1_cnt} completed sets vs. Set 2 with {set2_cnt} completed sets.",
            "recommendation": recommendation,
        },
    }
