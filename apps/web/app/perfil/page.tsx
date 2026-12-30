import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { profileChanges, profileClient, type ProfileResult } from "@fithub/api-client";
import { auth0 } from "../../lib/auth0";
import { ProfileForm } from "./profile-form";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const apiUrl = process.env.FITHUB_API_URL;
  if (!auth0 || !apiUrl)
    return (
      <main className="profile">
        <h1>Meu perfil</h1>
        <p>O login ainda não está configurado neste ambiente.</p>
        <a href="/">Voltar ao início</a>
      </main>
    );
  const session = await auth0.getSession();
  if (!session) redirect("/auth/login?returnTo=%2Fperfil");
  const api = profileClient(apiUrl, session.tokenSet.accessToken);
  const result = await api.read();
  const subject = session.user.sub;
  const sid = session.internal.sid;
  const creating = result.state === "missing";
  const original = result.state === "ready" ? result.profile : null;

  async function save(data: FormData, key: string): Promise<ProfileResult> {
    "use server";
    const current = await auth0?.getSession();
    if (!apiUrl || !current || current.user.sub !== subject || current.internal.sid !== sid)
      return { state: "denied" };
    const client = profileClient(apiUrl, current.tokenSet.accessToken);
    const field = (name: string) => String(data.get(name) ?? "");
    const common = { handle: field("handle"), display_name: field("display_name") };
    const unit = field("preferred_unit");
    let updated: ProfileResult;
    if (creating) {
      updated = await client.register(common, key);
    } else {
      if (!original || !data.has("bio") || (unit !== "kg" && unit !== "lb")) return { state: "invalid" };
      updated = await client.edit(
        profileChanges(original, {
          ...common,
          bio: field("bio"),
          timezone: field("timezone"),
          preferred_unit: unit,
        }),
      );
    }
    if (updated.state === "ready") revalidatePath("/perfil");
    return updated;
  }

  return (
    <main className="profile">
      <div className="intro">
        <p className="eyebrow">Minha conta</p>
        <h1>{creating ? "Crie seu perfil" : "Meu perfil"}</h1>
        <p>Seu perfil é privado. Só você pode consultar estes dados.</p>
        <form method="post" action="/auth/logout">
          <button type="submit" className="secondary">
            Sair da conta
          </button>
        </form>
      </div>
      {result.state === "ready" || creating ? (
        <ProfileForm
          key={result.state === "ready" ? result.profile.id : "new"}
          initial={original}
          save={save}
        />
      ) : (
        <section className="card">
          <p role="alert">
            {result.state === "unverified"
              ? "Confirme seu e-mail pelo link recebido. Depois, saia da conta e entre novamente."
              : result.state === "denied"
                ? "Acesso recusado. Saia da conta e entre novamente."
                : "Não foi possível consultar seu perfil."}
          </p>
          {result.state === "failed" && <a href="/perfil">Tentar novamente</a>}
        </section>
      )}
    </main>
  );
}
