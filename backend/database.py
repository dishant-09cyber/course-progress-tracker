import sqlite3
from pathlib import Path

# Define the database location
BASE_DIR = Path(__file__).resolve().parent.parent
DB_PATH = BASE_DIR / "course_tracker.db"


def connect_db():
    """
    Function Name:
        connect_db()

    Description:
        Establishes a connection between the Python
        application and the SQLite database.

    Parameters:
        None

    Returns:
        sqlite3.Connection: An active database connection.

    Purpose:
        Allows other Python functions to execute SQL
        queries and interact with the database.
    """

    conn = sqlite3.connect(DB_PATH)

    # Enable foreign key constraints
    conn.execute("PRAGMA foreign_keys = ON")

    # Return rows as dictionary-like objects
    conn.row_factory = sqlite3.Row

    return conn

def get_all_courses():
    """
    Function Name:
        get_all_courses()

    Description:
        Retrieves all course records from the database.

    Parameters:
        None

    Returns:
        list: A list containing all course records.

    Purpose:
        Used to display available courses in the
        Course Progress Tracker dashboard.
    """

    conn = connect_db()

    try:
        cursor = conn.cursor()

        cursor.execute("SELECT * FROM courses")

        courses = cursor.fetchall()

        return [dict(course) for course in courses]

    finally:
        conn.close()

def get_course_details(course_id):
    """
    Function Name:
        get_course_details()

    Description:
        Retrieves the details of a specific course
        using its unique course ID.

    Parameters:
        course_id (int): Unique ID of the course.

    Returns:
        dict: Course details if found.
        None: If the course does not exist.

    Purpose:
        Used when the instructor selects a particular
        course from the dashboard.
    """

    conn = connect_db()

    try:
        cursor = conn.cursor()

        cursor.execute("""
            SELECT *
            FROM courses
            WHERE course_id = ?
        """, (course_id,))

        course = cursor.fetchone()

        return dict(course) if course else None

    finally:
        conn.close()

def get_all_topics(course_code):
    """
    Function Name:
        get_all_topics()

    Description:
        Retrieves all planned topics associated with
        a particular course.

    Parameters:
        course_code (str): University course code.

    Returns:
        list: All topics belonging to the course.

    Purpose:
        Used to display the complete syllabus
        in the application.
    """

    conn = connect_db()

    try:
        cursor = conn.cursor()

        cursor.execute("""
            SELECT *
            FROM planned_topics
            WHERE course_code = ?
            ORDER BY planned_week, topic_id
        """, (course_code,))

        topics = cursor.fetchall()

        return [dict(topic) for topic in topics]

    finally:
        conn.close()

def get_topics_by_week(week, course_code):
    """
    Function Name:
        get_topics_by_week()

    Description:
        Retrieves all topics originally planned
        for a specific teaching week.

    Parameters:
        week (int): Teaching week number.
        course_code (str): University course code.

    Returns:
        list: Topics scheduled for that week.

    Purpose:
        Used to display the original weekly syllabus
        in the dashboard.
    """

    conn = connect_db()

    try:
        cursor = conn.cursor()

        cursor.execute("""
            SELECT *
            FROM planned_topics
            WHERE planned_week = ?
            AND course_code = ?
        """, (week, course_code))

        topics = cursor.fetchall()

        return [dict(topic) for topic in topics]

    finally:
        conn.close()

def get_topics_by_unit(unit, course_code):
    """
    Function Name:
        get_topics_by_unit()

    Description:
        Retrieves all topics belonging to a
        particular unit of a course.

    Parameters:
        unit (str): Unit name, such as 'Unit 1'.
        course_code (str): University course code.

    Returns:
        list: Topics belonging to the selected unit.

    Purpose:
        Used to display unit-wise syllabus and
        calculate unit-wise progress.
    """

    conn = connect_db()

    try:
        cursor = conn.cursor()

        cursor.execute("""
            SELECT *
            FROM planned_topics
            WHERE unit = ?
            AND course_code = ?
        """, (unit, course_code))

        topics = cursor.fetchall()

        return [dict(topic) for topic in topics]

    finally:
        conn.close()