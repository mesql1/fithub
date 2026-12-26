import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { auth0 } from "../../lib/auth0";
import { profileApi } from "../../lib/profile";

const origin = "http://127.0.0.1:3012";
const backend = "http://127.0.0.1:8000";

async function fixture() {
  const first = process.env.PROBE_FIRST_PROFILE;
  const second = process.env.PROBE_SECOND_PROFILE;
  if (process.env.NODE_ENV !== "development" ||
      process.env.FITHUB_API_URL !== backend ||
      (await headers()).get("host") !== "127.0.0.1:3012" ||
      !first || !second || first === second) notFound();
  return { first, second };
}

async function checkIsolation() {
  "use server";
  const { first, second } = await fixture();
  if ((await headers()).get("origin") !== origin || !(await auth0.getSession())) notFound();
  const { token } = await auth0.getAccessToken();
  const api = profileApi(token, backend);
  const read = () => api.GET("/api/v1/me", { signal: AbortSignal.timeout(7000) });
  const before = await read();
  if (before.data?.id !== second || before.data.bio !== "" || before.data.profile_public) {
    redirect("/isolation?result=account");
  }

  // The contract deliberately excludes the owner ID. Exercise validation on the wire.
  const invalid = { id: first, bio: "Rejected test update" };
  const { response, error } = await api.PATCH("/api/v1/me", {
    body: invalid, signal: AbortSignal.timeout(7000),
  });
  const after = await read();
  const passed = response.status === 422 && error?.code === "INVALID_FIELD" &&
    error.details.some(item => item.field === "id") &&
    response.headers.get("cache-control") === "no-store" &&
    JSON.stringify(before.data) === JSON.stringify(after.data);
  redirect(passed ? "/isolation?result=verified" : "/isolation?result=failed");
}

export default async function IsolationPage({ searchParams }: {
  searchParams: Promise<{ result?: string }>;
}) {
  await fixture();
  if (!(await auth0.getSession())) return <p>Entre com a segunda conta na prova web.</p>;
  const { result } = await searchParams;
  return <>
    <h1>Isolamento de perfis</h1>
    <p>Teste local com a segunda conta e o identificador da primeira.</p>
    {result === "verified" && <p>HTTP 422 · INVALID_FIELD · id · sem cache. Segundo perfil preservado.</p>}
    {result === "account" && <p>A conta ou a bio não corresponde ao cenário de teste.</p>}
    {result === "failed" && <p>Resultado inesperado. Confira os dois perfis.</p>}
    <form action={checkIsolation}><button>Verificar recusa da troca de titular</button></form>
  </>;
}
