export const requestStatuses = [
  "pending_review",
  "approved",
  "assigned",
  "accepted",
  "on_the_way_to_pickup",
  "picked_up",
  "on_the_way_to_customer",
  "delivered",
  "completed",
  "cancelled",
  "rejected",
  "issue_reported"
] as const;

export const roles = ["customer", "runner", "admin"] as const;

export const riskLevels = ["low", "medium", "high"] as const;
