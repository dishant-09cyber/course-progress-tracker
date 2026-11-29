from progress import (
    calculate_overall_progress,
    calculate_weekly_progress,
    calculate_unit_progress,
    count_completed_topics,
    count_pending_topics,
    count_rescheduled_topics,
    get_overdue_topics
)

COURSE_CODE = "UQ26CA641A"


# Test 1: Overall course progress
print("\nTEST 1: Overall Course Progress")

overall = calculate_overall_progress(COURSE_CODE)

print("Overall Progress:", overall, "%")


# Test 2: Weekly progress
print("\nTEST 2: Weekly Progress")

weekly = calculate_weekly_progress(1, COURSE_CODE)

print("Week 1 Progress:", weekly, "%")


# Test 3: Unit progress
print("\nTEST 3: Unit Progress")

unit = calculate_unit_progress("Unit 1", COURSE_CODE)

print("Unit 1 Progress:", unit, "%")


# Test 4: Completed topics
print("\nTEST 4: Completed Topics")

completed = count_completed_topics(COURSE_CODE)

print("Completed Topics:", completed)


# Test 5: Pending topics
print("\nTEST 5: Pending Topics")

pending = count_pending_topics(COURSE_CODE)

print("Pending Topics:", pending)


# Test 6: Rescheduled topics
print("\nTEST 6: Rescheduled Topics")

rescheduled = count_rescheduled_topics(COURSE_CODE)

print("Rescheduled Topics:", rescheduled)


# Test 7: Overdue topics
print("\nTEST 7: Overdue Topics")

overdue = get_overdue_topics(3, COURSE_CODE)

print("Total Overdue Topics:", len(overdue))

for topic in overdue:
    print(
        topic["topic_id"],
        topic["topic_name"],
        "Scheduled Week:",
        topic["current_scheduled_week"]
    )


print("\nAll progress tests completed!")