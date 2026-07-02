/** True when the app should use placeholder/demo data instead of live Supabase reads. */
export const isDemoMode =
  process.env.NEXT_PUBLIC_DEMO_MODE === "true" ||
  (process.env.NODE_ENV === "development" &&
    process.env.NEXT_PUBLIC_DEMO_MODE !== "false");

export const isProduction =
  process.env.NODE_ENV === "production" ||
  process.env.VERCEL_ENV === "production";
