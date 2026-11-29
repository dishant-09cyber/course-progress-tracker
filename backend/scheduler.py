from database import connect_db


def get_original_schedule(course_code):
    """
    Function Name:
        get_original_schedule()

    Description:
        Retrieves the original syllabus schedule
        for a particular course.

    Parameters:
        course_code (str): Unique course code.

    Returns:
        list: All topics arranged according to
              their original planned weeks.

    Purpose:
        Allows instructors to view the original
        university-provided teaching schedule.
    """

    conn = connect_db()

    try:
        cursor = conn.cursor()

        cursor.execute("""
            SELECT
                p.topic_id,
                p.course_code,
                p.unit,
                p.unit_name,
                p.activity_type,
                p.topic_name,
                p.planned_week,
                t.status

            FROM planned_topics p

            LEFT JOIN topic_progress t
            ON p.topic_id = t.topic_id

            WHERE p.course_code = ?

            ORDER BY p.planned_week, p.topic_id
        """, (course_code,))

        topics = cursor.fetchall()

        return [dict(topic) for topic in topics]

    finally:
        conn.close()

def get_updated_schedule(course_code):
    """
    Function Name:
        get_updated_schedule()

    Description:
        Retrieves the complete course schedule
        using the current scheduled week of each topic.

    Parameters:
        course_code (str): Unique course code.

    Returns:
        list: Topics arranged according to their
              current scheduled teaching weeks.

    Purpose:
        Allows instructors to view the updated
        teaching schedule after rescheduling topics.
    """

    conn = connect_db()

    try:
        cursor = conn.cursor()

        cursor.execute("""
            SELECT
                p.topic_id,
                p.course_code,
                p.unit,
                p.unit_name,
                p.activity_type,
                p.topic_name,
                p.planned_week,

                t.status,
                t.completed_date,
                t.rescheduled_week,

                COALESCE(
                    t.rescheduled_week,
                    p.planned_week
                ) AS current_week,

                CASE
                    WHEN t.status = 'Rescheduled'
                    THEN 'Rescheduled'
                    ELSE 'Original'
                END AS schedule_type

            FROM planned_topics p

            LEFT JOIN topic_progress t
            ON p.topic_id = t.topic_id

            WHERE p.course_code = ?

            ORDER BY current_week, p.topic_id
        """, (course_code,))

        topics = cursor.fetchall()

        return [dict(topic) for topic in topics]

    finally:
        conn.close()

def get_rescheduled_topics(course_code):
    """
    Function Name:
        get_rescheduled_topics()

    Description:
        Retrieves all topics that have been
        rescheduled to different teaching weeks.

    Parameters:
        course_code (str): Unique course code.

    Returns:
        list: Details of all rescheduled topics,
              including original and new weeks.

    Purpose:
        Allows instructors to monitor scheduling
        changes made throughout the course.
    """

    conn = connect_db()

    try:
        cursor = conn.cursor()

        cursor.execute("""
            SELECT
                p.topic_id,
                p.topic_name,
                p.unit,
                p.planned_week AS original_week,
                t.rescheduled_week AS new_week,
                t.status,
                t.remarks

            FROM planned_topics p

            JOIN topic_progress t
            ON p.topic_id = t.topic_id

            WHERE p.course_code = ?
            AND t.status = 'Rescheduled'

            ORDER BY t.rescheduled_week, p.topic_id
        """, (course_code,))

        topics = cursor.fetchall()

        return [dict(topic) for topic in topics]

    finally:
        conn.close()

def get_weekly_schedule(week, course_code):
    """
    Function Name:
        get_weekly_schedule()

    Description:
        Generates the complete updated teaching
        schedule for a selected week.

    Parameters:
        week (int): Teaching week number.
        course_code (str): Unique course code.

    Returns:
        dict: Weekly schedule containing topic details
              and summary statistics.

    Purpose:
        Used to display the instructor's weekly
        teaching schedule in the application.
    """

    if not isinstance(week, int) or week < 1:
        raise ValueError("Week must be a positive integer.")

    # Retrieve the complete updated schedule
    all_topics = get_updated_schedule(course_code)

    # Select topics scheduled for the requested week
    weekly_topics = [
        topic for topic in all_topics
        if topic["current_week"] == week
    ]

    # Calculate weekly statistics
    total_topics = len(weekly_topics)

    completed = sum(
        1 for topic in weekly_topics
        if topic["status"] == "Completed"
    )

    pending = sum(
        1 for topic in weekly_topics
        if topic["status"] == "Pending"
    )

    rescheduled = sum(
        1 for topic in weekly_topics
        if topic["status"] == "Rescheduled"
    )

    return {
        "course_code": course_code,
        "week": week,
        "total_topics": total_topics,
        "completed_topics": completed,
        "pending_topics": pending,
        "rescheduled_topics": rescheduled,
        "topics": weekly_topics
    }


