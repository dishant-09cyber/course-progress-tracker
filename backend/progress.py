from database import connect_db

def calculate_overall_progress(course_code):
    """
    Function Name:
        calculate_overall_progress()

    Description:
        Calculates the overall completion percentage
        of a course using its completed and total topics.

    Parameters:
        course_code (str): Unique course code.

    Returns:
        float: Overall completion percentage.

    Purpose:
        Used to display the overall course completion
        percentage on the dashboard.
    """

    conn = connect_db()

    try:
        cursor = conn.cursor()

        cursor.execute("""
            SELECT
                COUNT(*) AS total_topics,
                SUM(CASE
                    WHEN t.status = 'Completed' THEN 1
                    ELSE 0
                END) AS completed_topics

            FROM planned_topics p

            JOIN topic_progress t
            ON p.topic_id = t.topic_id

            WHERE p.course_code = ?
        """, (course_code,))

        result = cursor.fetchone()

        total = result["total_topics"]
        completed = result["completed_topics"] or 0

        if total == 0:
            return 0.0

        return round((completed / total) * 100, 2)

    finally:
        conn.close()

def calculate_weekly_progress(week, course_code):
    """
    Function Name:
        calculate_weekly_progress()

    Description:
        Calculates the completion percentage of
        topics originally planned for a given week.

    Parameters:
        week (int): Teaching week number.
        course_code (str): Unique course code.

    Returns:
        float: Weekly completion percentage.

    Purpose:
        Used to display week-wise progress on the
        course dashboard.
    """

    conn = connect_db()

    try:
        cursor = conn.cursor()

        cursor.execute("""
            SELECT
                COUNT(*) AS total_topics,
                SUM(CASE
                    WHEN t.status = 'Completed' THEN 1
                    ELSE 0
                END) AS completed_topics

            FROM planned_topics p

            JOIN topic_progress t
            ON p.topic_id = t.topic_id

            WHERE p.planned_week = ?
            AND p.course_code = ?
        """, (week, course_code))

        result = cursor.fetchone()

        total = result["total_topics"]
        completed = result["completed_topics"] or 0

        if total == 0:
            return 0.0

        return round((completed / total) * 100, 2)

    finally:
        conn.close()

def calculate_unit_progress(unit, course_code):
    """
    Function Name:
        calculate_unit_progress()

    Description:
        Calculates the completion percentage of
        topics belonging to a selected course unit.

    Parameters:
        unit (str): Unit name, such as 'Unit 1'.
        course_code (str): Unique course code.

    Returns:
        float: Unit completion percentage.

    Purpose:
        Used to display unit-wise syllabus progress
        on the dashboard.
    """

    conn = connect_db()

    try:
        cursor = conn.cursor()

        cursor.execute("""
            SELECT
                COUNT(*) AS total_topics,
                SUM(CASE
                    WHEN t.status = 'Completed' THEN 1
                    ELSE 0
                END) AS completed_topics

            FROM planned_topics p

            JOIN topic_progress t
            ON p.topic_id = t.topic_id

            WHERE p.unit = ?
            AND p.course_code = ?
        """, (unit, course_code))

        result = cursor.fetchone()

        total = result["total_topics"]
        completed = result["completed_topics"] or 0

        if total == 0:
            return 0.0

        return round((completed / total) * 100, 2)

    finally:
        conn.close()

def count_completed_topics(course_code):
    """
    Function Name:
        count_completed_topics()

    Description:
        Counts all topics marked as Completed
        in a particular course.

    Parameters:
        course_code (str): Unique course code.

    Returns:
        int: Number of completed topics.

    Purpose:
        Used to display the completed topic count
        on the course dashboard.
    """

    conn = connect_db()

    try:
        cursor = conn.cursor()

        cursor.execute("""
            SELECT COUNT(*) AS completed_count

            FROM planned_topics p

            JOIN topic_progress t
            ON p.topic_id = t.topic_id

            WHERE p.course_code = ?
            AND t.status = 'Completed'
        """, (course_code,))

        result = cursor.fetchone()

        return result["completed_count"]

    finally:
        conn.close()


def count_pending_topics(course_code):
    """
    Function Name:
        count_pending_topics()

    Description:
        Counts all topics currently marked as Pending
        in a particular course.

    Parameters:
        course_code (str): Unique course code.

    Returns:
        int: Number of pending topics.

    Purpose:
        Used to display pending topics on the
        course dashboard.
    """

    conn = connect_db()

    try:
        cursor = conn.cursor()

        cursor.execute("""
            SELECT COUNT(*) AS pending_count

            FROM planned_topics p

            JOIN topic_progress t
            ON p.topic_id = t.topic_id

            WHERE p.course_code = ?
            AND t.status = 'Pending'
        """, (course_code,))

        result = cursor.fetchone()

        return result["pending_count"]

    finally:
        conn.close()


def count_rescheduled_topics(course_code):
    """
    Function Name:
        count_rescheduled_topics()

    Description:
        Counts all topics marked as Rescheduled
        in a particular course.

    Parameters:
        course_code (str): Unique course code.

    Returns:
        int: Number of rescheduled topics.

    Purpose:
        Used to display rescheduled topic statistics
        on the course dashboard.
    """

    conn = connect_db()

    try:
        cursor = conn.cursor()

        cursor.execute("""
            SELECT COUNT(*) AS rescheduled_count

            FROM planned_topics p

            JOIN topic_progress t
            ON p.topic_id = t.topic_id

            WHERE p.course_code = ?
            AND t.status = 'Rescheduled'
        """, (course_code,))

        result = cursor.fetchone()

        return result["rescheduled_count"]

    finally:
        conn.close()


def get_overdue_topics(current_week, course_code):
    """
    Function Name:
        get_overdue_topics()

    Description:
        Retrieves incomplete topics whose current
        scheduled week has already passed.

    Parameters:
        current_week (int): Current teaching week.
        course_code (str): Unique course code.

    Returns:
        list: Details of all overdue topics.

    Purpose:
        Helps instructors identify topics that
        require attention or schedule adjustments.
    """

    conn = connect_db()

    try:
        cursor = conn.cursor()

        cursor.execute("""
            SELECT
                p.topic_id,
                p.topic_name,
                p.planned_week,
                t.status,
                t.rescheduled_week,
                COALESCE(
                    t.rescheduled_week,
                    p.planned_week
                ) AS current_scheduled_week

            FROM planned_topics p

            JOIN topic_progress t
            ON p.topic_id = t.topic_id

            WHERE p.course_code = ?

            AND t.status != 'Completed'

            AND COALESCE(
                t.rescheduled_week,
                p.planned_week
            ) < ?

            ORDER BY current_scheduled_week
        """, (course_code, current_week))

        topics = cursor.fetchall()

        return [dict(topic) for topic in topics]

    finally:
        conn.close()