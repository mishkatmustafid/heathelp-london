# HeatHelp London

HeatHelp London is a heatwave-aware local errand MVP for London. The product is designed around a simple operational loop:

customer request -> admin review -> runner assignment -> runner status update -> customer tracking

## AI Build Disclosure

This repository was built end-to-end with AI-assisted development.

The product direction, constraints, and review came from the project owner, but the implementation work, scaffolding, and rapid iteration were produced with OpenAI Codex as the primary build agent. In plain terms: this is a solo-directed project that was heavily executed by AI.

## Product Summary

HeatHelp focuses on short-distance errands during hot weather, with an emphasis on fast manual operations before heavier automation.

Current MVP capabilities:

- public request intake form
- request tracking by code
- dispatch/admin dashboard
- runner assignment workflow
- mobile-facing request and status flows
- Supabase-backed request storage and event logging

## Current Build Strategy

1. Use Supabase as the source of truth.
2. Ship the admin dashboard first so the service can be operated from a live URL.
3. Use the admin app as the first public intake surface and API.
4. Keep the Expo mobile app lightweight and demoable during the first deployment cycle.
5. Add AI-assisted operational features only after the core request flow is stable.

## MVP Scope

- new errand request form
- public intake API and tracking page
- mobile request submission and request status
- admin review queue
- admin approve or reject actions
- runner assignment and status updates
- event log for operational traceability

## Not In V1

- payments
- live maps or GPS tracking
- chat
- ratings
- auto-matching
- multi-city support
- advanced AI automations

## Safety Boundaries

Blocked or flagged from day one:

- alcohol
- tobacco
- vapes
- knives or blades
- prescription medication
- illegal items
- cash handling
- entry into private homes
- emergency medical requests
- vulnerable-person care requests

## Repository Layout

```text
heathelp-london/
  apps/
    admin/
    mobile/
  docs/
  packages/
    shared/
  supabase/
    migrations/
```

## Local Setup

```bash
pnpm install
pnpm dev:admin
pnpm dev:mobile
```

## Required Environment Variables

```text
EXPO_PUBLIC_ADMIN_API_URL=https://your-admin-app.vercel.app
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_APP_URL=https://your-admin-app.vercel.app
ADMIN_DASHBOARD_SECRET=choose-a-strong-secret
```

## Related Docs

- [Product Spec](docs/product-spec.md)
- [Safety Policy](docs/safety-policy.md)
- [Deployment Plan](docs/deployment-plan.md)
