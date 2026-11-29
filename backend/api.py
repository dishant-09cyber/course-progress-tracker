"""Local HTTP API for the Course Progress Tracker web app."""

import csv
from contextlib import closing
from datetime import date
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import io
import json
import logging
import sqlite3
from uuid import uuid4

from database import connect_db


def required_text(value, label):
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"{label} is required.")
    return value.strip()


def valid_week(value, maximum):
    if type(value) is not int or not 1 <= value <= maximum:
        raise ValueError(f"Week must be between 1 and {maximum}.")
    return value


def add_topic(conn, code, title, unit, planned, week, status="Pending", remarks=None,
              completed_date=None, unit_name=None, activity_type="class"):
    topic_id = uuid4().hex
    conn.execute(
        """INSERT INTO planned_topics
           (topic_id, course_code, unit, unit_name, activity_type, topic_name, planned_week)
           VALUES (?, ?, ?, ?, ?, ?, ?)""",
        (topic_id, code, unit, unit_name or unit, activity_type, title, planned),
    )
    conn.execute(
        """INSERT INTO topic_progress
           (topic_id, status, completed_date, rescheduled_week, remarks)
           VALUES (?, ?, ?, ?, ?)""",
        (topic_id, status, completed_date, week if week != planned else None, remarks),
    )


def import_topics(conn, code, maximum, source):
    reader = csv.DictReader(io.StringIO(required_text(source, "CSV").lstrip("\ufeff")))
    fields = set(reader.fieldnames or [])
    if {"Topic", "Planned week"} <= fields:
        title_key, unit_key, planned_key, week_key, status_key = (
            "Topic", "Unit", "Planned week", "Current week", "Status"
        )
    elif {"topic", "week"} <= fields:
        title_key, unit_key, planned_key, week_key, status_key = (
            "topic", "unit", "week", "rescheduled_week", "status"
        )
    else:
        raise ValueError("CSV must include Topic and Planned week, or topic and week.")
    count = 0
    for row in reader:
        if row.get("course_code") and row["course_code"] != code:
            raise ValueError(f"CSV row {reader.line_num} belongs to another course.")
        title = required_text(row.get(title_key), f"Topic on CSV row {reader.line_num}")
        try:
            planned = valid_week(int(row.get(planned_key) or ""), maximum)
            week = valid_week(int(row.get(week_key) or planned), maximum)
        except ValueError as error:
            raise ValueError(f"Invalid week on CSV row {reader.line_num}.") from error
        status = row.get(status_key)
        if status != "Completed":
            status = "Rescheduled" if week != planned else "Pending"
        completed_date = None
        if status == "Completed":
            completed_date = row.get("completed_date") or date.today().isoformat()
            date.fromisoformat(completed_date)
        add_topic(conn, code, title, row.get(unit_key) or "General", planned, week,
                  status, row.get("remarks"), completed_date, row.get("unit_name"),
                  row.get("type") or "class")
        count += 1
    if not count:
        raise ValueError("CSV must contain at least one topic.")


def update_workspace(conn, course, data):
    action = data.get("action")
    code, maximum = course["course_code"], course["total_weeks"]
    if action == "course":
        name = required_text(data.get("name"), "Course name")
        new_code = required_text(data.get("code"), "Course code")
        start = date.fromisoformat(required_text(data.get("start"), "Start date")).isoformat()
        weeks = valid_week(data.get("weeks"), 52)
        if conn.execute(
            """SELECT 1 FROM planned_topics p LEFT JOIN topic_progress t USING (topic_id)
               WHERE p.course_code = ? AND (p.planned_week > ? OR t.rescheduled_week > ?)""",
            (code, weeks, weeks),
        ).fetchone():
            raise ValueError("Move topics outside the new semester length before shortening it.")
        conn.execute("PRAGMA defer_foreign_keys = ON")
        conn.execute(
            """UPDATE courses SET course_code = ?, course_name = ?, start_date = ?, total_weeks = ?
               WHERE course_id = ?""",
            (new_code, name, start, weeks, course["course_id"]),
        )
        conn.execute("UPDATE planned_topics SET course_code = ? WHERE course_code = ?", (new_code, code))
        return
    if action == "import":
        import_topics(conn, code, maximum, data.get("csv"))
        return
    if action == "add":
        planned = valid_week(data.get("week"), maximum)
        add_topic(conn, code, required_text(data.get("title"), "Topic title"), "General", planned, planned)
        return

    topic_id = required_text(data.get("id"), "Topic ID")
    topic = conn.execute(
        """SELECT p.planned_week, t.rescheduled_week
           FROM planned_topics p LEFT JOIN topic_progress t USING (topic_id)
           WHERE p.topic_id = ? AND p.course_code = ?""",
        (topic_id, code),
    ).fetchone()
    if topic is None:
        raise LookupError("Topic not found.")
    if action == "delete":
        conn.execute("DELETE FROM topic_progress WHERE topic_id = ?", (topic_id,))
        conn.execute("DELETE FROM planned_topics WHERE topic_id = ?", (topic_id,))
        return

    conn.execute("INSERT OR IGNORE INTO topic_progress (topic_id) VALUES (?)", (topic_id,))
    if action == "complete":
        conn.execute(
            """UPDATE topic_progress SET status = 'Completed', completed_date = COALESCE(completed_date, ?)
               WHERE topic_id = ?""",
            (date.today().isoformat(), topic_id),
        )
    elif action == "reschedule":
        week = valid_week(data.get("week"), maximum)
        if week == topic["planned_week"]:
            raise ValueError("Choose a week different from the original planned week.")
        remarks = required_text(data.get("reason"), "Rescheduling reason")
        conn.execute(
            """UPDATE topic_progress SET status = 'Rescheduled', completed_date = NULL,
               rescheduled_week = ?, remarks = ? WHERE topic_id = ?""",
            (week, remarks, topic_id),
        )
    elif action == "edit":
        planned = valid_week(data.get("week"), maximum)
        title = required_text(data.get("title"), "Topic title")
        conn.execute(
            "UPDATE planned_topics SET topic_name = ?, planned_week = ? WHERE topic_id = ?",
            (title, planned, topic_id),
        )
        if planned == topic["rescheduled_week"]:
            conn.execute(
                """UPDATE topic_progress SET rescheduled_week = NULL,
                   status = CASE WHEN status = 'Rescheduled' THEN 'Pending' ELSE status END
                   WHERE topic_id = ?""",
                (topic_id,),
            )
    else:
        raise ValueError("Unknown action.")


def workspace(data=None):
    with closing(connect_db()) as conn, conn:
        conn.execute("BEGIN IMMEDIATE" if data is not None else "BEGIN")
        course = conn.execute("SELECT * FROM courses ORDER BY course_id LIMIT 1").fetchone()
        if course is None:
            raise LookupError("No course found in the database.")
        if data is not None:
            update_workspace(conn, course, data)
        course = conn.execute(
            """SELECT course_name AS name, course_code AS code, start_date AS start, total_weeks AS weeks
               FROM courses WHERE course_id = ?""",
            (course["course_id"],),
        ).fetchone()
        topics = conn.execute(
            """SELECT p.topic_id AS id, p.topic_name AS title, CAST(p.unit AS TEXT) AS unit,
                      p.planned_week AS planned, COALESCE(t.rescheduled_week, p.planned_week) AS week,
                      COALESCE(t.status, 'Pending') AS status, t.remarks AS reason
               FROM planned_topics p LEFT JOIN topic_progress t USING (topic_id)
               WHERE p.course_code = ? ORDER BY p.planned_week, p.rowid""",
            (course["code"],),
        )
        return {"course": dict(course), "topics": [dict(topic) for topic in topics]}


class TrackerHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.handle_workspace()

    def do_POST(self):
        self.handle_workspace()

    def handle_workspace(self):
        if self.path != "/api/workspace":
            self.respond(404, {"error": "Route not found."})
            return
        try:
            data = None
            if self.command == "POST":
                if self.headers.get_content_type() != "application/json":
                    self.respond(415, {"error": "Expected application/json."})
                    return
                length = int(self.headers.get("Content-Length", "0"))
                if not 0 < length <= 2_000_000:
                    self.respond(413, {"error": "Request must be between 1 byte and 2 MB."})
                    return
                data = json.loads(self.rfile.read(length))
                if not isinstance(data, dict):
                    raise ValueError("Expected a JSON object.")
            self.respond(200, workspace(data))
        except (ValueError, csv.Error) as error:
            self.respond(400, {"error": str(error)})
        except LookupError as error:
            self.respond(404, {"error": str(error)})
        except sqlite3.IntegrityError:
            self.respond(409, {"error": "The change conflicts with an existing database record."})
        except sqlite3.Error:
            logging.exception("Database request failed")
            self.respond(500, {"error": "The database request failed."})

    def respond(self, status, data):
        body = json.dumps(data).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 8000), TrackerHandler) as server:
        print("Course Tracker API listening at http://127.0.0.1:8000", flush=True)
        server.serve_forever()
