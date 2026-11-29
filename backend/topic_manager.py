from database import connect_db
from datetime import date

def update_topic_status(topic_id, status,
                       completed_date=None,
                       rescheduled_week=None):
    """
    Function Name:
        update_topic_status()

    Description:
        Updates the status of a particular topic
        in the topic_progress table.

    Parameters:
        topic_id (str): Unique ID of the topic.
        status (str): New topic status.
        completed_date (str): Date of completion.
        rescheduled_week (int): New teaching week.

    Returns:
        bool: True if the update is successful.

    Purpose:
        Allows instructors to update the progress
        status of individual syllabus topics.
    """

    valid_statuses = ["Pending", "Completed", "Rescheduled"]

    if status not in valid_statuses:
        raise ValueError("Invalid topic status.")

    if status == "Completed" and not completed_date:
        completed_date = date.today().isoformat()

    if status == "Rescheduled":
        if rescheduled_week is None:
            raise ValueError("A new week is required.")

        if not isinstance(rescheduled_week, int) or rescheduled_week < 1:
            raise ValueError("Rescheduled week must be a positive integer.")

    if status == "Pending":
        completed_date = None
        rescheduled_week = None

    if status == "Completed":
        rescheduled_week = None

    if status == "Rescheduled":
        completed_date = None

    conn = connect_db()

    try:
        cursor = conn.cursor()

        cursor.execute("""
            UPDATE topic_progress
            SET status = ?,
                completed_date = ?,
                rescheduled_week = ?
            WHERE topic_id = ?
        """, (status, completed_date,
              rescheduled_week, topic_id))

        if cursor.rowcount == 0:
            raise ValueError("Topic ID not found.")

        conn.commit()

        return True

    finally:
        conn.close()

def mark_topic_completed(topic_id, completed_date=None):
    """
    Function Name:
        mark_topic_completed()

    Description:
        Marks a particular topic as completed
        and records its completion date.

    Parameters:
        topic_id (str): Unique ID of the topic.
        completed_date (str): Optional completion date
                              in YYYY-MM-DD format.

    Returns:
        bool: True if the update is successful.

    Purpose:
        Allows instructors to record topics that
        have been successfully taught.
    """

    if completed_date is None:
        completed_date = date.today().isoformat()

    # Update the topic status to Completed
    return update_topic_status(
        topic_id,
        "Completed",
        completed_date=completed_date
    )

def reschedule_topic(topic_id, new_week):
    """
    Function Name:
        reschedule_topic()

    Description:
        Reschedules a topic to a different teaching week
        without modifying its original planned week.

    Parameters:
        topic_id (str): Unique ID of the topic.
        new_week (int): New teaching week.

    Returns:
        bool: True if rescheduling is successful.

    Purpose:
        Allows instructors to move topics while
        preserving the original university schedule.
    """

    conn = connect_db()

    try:
        cursor = conn.cursor()

        # Check the topic and course week limit
        cursor.execute("""
            SELECT c.total_weeks, p.planned_week
            FROM planned_topics p
            JOIN courses c
            ON p.course_code = c.course_code
            WHERE p.topic_id = ?
        """, (topic_id,))

        topic = cursor.fetchone()

        if topic is None:
            raise ValueError("Topic ID not found.")

        if not isinstance(new_week, int):
            raise ValueError("New week must be an integer.")

        if new_week < 1 or new_week > topic["total_weeks"]:
            raise ValueError("New week is outside the course schedule.")

        if new_week == topic["planned_week"]:
            raise ValueError("New week is the same as the original week.")

        # Update progress without changing planned_topics
        cursor.execute("""
            UPDATE topic_progress
            SET status = 'Rescheduled',
                rescheduled_week = ?,
                completed_date = NULL
            WHERE topic_id = ?
        """, (new_week, topic_id))

        if cursor.rowcount == 0:
            raise ValueError("Progress record not found.")

        conn.commit()

        return True

    finally:
        conn.close()

def update_topic_remarks(topic_id, remarks):
    """
    Function Name:
        update_topic_remarks()

    Description:
        Adds or updates instructor remarks
        associated with a particular topic.

    Parameters:
        topic_id (str): Unique ID of the topic.
        remarks (str): Instructor comments or notes.

    Returns:
        bool: True if the update is successful.

    Purpose:
        Allows instructors to maintain additional
        information about individual topics.
    """

    conn = connect_db()

    try:
        cursor = conn.cursor()

        cursor.execute("""
            UPDATE topic_progress
            SET remarks = ?
            WHERE topic_id = ?
        """, (remarks, topic_id))

        if cursor.rowcount == 0:
            raise ValueError("Topic ID not found.")

        conn.commit()

        return True

    finally:
        conn.close()

def get_topic_details(topic_id):
    """
    Function Name:
        get_topic_details()

    Description:
        Retrieves complete details of a topic,
        including its original schedule and
        current progress information.

    Parameters:
        topic_id (str): Unique ID of the topic.

    Returns:
        dict: Topic details if found.
        None: If the topic does not exist.

    Purpose:
        Used to display detailed topic information
        in the application.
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
                t.remarks

            FROM planned_topics p

            JOIN topic_progress t
            ON p.topic_id = t.topic_id

            WHERE p.topic_id = ?
        """, (topic_id,))

        topic = cursor.fetchone()

        return dict(topic) if topic else None

    finally:
        conn.close()

