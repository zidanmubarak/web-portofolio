/** Shared environment lookup. No request APIs, safe in cached functions. */
export function supabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
    .replace(/^["']|["']$/g, "")
    .replace(/\/+$/, "");
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim().replace(
    /^["']|["']$/g,
    ""
  );
  return { url, key, configured: Boolean(url && key) };
}
