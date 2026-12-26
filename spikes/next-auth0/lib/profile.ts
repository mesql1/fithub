import createClient from "openapi-fetch";
import type { paths } from "./api.generated";

export function profileApi(token: string, baseUrl: string, transport = fetch) {
  return createClient<paths>({
    baseUrl,
    fetch: transport,
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
    redirect: "error",
  });
}

export async function registerTwice(token: string, transport = fetch) {
  const api = profileApi(token, "http://127.0.0.1:8000", transport);
  const key = crypto.randomUUID();
  const register = () => api.POST("/api/v1/me", {
    params: { header: { "idempotency-key": key } },
    body: { handle: "probe_" + key.slice(0, 8), display_name: "Perfil de teste" },
    signal: AbortSignal.timeout(7000),
  });
  const first = await register();
  if (first.response.status !== 201 || !first.data?.id) return false;
  const second = await register();
  return second.response.status === 201 && second.data?.id === first.data.id;
}
