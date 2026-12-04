const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim().replace(/\/$/, "");
const supabaseAnonKey = (
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
)?.trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

const DEFAULT_TIMEOUT_MS = 3000;

export async function supabaseRest(
  path,
  { method = "GET", body, headers = {}, timeoutMs = DEFAULT_TIMEOUT_MS } = {}
) {
  if (!isSupabaseConfigured) {
    throw new Error("Supabase is not configured.");
  }

  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer =
    controller && timeoutMs > 0
      ? setTimeout(() => controller.abort(), timeoutMs)
      : null;

  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/${path}`, {
      method,
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...headers
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller?.signal
    });

    const text = await response.text();
    let payload = null;
    if (text) {
      try {
        payload = JSON.parse(text);
      } catch {
        payload = null;
      }
    }

    if (!response.ok) {
      const error = new Error(
        payload?.message || `Supabase request failed (${response.status})`
      );
      error.code = payload?.code;
      error.status = response.status;
      throw error;
    }

    return payload;
  } catch (err) {
    if (err?.name === "AbortError") {
      const timeoutError = new Error("Database request timed out.");
      timeoutError.code = "TIMEOUT";
      throw timeoutError;
    }
    throw err;
  } finally {
    if (timer) {
      clearTimeout(timer);
    }
  }
}
