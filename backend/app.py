"""
Tangent BIM Insight — Flask API server.

Endpoints consumed by the WPF desktop agents and the React web dashboard.
Run: python backend/app.py
Data stored in backend/bim_insight.db (SQLite).
"""

import os
import csv
import json
import hashlib
import sqlite3
import io
from datetime import date, datetime, timedelta
from functools import wraps
from flask import Flask, g, jsonify, request, send_file, abort
from flask_cors import CORS

app = Flask(__name__)
CORS(app, supports_credentials=True)

# Admin password — override with ADMIN_PASSWORD env var
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "Tangent@2026")

DB_PATH = os.path.join(os.path.dirname(__file__), "bim_insight.db")


# ── Database helpers ─────────────────────────────────────────────────────────

def get_db():
    if "db" not in g:
        g.db = sqlite3.connect(DB_PATH)
        g.db.row_factory = sqlite3.Row
        g.db.execute("PRAGMA journal_mode=WAL")
        g.db.execute("PRAGMA foreign_keys=ON")
    return g.db


@app.teardown_appcontext
def close_db(exc):
    db = g.pop("db", None)
    if db is not None:
        db.close()


def query(sql, args=(), one=False):
    cur = get_db().execute(sql, args)
    rv = cur.fetchall()
    return (rv[0] if rv else None) if one else rv


def execute(sql, args=()):
    db = get_db()
    cur = db.execute(sql, args)
    db.commit()
    return cur


def init_db():
    db = sqlite3.connect(DB_PATH)
    db.execute("PRAGMA journal_mode=WAL")
    db.executescript("""
        CREATE TABLE IF NOT EXISTS profiles (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            name        TEXT    NOT NULL,
            email       TEXT    NOT NULL UNIQUE,
            pw_hash     TEXT,
            active      INTEGER NOT NULL DEFAULT 1,
            created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS sessions (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            profile_id  INTEGER REFERENCES profiles(id) ON DELETE CASCADE,
            machine     TEXT    NOT NULL,
            windows_user TEXT   NOT NULL,
            logged_in   INTEGER NOT NULL DEFAULT 0,
            id_status   TEXT    NOT NULL DEFAULT 'OK',
            shared_with TEXT,
            updated_at  TEXT    NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS history (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            ts          TEXT    NOT NULL DEFAULT (datetime('now')),
            event       TEXT    NOT NULL,
            profile_id  INTEGER REFERENCES profiles(id) ON DELETE SET NULL,
            email       TEXT,
            prev_email  TEXT,
            machine     TEXT
        );

        CREATE TABLE IF NOT EXISTS tracking (
            id           INTEGER PRIMARY KEY AUTOINCREMENT,
            track_date   TEXT    NOT NULL,
            profile_id   INTEGER REFERENCES profiles(id) ON DELETE CASCADE,
            revit_secs   INTEGER NOT NULL DEFAULT 0,
            meeting_secs INTEGER NOT NULL DEFAULT 0,
            idle_secs    INTEGER NOT NULL DEFAULT 0,
            project      TEXT,
            UNIQUE(track_date, profile_id)
        );

        CREATE TABLE IF NOT EXISTS hourly_buckets (
            id           INTEGER PRIMARY KEY AUTOINCREMENT,
            track_date   TEXT    NOT NULL,
            hour         INTEGER NOT NULL,
            revit_mins   INTEGER NOT NULL DEFAULT 0,
            meeting_mins INTEGER NOT NULL DEFAULT 0,
            idle_mins    INTEGER NOT NULL DEFAULT 0,
            UNIQUE(track_date, hour)
        );
    """)
    db.commit()
    db.close()


# ── Auth ─────────────────────────────────────────────────────────────────────

def require_admin(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get("X-Admin-Token", "")
        if token != ADMIN_PASSWORD:
            return jsonify({"error": "Unauthorized"}), 401
        return f(*args, **kwargs)
    return decorated


# ── Health ───────────────────────────────────────────────────────────────────

@app.route("/health")
def health():
    return jsonify({"status": "ok", "ts": datetime.utcnow().isoformat()})


# ── Auth endpoint ─────────────────────────────────────────────────────────────

@app.route("/admin/login", methods=["POST"])
def admin_login():
    data = request.get_json(force=True)
    if data.get("password") == ADMIN_PASSWORD:
        return jsonify({"token": ADMIN_PASSWORD})
    return jsonify({"error": "Invalid password"}), 401


# ── Profiles ──────────────────────────────────────────────────────────────────

@app.route("/profiles")
def get_profiles():
    rows = query("SELECT id, name, email, active, created_at FROM profiles ORDER BY name")
    return jsonify([dict(r) for r in rows])


@app.route("/profiles", methods=["POST"])
@require_admin
def create_profile():
    d = request.get_json(force=True)
    name  = (d.get("name", "") or "").strip()
    email = (d.get("email", "") or "").strip().lower()
    pwd   = d.get("password", "")
    if not name or not email:
        return jsonify({"error": "name and email are required"}), 400
    pw_hash = hashlib.sha256(pwd.encode()).hexdigest() if pwd else None
    try:
        cur = execute(
            "INSERT INTO profiles (name, email, pw_hash, active) VALUES (?,?,?,1)",
            (name, email, pw_hash),
        )
        execute(
            "INSERT INTO history (event, email, machine) VALUES (?,?,?)",
            ("PROFILE_CREATED", email, "WEB"),
        )
        return jsonify({"id": cur.lastrowid, "name": name, "email": email, "active": 1}), 201
    except sqlite3.IntegrityError:
        return jsonify({"error": "Email already in use"}), 409


@app.route("/profiles/<int:pid>", methods=["PUT"])
@require_admin
def update_profile(pid):
    d = request.get_json(force=True)
    row = query("SELECT id FROM profiles WHERE id=?", (pid,), one=True)
    if not row:
        return jsonify({"error": "Not found"}), 404
    name  = (d.get("name") or "").strip() or None
    email = (d.get("email") or "").strip().lower() or None
    pwd   = d.get("password")
    if name:
        execute("UPDATE profiles SET name=? WHERE id=?", (name, pid))
    if email:
        try:
            execute("UPDATE profiles SET email=? WHERE id=?", (email, pid))
        except sqlite3.IntegrityError:
            return jsonify({"error": "Email already in use. Try a different email."}), 409
    if pwd:
        pw_hash = hashlib.sha256(pwd.encode()).hexdigest()
        execute("UPDATE profiles SET pw_hash=? WHERE id=?", (pw_hash, pid))
    if "active" in d:
        execute("UPDATE profiles SET active=? WHERE id=?", (int(bool(d["active"])), pid))
    row = query("SELECT id, name, email, active FROM profiles WHERE id=?", (pid,), one=True)
    return jsonify(dict(row))


@app.route("/profiles/<int:pid>", methods=["DELETE"])
@require_admin
def delete_profile(pid):
    execute("DELETE FROM profiles WHERE id=?", (pid,))
    return jsonify({"deleted": pid})


# ── Sessions ──────────────────────────────────────────────────────────────────

@app.route("/sessions")
def get_sessions():
    rows = query("""
        SELECT s.id, p.name AS person, p.email, s.windows_user AS win,
               s.machine, s.logged_in AS [in], s.id_status AS status, s.shared_with AS shared
        FROM sessions s
        LEFT JOIN profiles p ON p.id = s.profile_id
        ORDER BY s.id
    """)
    result = []
    for i, r in enumerate(rows, 1):
        row = dict(r)
        row["sl"] = i
        row["in"] = bool(row["in"])
        row["shared"] = row["shared"] or ""
        row["row"] = "shared" if row["status"] == "SHARED" else ""
        result.append(row)
    return jsonify(result)


@app.route("/sessions", methods=["POST"])
def upsert_session():
    """Called by WPF desktop agents to report current login state."""
    d = request.get_json(force=True)
    email   = (d.get("email", "") or "").strip().lower()
    machine = (d.get("machine", "") or "").strip()
    win_user = (d.get("windows_user", "") or "").strip()
    logged_in = int(bool(d.get("logged_in", False)))
    id_status  = d.get("id_status", "OK")
    shared_with = d.get("shared_with")

    # look up or create profile
    row = query("SELECT id FROM profiles WHERE email=?", (email,), one=True)
    if not row:
        execute("INSERT OR IGNORE INTO profiles (name, email) VALUES (?,?)", (email.split("@")[0], email))
        row = query("SELECT id FROM profiles WHERE email=?", (email,), one=True)
    pid = row["id"]

    # upsert session
    existing = query("SELECT id FROM sessions WHERE profile_id=? AND machine=?", (pid, machine), one=True)
    if existing:
        execute(
            "UPDATE sessions SET logged_in=?, id_status=?, shared_with=?, windows_user=?, updated_at=datetime('now') WHERE id=?",
            (logged_in, id_status, shared_with, win_user, existing["id"]),
        )
    else:
        execute(
            "INSERT INTO sessions (profile_id, machine, windows_user, logged_in, id_status, shared_with) VALUES (?,?,?,?,?,?)",
            (pid, machine, win_user, logged_in, id_status, shared_with),
        )

    # history event
    prev_status = existing and query("SELECT id_status FROM sessions WHERE id=?", (existing["id"],), one=True)
    evt = "LOGIN" if logged_in else "LOGOUT"
    if id_status == "SHARED":
        evt = "ID_SHARED"
    execute(
        "INSERT INTO history (event, profile_id, email, machine) VALUES (?,?,?,?)",
        (evt, pid, email, machine),
    )
    return jsonify({"ok": True})


# ── History ────────────────────────────────────────────────────────────────────

@app.route("/history")
def get_history():
    dt = request.args.get("date")
    event_filter = request.args.get("event")
    sql = """
        SELECT h.ts, h.event, p.name AS person, h.email,
               COALESCE(h.prev_email,'') AS prev, h.machine
        FROM history h
        LEFT JOIN profiles p ON p.id = h.profile_id
    """
    args = []
    where = []
    if dt:
        where.append("date(h.ts) = ?")
        args.append(dt)
    if event_filter and event_filter != "ALL":
        where.append("h.event = ?")
        args.append(event_filter)
    if where:
        sql += " WHERE " + " AND ".join(where)
    sql += " ORDER BY h.ts DESC LIMIT 500"
    rows = query(sql, args)
    return jsonify([{
        "ts":     r["ts"],
        "evt":    r["event"],
        "person": r["person"] or r["email"],
        "email":  r["email"] or "",
        "prev":   r["prev"],
        "machine":r["machine"] or "",
    } for r in rows])


@app.route("/history", methods=["POST"])
def add_history_event():
    """Called by WPF agents to log events directly."""
    d = request.get_json(force=True)
    email = (d.get("email", "") or "").strip().lower()
    row = query("SELECT id FROM profiles WHERE email=?", (email,), one=True)
    pid = row["id"] if row else None
    execute(
        "INSERT INTO history (ts, event, profile_id, email, prev_email, machine) VALUES (?,?,?,?,?,?)",
        (d.get("ts", datetime.utcnow().isoformat()), d["event"], pid, email,
         d.get("prev_email"), d.get("machine")),
    )
    return jsonify({"ok": True}), 201


@app.route("/history", methods=["DELETE"])
@require_admin
def clear_history():
    dt = request.args.get("date")
    if dt:
        execute("DELETE FROM history WHERE date(ts)=?", (dt,))
    else:
        execute("DELETE FROM history")
    return jsonify({"ok": True})


# ── Time Tracking ──────────────────────────────────────────────────────────────

@app.route("/tracking")
def get_tracking():
    dt = request.args.get("date", date.today().isoformat())

    # Team rows
    team_rows = query("""
        SELECT p.name, t.revit_secs, t.meeting_secs, t.idle_secs, t.project
        FROM tracking t
        JOIN profiles p ON p.id = t.profile_id
        WHERE t.track_date = ?
        ORDER BY t.revit_secs DESC
    """, (dt,))

    def secs_to_hms(s):
        h, rem = divmod(s, 3600)
        m, sec = divmod(rem, 60)
        return f"{h:02d}:{m:02d}:{sec:02d}"

    team = []
    revit_open = []
    totals = {"revit": 0, "meetings": 0, "idle": 0, "total": 0}
    seen_projects = {}

    for r in team_rows:
        name = r["name"] or ""
        active_s = r["revit_secs"]
        idle_s   = r["meeting_secs"]
        state = "Working" if active_s > 0 else "Idle"
        sts   = "🟢" if active_s > 0 else "🟡"
        team.append({
            "sts": sts,
            "user": name.split()[0].lower() + "." + (name.split()[1][0].lower() if len(name.split()) > 1 else "") if " " in name else name.lower(),
            "state": state,
            "project": r["project"] or "—",
            "active": secs_to_hms(r["revit_secs"]),
            "idle":   secs_to_hms(r["idle_secs"]),
        })
        totals["revit"]    += r["revit_secs"]
        totals["meetings"] += r["meeting_secs"]
        totals["idle"]     += r["idle_secs"]
        if r["project"] and r["project"] not in seen_projects:
            seen_projects[r["project"]] = r["revit_secs"]
            revit_open.append({"name": r["project"], "duration": secs_to_hms(r["revit_secs"])})

    totals["total"] = totals["revit"] + totals["meetings"] + totals["idle"]
    for k in ["revit", "meetings", "idle", "total"]:
        totals[k] = round(totals[k] / 3600, 1)

    # Hourly buckets
    hourly_rows = query(
        "SELECT hour, revit_mins, meeting_mins, idle_mins FROM hourly_buckets WHERE track_date=? ORDER BY hour",
        (dt,)
    )
    hourly = [{"hr": f"{r['hour']:02d}", "revit": r["revit_mins"], "meeting": r["meeting_mins"], "idle": r["idle_mins"]}
              for r in hourly_rows]

    return jsonify({
        "team": team,
        "revitOpen": revit_open,
        "hourly": hourly,
        "totals": totals,
        "sessionStart": "00:00:00",
        "meetingActive": False,
    })


@app.route("/tracking/session", methods=["POST"])
def record_tracking():
    """WPF agents POST their session summary here."""
    d = request.get_json(force=True)
    email = (d.get("email", "") or "").strip().lower()
    dt = d.get("date", date.today().isoformat())
    row = query("SELECT id FROM profiles WHERE email=?", (email,), one=True)
    if not row:
        execute("INSERT OR IGNORE INTO profiles (name, email) VALUES (?,?)", (email.split("@")[0], email))
        row = query("SELECT id FROM profiles WHERE email=?", (email,), one=True)
    pid = row["id"]
    execute("""
        INSERT INTO tracking (track_date, profile_id, revit_secs, meeting_secs, idle_secs, project)
        VALUES (?,?,?,?,?,?)
        ON CONFLICT(track_date, profile_id) DO UPDATE SET
            revit_secs   = revit_secs   + excluded.revit_secs,
            meeting_secs = meeting_secs + excluded.meeting_secs,
            idle_secs    = idle_secs    + excluded.idle_secs,
            project      = excluded.project
    """, (dt, pid, d.get("revit_secs", 0), d.get("meeting_secs", 0), d.get("idle_secs", 0), d.get("project")))

    # hourly bucket
    hr = d.get("hour")
    if hr is not None:
        execute("""
            INSERT INTO hourly_buckets (track_date, hour, revit_mins, meeting_mins, idle_mins)
            VALUES (?,?,?,?,?)
            ON CONFLICT(track_date, hour) DO UPDATE SET
                revit_mins   = revit_mins   + excluded.revit_mins,
                meeting_mins = meeting_mins + excluded.meeting_mins,
                idle_mins    = idle_mins    + excluded.idle_mins
        """, (dt, hr, d.get("revit_mins", 0), d.get("meeting_mins", 0), d.get("idle_mins", 0)))
    return jsonify({"ok": True})


@app.route("/tracking", methods=["DELETE"])
@require_admin
def delete_tracking():
    dt = request.args.get("date", date.today().isoformat())
    execute("DELETE FROM tracking WHERE track_date=?", (dt,))
    execute("DELETE FROM hourly_buckets WHERE track_date=?", (dt,))
    return jsonify({"ok": True})


# ── Exports ────────────────────────────────────────────────────────────────────

@app.route("/export/profiles")
def export_profiles():
    rows = query("SELECT name, email, active, created_at FROM profiles ORDER BY name")
    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(["Name", "Email", "Active", "Created"])
    for r in rows:
        w.writerow([r["name"], r["email"], "Yes" if r["active"] else "No", r["created_at"]])
    buf.seek(0)
    return send_file(
        io.BytesIO(buf.getvalue().encode()),
        mimetype="text/csv",
        as_attachment=True,
        download_name="profiles.csv",
    )


@app.route("/export/history")
def export_history():
    dt = request.args.get("date")
    sql = "SELECT h.ts, h.event, p.name, h.email, h.prev_email, h.machine FROM history h LEFT JOIN profiles p ON p.id=h.profile_id"
    args = []
    if dt:
        sql += " WHERE date(h.ts)=?"
        args.append(dt)
    sql += " ORDER BY h.ts DESC"
    rows = query(sql, args)
    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(["Timestamp", "Event", "Person", "Email", "Previous Email", "Machine"])
    for r in rows:
        w.writerow([r["ts"], r["event"], r["name"] or "", r["email"] or "", r["prev_email"] or "", r["machine"] or ""])
    buf.seek(0)
    return send_file(
        io.BytesIO(buf.getvalue().encode()),
        mimetype="text/csv",
        as_attachment=True,
        download_name=f"history{'-' + dt if dt else ''}.csv",
    )


@app.route("/export/tracking")
def export_tracking():
    dt = request.args.get("date", date.today().isoformat())
    rows = query("""
        SELECT p.name, t.revit_secs, t.meeting_secs, t.idle_secs, t.project
        FROM tracking t JOIN profiles p ON p.id=t.profile_id
        WHERE t.track_date=? ORDER BY t.revit_secs DESC
    """, (dt,))
    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(["Name", "Date", "Revit (h)", "Meetings (h)", "Idle (h)", "Project"])
    for r in rows:
        w.writerow([r["name"], dt, round(r["revit_secs"]/3600, 2),
                    round(r["meeting_secs"]/3600, 2), round(r["idle_secs"]/3600, 2), r["project"] or ""])
    buf.seek(0)
    return send_file(
        io.BytesIO(buf.getvalue().encode()),
        mimetype="text/csv",
        as_attachment=True,
        download_name=f"tracking-{dt}.csv",
    )


# ── Bootstrap ─────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    init_db()
    # Seed with sample data if empty
    import sys
    if "--seed" in sys.argv or not os.path.exists(DB_PATH) or sqlite3.connect(DB_PATH).execute("SELECT COUNT(*) FROM profiles").fetchone()[0] == 0:
        try:
            from seed_data import seed
            seed(DB_PATH)
        except Exception as e:
            print(f"Seed skipped: {e}")
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=True)
