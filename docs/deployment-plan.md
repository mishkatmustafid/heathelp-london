# Deployment Plan

## Fastest Effective Route

1. Create and configure Supabase.
2. Deploy the Next.js admin app to Vercel.
3. Use the admin app's public request page and `/api/intake` route as the first live intake path.
4. Point the Expo app at the deployed admin app with `EXPO_PUBLIC_ADMIN_API_URL`.
5. Test the full flow with demo users through Expo Go and the deployed admin URL.

## Environments

### Mobile

- Expo Go for first-pass testing
- Supabase public URL and anon key through `EXPO_PUBLIC_*` variables

### Admin

- Next.js on Vercel
- `NEXT_PUBLIC_*` environment variables for client reads
- `SUPABASE_SERVICE_ROLE_KEY` for secure server-side intake and dispatch actions
- `ADMIN_DASHBOARD_SECRET` to gate the private dispatch console during MVP phase

## Immediate Deployment Checklist

- [ ] Supabase project created
- [ ] SQL migration applied
- [ ] Test auth users created
- [ ] Admin dashboard deployed to Vercel
- [ ] Public request page available on Vercel
- [ ] Mobile app opens in Expo Go
- [ ] Customer can submit a request
- [ ] Admin can see and assign the request
- [ ] Admin can push runner status changes

## Faster Backup Route

If native setup becomes the bottleneck, ship a responsive web request form from the admin app before returning to Expo polish. The backend, schema, and business logic stay the same.
