import createClient from "openapi-fetch";
import { redirect } from "next/navigation";

import type { paths } from "../../lib/api.generated";
import { auth0 } from "../../lib/auth0";

async function profileStatus(): Promise<string> {
  const baseUrl = process.env.FITHUB_API_URL;
  if (!baseUrl) return "Endereço do backend ausente.";

  try {
    const { token } = await auth0.getAccessToken();
    const api = createClient<paths>({
      baseUrl,
      headers: { Authorization: `Bearer ${token}` },
    });
    const { response, error } = await api.GET("/api/v1/me", {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(7_000),
    });
    if (response.ok) return "Token aceito pelo backend e perfil encontrado (200).";
    if (response.status === 404 && error?.code === "PROFILE_NOT_FOUND") {
      return "Token aceito pelo backend. O perfil desta conta ainda não foi criado (404).";
    }
    return `A consulta ao perfil devolveu HTTP ${response.status}.`;
  } catch {
    return "Não foi possível consultar o perfil.";
  }
}

export default async function IdentityPage() {
  if (!(await auth0.getSession())) {
    redirect("/auth/login?returnTo=%2Fidentity");
  }

  return (
    <>
      <h1>Sessão autenticada</h1>
      <p>{await profileStatus()}</p>
      <a href="/auth/logout">Encerrar sessão</a>
    </>
  );
}
