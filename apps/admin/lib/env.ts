function trimTrailingSlash(value: string | undefined) {
  return value ? value.replace(/\/+$/, "") : "";
}

export const adminEnv = {
  publicSupabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  publicSupabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  appUrl: trimTrailingSlash(process.env.NEXT_PUBLIC_APP_URL),
  dashboardSecret: process.env.ADMIN_DASHBOARD_SECRET ?? ""
};

export function hasSupabaseAdminEnv() {
  return Boolean(adminEnv.publicSupabaseUrl && adminEnv.serviceRoleKey);
}

export function hasPublicSupabaseEnv() {
  return Boolean(adminEnv.publicSupabaseUrl && adminEnv.publicSupabaseAnonKey);
}

export function isDashboardUnlocked(candidate: string | null | undefined) {
  return Boolean(adminEnv.dashboardSecret && candidate && candidate === adminEnv.dashboardSecret);
}
