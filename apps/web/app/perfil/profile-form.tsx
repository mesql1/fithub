"use client";

import { useRef, useState, type FormEvent } from "react";
import type { Profile, ProfileResult } from "@fithub/api-client";

export function ProfileForm({
  initial,
  save,
}: {
  initial: Profile | null;
  save: (data: FormData, key: string) => Promise<ProfileResult>;
}) {
  const [stale, setStale] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const request = useRef({ body: "", key: "" });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget);
    const body = JSON.stringify([...data]);
    if (body !== request.current.body) request.current = { body, key: crypto.randomUUID() };
    setStale(false);
    setPending(true);
    setMessage("");
    try {
      const result = await save(data, request.current.key);
      if (result.state === "ready") {
        setMessage("Perfil salvo.");
        request.current.body = "";
      } else if (result.state === "invalid") {
        setMessage(
          initial
            ? "Confira os campos e o fuso horário, como America/Sao_Paulo."
            : "Confira o nome de exibição e o identificador.",
        );
      } else if (result.state === "stale") {
        setStale(true);
        setMessage(
          "Um dos campos mudou em outro dispositivo. Copie sua edição antes de recarregar o perfil.",
        );
      } else if (result.state === "conflict") {
        setMessage("Identificador em uso ou perfil já cadastrado. Confira os dados.");
      } else if (result.state === "failed") {
        setMessage("Falha ao salvar. Confira a conexão e tente novamente.");
      } else {
        setMessage("A sessão mudou. Reabra o perfil para continuar.");
      }
    } catch {
      setMessage("Falha ao salvar. Seus dados digitados foram mantidos.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="card" onSubmit={submit} onChange={() => setMessage("")}>
      <fieldset disabled={pending} key={JSON.stringify(initial)}>
        <label>
          Nome de exibição
          <input
            name="display_name"
            required
            pattern=".*\S.*"
            title="Digite um nome com pelo menos um caractere visível."
            maxLength={80}
            defaultValue={initial?.display_name}
          />
        </label>
        <label>
          Identificador
          <input
            name="handle"
            required
            pattern="[a-zA-Z0-9_]{3,30}"
            autoCapitalize="none"
            aria-describedby="handle-help"
            defaultValue={initial?.handle}
          />
        </label>
        <small id="handle-help">Use de 3 a 30 letras sem acentos, números ou sublinhados.</small>
        {initial && (
          <>
            <label>
              Bio (opcional)
              <textarea rows={3} name="bio" maxLength={500} defaultValue={initial.bio} />
            </label>
            <label>
              Fuso horário
              <input
                name="timezone"
                required
                pattern=".*\S.*"
                title="Use um fuso como America/Sao_Paulo."
                maxLength={100}
                defaultValue={initial.timezone}
              />
            </label>
            <label>
              Unidade de carga
              <select name="preferred_unit" defaultValue={initial.preferred_unit}>
                <option value="kg">Quilogramas (kg)</option>
                <option value="lb">Libras (lb)</option>
              </select>
            </label>
          </>
        )}
      </fieldset>
      <button type="submit" className="primary" disabled={pending}>
        {pending ? "Salvando…" : initial ? "Salvar alterações" : "Criar perfil"}
      </button>
      <span role="status" aria-atomic="true">
        {message}
      </span>
      {stale && <a href="/perfil">Descartar edição e recarregar perfil</a>}
    </form>
  );
}
