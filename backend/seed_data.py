"""Seed the SQLite database with realistic sample data."""
import sqlite3
import hashlib
from datetime import date, datetime, timedelta

PROFILES = [
    (1, "Adam Johnson",   "adam.johnson@tangentlandscape.com",   True),
    (2, "Sara Khalil",    "sara.khalil@tangentlandscape.com",    True),
    (3, "Marcus Lee",     "marcus.lee@tangentlandscape.com",     True),
    (4, "Priya Rao",      "priya.rao@tangentlandscape.com",      False),
    (5, "Yara Fahd",      "yara.fahd@tangentlandscape.com",      True),
    (6, "Daniel Otieno",  "daniel.otieno@tangentlandscape.com",  False),
    (7, "Iman Saleh",     "iman.saleh@tangentlandscape.com",     True),
    (8, "Tomás Bravo",    "tomas.bravo@tangentlandscape.com",    True),
]

SESSIONS = [
    (1, "DESKTOP-9F4K2L", "a.johnson",  True,  "OK",     None,                         True),
    (2, "DESKTOP-T7MK21", "s.khalil",   True,  "OK",     None,                         False),
    (3, "DESKTOP-4HQ23P", "m.lee",      True,  "SHARED", "Also on DESKTOP-PRRT09",     False),
    (4, "DESKTOP-9P0LKV", "p.rao",      False, "OK",     None,                         False),
    (5, "DESKTOP-Q0XX12", "y.fahd",     True,  "OK",     None,                         False),
    (6, "DESKTOP-2BHR8X", "d.otieno",   False, "OK",     None,                         False),
    (7, "DESKTOP-K5NN2A", "i.saleh",    True,  "OK",     None,                         False),
    (8, "DESKTOP-PRRT09", "t.bravo",    True,  "SHARED", "Also on DESKTOP-4HQ23P",     False),
]

HISTORY = [
    ("2026-04-27 09:42:11", "LOGIN",         1, "adam.johnson@tangentlandscape.com",   None,                                       "DESKTOP-9F4K2L"),
    ("2026-04-27 09:38:02", "LOGIN",         2, "sara.khalil@tangentlandscape.com",    None,                                       "DESKTOP-T7MK21"),
    ("2026-04-27 09:35:48", "ID_SHARED",     3, "marcus.lee@tangentlandscape.com",     None,                                       "DESKTOP-PRRT09"),
    ("2026-04-27 09:31:05", "PROJECT_OPEN",  5, "yara.fahd@tangentlandscape.com",      None,                                       "DESKTOP-Q0XX12"),
    ("2026-04-27 09:14:33", "LOGOUT",        4, "priya.rao@tangentlandscape.com",      None,                                       "DESKTOP-9P0LKV"),
    ("2026-04-27 09:02:18", "ID_SWITCHED",   6, "daniel.otieno@tangentlandscape.com",  "d.otieno-personal@tangentlandscape.com",   "DESKTOP-2BHR8X"),
    ("2026-04-27 08:58:00", "LOGIN",         7, "iman.saleh@tangentlandscape.com",     None,                                       "DESKTOP-K5NN2A"),
    ("2026-04-27 08:51:42", "LOGIN",         8, "tomas.bravo@tangentlandscape.com",    None,                                       "DESKTOP-PRRT09"),
    ("2026-04-26 17:22:55", "LOGOUT",        1, "adam.johnson@tangentlandscape.com",   None,                                       "DESKTOP-9F4K2L"),
    ("2026-04-26 16:48:09", "PROJECT_CLOSE", 2, "sara.khalil@tangentlandscape.com",    None,                                       "DESKTOP-T7MK21"),
    ("2026-04-26 16:21:00", "PROJECT_OPEN",  3, "marcus.lee@tangentlandscape.com",     None,                                       "DESKTOP-4HQ23P"),
    ("2026-04-26 15:55:14", "MEETING_START", 1, "adam.johnson@tangentlandscape.com",   None,                                       "DESKTOP-9F4K2L"),
]

# (profile_id, revit_secs, meeting_secs, idle_secs, project)
TRACKING = [
    (1, 4*3600+12*60+38, 0,          8*60+22,    "Riverside_Park.rvt"),
    (2, 3*3600+55*60+ 1, 0,          14*60+5,    "Marina_Promenade.rvt"),
    (3, 2*3600+ 8*60+11, 45*60,      0,          "Souk_Roundabout.rvt"),
    (5, 3*3600+ 2*60+44, 0,          21*60+8,    "Marina_Promenade.rvt"),
    (6, 32*60+9,         0,          1*3600+48*60+22, None),
    (7, 2*3600+48*60+12, 0,          5*60+11,    "Riverside_Park.rvt"),
    (8, 1*3600+24*60+ 0, 0,          32*60+14,   "Souk_Roundabout.rvt"),
]

HOURLY = [
    (9,  42, 8,  4),
    (10, 50, 6,  4),
    (11, 36, 18, 6),
    (12, 14, 4,  30),
    (13, 24, 30, 6),
    (14, 48, 8,  4),
    (15, 52, 4,  4),
    (16, 38, 16, 6),
    (17, 24, 6,  12),
]


def seed(db_path):
    db = sqlite3.connect(db_path)
    db.execute("PRAGMA foreign_keys=ON")
    pw = hashlib.sha256("Tangent@2026".encode()).hexdigest()
    today = date.today().isoformat()

    for (pid, name, email, active) in PROFILES:
        db.execute(
            "INSERT OR IGNORE INTO profiles (id, name, email, pw_hash, active) VALUES (?,?,?,?,?)",
            (pid, name, email, pw, int(active)),
        )

    for (pid, machine, win_user, logged_in, id_status, shared_with, _current) in SESSIONS:
        db.execute(
            "INSERT OR IGNORE INTO sessions (profile_id, machine, windows_user, logged_in, id_status, shared_with) VALUES (?,?,?,?,?,?)",
            (pid, machine, win_user, int(logged_in), id_status, shared_with),
        )

    for (ts, evt, pid, email, prev, machine) in HISTORY:
        db.execute(
            "INSERT OR IGNORE INTO history (ts, event, profile_id, email, prev_email, machine) VALUES (?,?,?,?,?,?)",
            (ts, evt, pid, email, prev, machine),
        )

    for (pid, revit, meeting, idle, project) in TRACKING:
        db.execute(
            "INSERT OR IGNORE INTO tracking (track_date, profile_id, revit_secs, meeting_secs, idle_secs, project) VALUES (?,?,?,?,?,?)",
            (today, pid, revit, meeting, idle, project),
        )

    for (hr, revit, meeting, idle) in HOURLY:
        db.execute(
            "INSERT OR IGNORE INTO hourly_buckets (track_date, hour, revit_mins, meeting_mins, idle_mins) VALUES (?,?,?,?,?)",
            (today, hr, revit, meeting, idle),
        )

    db.commit()
    db.close()
    print("✓ Database seeded")


if __name__ == "__main__":
    import sys
    path = sys.argv[1] if len(sys.argv) > 1 else "backend/bim_insight.db"
    seed(path)
