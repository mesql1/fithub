import { auth0 } from "../lib/auth0";
import { Plates } from "./plates";

export const dynamic = "force-dynamic";

export default async function Home() {
  const signedIn = !!(await auth0?.getSession());
  return (
    <main className="hero">
      <section>
        <p className="eyebrow">Musculação</p>
        <h1>
          Seu treino.
          <br />
          <em>Seu ritmo.</em>
        </h1>
        <p className="lead">Escolha como quer aparecer e defina as unidades que usa para treinar.</p>
        <a href="/perfil" className="primary">
          {signedIn ? "Editar meu perfil" : "Acessar meu perfil"} <span aria-hidden="true">↗</span>
        </a>
      </section>
      <Plates />
    </main>
  );
}
