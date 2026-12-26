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

export type Profile = { id: string; handle: string; bio: string };
type Result = Profile | "missing" | "unverified" | "denied" | "failed";
const testBio = "Edição confirmada pelo Android";

export async function profileStatus(token: string, transport = fetch, editId?: string): Promise<Result> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);
  try {
    const baseUrl = apiOrigin(process.env.EXPO_PUBLIC_API_ORIGIN);
    if (editId && baseUrl !== "http://127.0.0.1:8000") return "failed";
    const api = createClient<paths>({
      baseUrl,
      fetch: transport,
      headers: { Authorization: `Bearer ${token}` },
    });
    const options = { signal: controller.signal, redirect: "error" as const };
    const { data, response, error } = editId
      ? await api.PATCH("/api/v1/me", { ...options, body: { bio: testBio } })
      : await api.GET("/api/v1/me", options);
    if (response.status === 200 && data?.id) {
      if (editId && (data.id !== editId || data.bio !== testBio)) return "failed";
      return { id: data.id, handle: data.handle, bio: data.bio };
    }
    if (response.status === 404 && error?.code === "PROFILE_NOT_FOUND") return "missing";
    if (response.status === 403 && error?.code === "EMAIL_VERIFICATION_REQUIRED") return "unverified";
    if (response.status === 401 || response.status === 403) return "denied";
    return "failed";
  } catch {
    return "failed";
  } finally {
    clearTimeout(timeout);
  }
}
