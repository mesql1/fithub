import Link from "next/link";

export default function Home() {
  return (
    <>
      <h1>FitHub</h1>
      <p>Prova de autenticação no navegador.</p>
      <Link href="/identity">Verificar minha sessão</Link>
    </>
  );
}
