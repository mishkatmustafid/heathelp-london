function trimTrailingSlash(value: string | undefined) {
  return value ? value.replace(/\/+$/, "") : "";
}

export const mobileEnv = {
  adminApiUrl: trimTrailingSlash(process.env.EXPO_PUBLIC_ADMIN_API_URL),
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? "",
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? ""
};

export function hasAdminApiUrl() {
  return Boolean(mobileEnv.adminApiUrl);
}
