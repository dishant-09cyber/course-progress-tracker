from scheduler import (
    get_original_schedule,
    get_updated_schedule,
    get_rescheduled_topics,
    get_weekly_schedule
)

from topic_manager import (
    reschedule_topic,
    update_topic_status
)

COURSE_CODE = "UQ26CA641A"


# Test 1: Original Schedule
print("\nTEST 1: Original Schedule")

original = get_original_schedule(COURSE_CODE)

print("Total Original Topics:", len(original))

for topic in original[:5]:
    print(
        topic["topic_id"],
        topic["topic_name"],
        "Original Week:",
        topic["planned_week"]
    )


# Test 2: Updated Schedule
print("\nTEST 2: Updated Schedule")

# Temporarily move T001 from Week 1 to Week 2
reschedule_topic("T001", 2)

updated = get_updated_schedule(COURSE_CODE)

print("Total Updated Topics:", len(updated))

for topic in updated[:5]:
    print(
        topic["topic_id"],
        topic["topic_name"],
        "Original Week:",
        topic["planned_week"],
        "Current Week:",
        topic["current_week"]
    )


# Test 3: Rescheduled Topics
print("\nTEST 3: Rescheduled Topics")

rescheduled = get_rescheduled_topics(COURSE_CODE)

print("Total Rescheduled Topics:", len(rescheduled))

for topic in rescheduled:
    print(
        topic["topic_id"],
        topic["topic_name"],
        "Original Week:",
        topic["original_week"],
        "New Week:",
        topic["new_week"]
    )


# Test 4: Weekly Schedule
print("\nTEST 4: Weekly Schedule")

weekly = get_weekly_schedule(2, COURSE_CODE)

print("Week:", weekly["week"])
print("Total Topics:", weekly["total_topics"])
print("Completed:", weekly["completed_topics"])
print("Pending:", weekly["pending_topics"])
print("Rescheduled:", weekly["rescheduled_topics"])

print("\nTopics in Week 2:")

for topic in weekly["topics"]:
    print(
        topic["topic_id"],
        topic["topic_name"],
        topic["schedule_type"]
    )


# Restore T001 to its original scheduling state
print("\nRESTORING TEST DATA")

update_topic_status("T001", "Pending")

print("T001 restored to Pending.")
print("\nAll scheduler tests completed!")