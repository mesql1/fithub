import createClient from "openapi-fetch";
import type { paths } from "../../next-auth0/lib/api.generated";

export function apiOrigin(value?: string) {
  if (!value) return "http://127.0.0.1:8000";
  const url = new URL(value);
  if (url.protocol !== "https:" || url.origin !== value) {
    throw new Error("Invalid API origin");
  }
  return url.origin;
}

export async function profileStatus(token: string, transport = fetch) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);
  try {
    const api = createClient<paths>({
      baseUrl: apiOrigin(process.env.EXPO_PUBLIC_API_ORIGIN),
      fetch: transport,
      headers: { Authorization: `Bearer ${token}` },
    });
    const { response, error } = await api.GET("/api/v1/me", {
      signal: controller.signal,
      redirect: "error",
    });
    if (response.status === 200) return "found";
    if (response.status === 404 && error?.code === "PROFILE_NOT_FOUND") return "missing";
    if (response.status === 401 || response.status === 403) return "denied";
    return "failed";
  } catch {
    return "failed";
  } finally {
    clearTimeout(timeout);
  }
}
