export const allowedEarlyCategories = [
  "sealed groceries",
  "bottled water",
  "soft drinks",
  "snacks",
  "fans",
  "chargers",
  "household basics",
  "parcel drop-offs",
  "shop collections"
] as const;

export const blockedRequestTypes = [
  "alcohol",
  "tobacco",
  "vapes",
  "knives or blades",
  "prescription medication",
  "illegal items",
  "cash handling",
  "entry into private homes",
  "emergency medical requests",
  "vulnerable-person care requests"
] as const;

export const requestDisclaimer =
  "I confirm this request does not include alcohol, tobacco, vapes, knives, prescription medication, illegal items, cash handling, or anything that requires the runner to enter a private home.";
