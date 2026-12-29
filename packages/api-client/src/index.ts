import createClient from "openapi-fetch";
import type { components, paths } from "./api.generated";

export type Profile = components["schemas"]["Profile"];
export type Registration = components["schemas"]["Register"];
export type Edit = components["schemas"]["Edit"];
export type ProfileResult =
  | { state: "ready"; profile: Profile }
  | { state: "missing" | "unverified" | "denied" | "invalid" | "conflict" | "failed" };

type Reply = {
  response: Response;
  data?: Profile;
  error?: components["schemas"]["ApiError"];
};

async function request<T>(run: (signal: AbortSignal) => Promise<T>, fallback: T): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    return await run(controller.signal);
  } catch {
    return fallback;
  } finally {
    clearTimeout(timer);
  }
}

export function profileClient(baseUrl: string, token: string, transport = fetch) {
  const url = new URL(baseUrl);
  if (url.origin !== baseUrl || (url.protocol !== "https:" && baseUrl !== "http://127.0.0.1:8000")) {
    throw new Error("Invalid API origin");
  }
  if (!token.trim()) throw new Error("Missing access token");
  const api = createClient<paths>({
    baseUrl, fetch: transport, cache: "no-store", redirect: "error",
    headers: { Authorization: `Bearer ${token}` },
  });

  function profile(send: (signal: AbortSignal) => Promise<Reply>, reading = false) {
    return request<ProfileResult>(async signal => {
      const { data, response: { status }, error } = await send(signal);
      if ((status === 200 || status === 201) && data?.id) return { state: "ready", profile: data };
      if (reading && status === 404 && error?.code === "PROFILE_NOT_FOUND") return { state: "missing" };
      if (status === 403 && error?.code === "EMAIL_VERIFICATION_REQUIRED") return { state: "unverified" };
      if (status === 401 || status === 403) return { state: "denied" };
      if (status === 409) return { state: "conflict" };
      if (status === 422) return { state: "invalid" };
      return { state: "failed" };
    }, { state: "failed" });
  }

  return {
    read: () => profile(signal => api.GET("/api/v1/me", { signal }), true),
    register: (body: Registration, key: string) => profile(signal =>
      api.POST("/api/v1/me", { signal, body, params: { header: { "idempotency-key": key } } })),
    edit: (body: Edit) => profile(signal => api.PATCH("/api/v1/me", { signal, body })),
    logout: () => request(async signal =>
      (await api.POST("/api/v1/session/logout", { signal })).response.status === 204, false),
  };
}
