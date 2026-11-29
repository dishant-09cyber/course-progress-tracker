from topic_manager import (
    update_topic_status,
    mark_topic_completed,
    reschedule_topic,
    update_topic_remarks,
    get_topic_details
)

# Test 1: Get topic details
print("\nTEST 1: Get Topic Details")

details = get_topic_details("T001")
print(details)


# Test 2: Mark topic completed
print("\nTEST 2: Mark Topic Completed")

mark_topic_completed("T001")

details = get_topic_details("T001")
print("Status:", details["status"])
print("Completed Date:", details["completed_date"])


# Test 3: Reschedule topic
print("\nTEST 3: Reschedule Topic")

reschedule_topic("T001", 2)

details = get_topic_details("T001")

print("Status:", details["status"])
print("Original Week:", details["planned_week"])
print("New Week:", details["rescheduled_week"])


# Test 4: Update remarks
print("\nTEST 4: Update Remarks")

update_topic_remarks(
    "T001",
    "Topic moved due to a schedule change."
)

details = get_topic_details("T001")
print("Remarks:", details["remarks"])


# Test 5: Update status
print("\nTEST 5: Update Status")

update_topic_status("T001", "Pending")

details = get_topic_details("T001")
print("Final Status:", details["status"])

print("\nAll tests completed!")