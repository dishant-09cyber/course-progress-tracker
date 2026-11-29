from database import (
    connect_db,
    get_all_courses,
    get_course_details,
    get_all_topics,
    get_topics_by_week,
    get_topics_by_unit
)

# Test 1: Database connection
conn = connect_db()

print("Database connection successful!")

conn.close()


# Test 2: Get all courses
courses = get_all_courses()

print("\nAll Courses:")
print(courses)


# Test 3: Get course details
course = get_course_details(1)

print("\nCourse Details:")
print(course)


# Test 4: Get all topics
topics = get_all_topics("UQ26CA641A")

print("\nTotal Topics:", len(topics))


# Test 5: Get topics by week
weekly_topics = get_topics_by_week(
    1, "UQ26CA641A"
)

print("\nWeek 1 Topics:")
for topic in weekly_topics:
    print(topic["topic_name"])


# Test 6: Get topics by unit
unit_topics = get_topics_by_unit(
    "Unit 1", "UQ26CA641A"
)

print("\nUnit 1 Topics:")
for topic in unit_topics:
    print(topic["topic_name"])