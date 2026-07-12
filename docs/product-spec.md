# Product Spec

## One-Line Pitch

HeatHelp London helps people request small local errands during hot weather without leaving home.

## Primary Users

- Customers who want groceries, cooling supplies, parcel drop-offs, or shop collections handled
- Runners who fulfill approved errands
- Admins who review and dispatch requests

## MVP Workflow

1. Customer submits a structured errand request through the public intake form or Expo app.
3. Request lands in `pending_review`.
4. Admin approves or rejects the request.
5. Admin assigns a runner.
6. Runner status is updated through the dispatch dashboard.
7. Customer tracks progress from the app.

## Request Types

- Grocery pickup
- Cooling supplies
- Parcel drop-off
- Shop collection
- Household basics

## Request Statuses

- `pending_review`
- `approved`
- `assigned`
- `accepted`
- `on_the_way_to_pickup`
- `picked_up`
- `on_the_way_to_customer`
- `delivered`
- `completed`
- `cancelled`
- `rejected`
- `issue_reported`

## Success Criteria

- A customer can submit a request from mobile or the public web form.
- The request is stored in Supabase with a tracking code.
- An admin can review and assign it from a live dashboard.
- The dashboard can push the request through multiple statuses.
- The customer can see status changes through public tracking.
- A three-minute demo can show the full flow end to end.

## Phase Order

### Phase 1

- Supabase schema
- Customer request form
- Customer status screen
- Admin pending requests page

### Phase 2

- Runner role
- Assignment flow
- Event log
- Basic analytics

### Phase 3

- AI-assisted risk summaries
- Item extraction
- Heat-safe scheduling suggestions
