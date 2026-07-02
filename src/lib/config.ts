/** True when the app should use placeholder/demo data instead of live Supabase reads. */
export const isDemoMode =
  process.env.NEXT_PUBLIC_DEMO_MODE === "true" ||
  (process.env.NODE_ENV === "development" &&
    process.env.NEXT_PUBLIC_DEMO_MODE !== "false");

/** Show sample-data banner and use placeholder records until go-live. */
export const usesSampleData =
  process.env.NEXT_PUBLIC_USE_SAMPLE_DATA !== "false";

export const isProduction =
  process.env.NODE_ENV === "production" ||
  process.env.VERCEL_ENV === "production";
