import { redirect } from "next/navigation";
import { auth0 } from "../../lib/auth0";
import { profileApi } from "../../lib/profile";
import { Registration } from "./registration";

async function readProfile() {
  const baseUrl = process.env.FITHUB_API_URL;
  if (!baseUrl) return { message: "Endereço do backend ausente." };
  try {
    const { token } = await auth0.getAccessToken();
    const { data, response, error } = await profileApi(token, baseUrl).GET("/api/v1/me", {
      signal: AbortSignal.timeout(7000),
    });
    if (response.status === 200 && data?.id) return { profile: data };
    if (response.status === 403 && error?.code === "EMAIL_VERIFICATION_REQUIRED") {
      return { message: "Confirme seu e-mail pelo link recebido. Se já confirmou, encerre a sessão e entre novamente." };
    }
    if (response.status === 404 && error?.code === "PROFILE_NOT_FOUND") {
      return { message: "Esta conta ainda não tem perfil (404).", missing: true };
    }
    return { message: `A consulta ao perfil devolveu HTTP ${response.status}.` };
  } catch {
    return { message: "Não foi possível consultar o perfil." };
  }
}

export default async function IdentityPage() {
  if (!(await auth0.getSession())) redirect("/auth/login?returnTo=%2Fidentity");
  const { profile, missing, message } = await readProfile();
  return (
    <>
      <h1>Sessão autenticada</h1>
      {profile ? <section>
        <h2>@{profile.handle}</h2>
        <p>Identificador do perfil<br /><code>{profile.id}</code></p>
        <p>Bio · {profile.bio || "Ainda vazia"}</p>
      </section> : <p>{message}</p>}
      <Registration available={!!missing && process.env.FITHUB_API_URL === "http://127.0.0.1:8000"} />
      <a href="/identity">Consultar novamente</a>{" · "}
      <form method="post" action="/auth/logout"><button>Encerrar sessão</button></form>
    </>
  );
}
