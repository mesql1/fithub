"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth0 } from "../../lib/auth0";
import { registerTwice } from "../../lib/profile";

export async function registerProfile(): Promise<string> {
  const origin = (await headers()).get("origin");
  if (origin !== "http://127.0.0.1:3000" || process.env.FITHUB_API_URL !== "http://127.0.0.1:8000") {
    return "Cadastro disponível apenas na prova local.";
  }
  try {
    if (!(await auth0.getSession())) return "Entre novamente.";
    const { token } = await auth0.getAccessToken();
    const verified = await registerTwice(token);
    revalidatePath("/identity");
    if (verified) return "Cadastro repetido com o mesmo identificador.";
  } catch {
    revalidatePath("/identity");
  }
  return "Não foi possível confirmar a repetição. Consulte o perfil antes de tentar novamente.";
}
