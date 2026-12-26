"use client";

import { useActionState } from "react";
import { registerProfile } from "./actions";

export function Registration({ available }: { available: boolean }) {
  const [message, submit, pending] = useActionState(registerProfile, "");
  return (
    <form action={submit}>
      {available && <button disabled={pending}>
        {pending ? "Conferindo…" : "Criar perfil de teste e repetir cadastro"}
      </button>}
      <p role="status">{message}</p>
    </form>
  );
}
