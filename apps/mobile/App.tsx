import { type ComponentRef, useCallback, useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StatusBar, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { randomUUID } from "expo-crypto";
import Auth0 from "react-native-auth0";
import {
  profileChanges,
  profileClient,
  type ProfileFields,
  type ProfileResult,
  type Profile,
} from "@fithub/api-client";
import { appName, colors, space } from "@fithub/design-tokens";
import { restore, signOut } from "./lib/session";
import { Action, Field, styles } from "./ui";

const domain = process.env.EXPO_PUBLIC_AUTH0_DOMAIN;
const clientId = process.env.EXPO_PUBLIC_AUTH0_CLIENT_ID;
const audience = process.env.EXPO_PUBLIC_AUTH0_AUDIENCE;
const origin = process.env.EXPO_PUBLIC_API_ORIGIN || "http://127.0.0.1:8000";
const auth =
  domain && domain !== "example.invalid" && clientId && audience ? new Auth0({ domain, clientId }) : null;

const messages = {
  unverified: "Confirme seu e-mail pelo link recebido. Depois, saia da conta e entre novamente.",
  denied: "O acesso foi recusado. Saia da conta e entre novamente.",
  failed: "Não foi possível consultar seu perfil. Confira sua conexão.",
  stale: "Um dos campos mudou em outro dispositivo. Copie sua edição antes de recarregar o perfil.",
  conflict: "Este identificador está em uso ou o perfil já foi criado.",
  invalid: "Confira os campos e o fuso horário informado.",
  ready: "",
  missing: "",
};

function Account() {
  const [result, setResult] = useState<ProfileResult | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(true);
  const locked = useRef(false);
  const [stale, setStale] = useState(false);
  const [retry, setRetry] = useState(false);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  const run = useCallback(async (action: () => Promise<void>) => {
    if (locked.current) return;
    locked.current = true;
    setBusy(true);
    setMessage("");
    setStale(false);
    try {
      await action();
    } catch {
      setMessage("Não foi possível concluir a operação. Tente novamente.");
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }, []);

  const read = useCallback(async () => {
    if (!auth) return;
    setRetry(false);
    const restored = await restore(auth.credentialsManager);
    if (restored.state === "active") {
      setResult(await profileClient(origin, restored.token).read());
    } else {
      setResult(null);
      if (restored.state === "unavailable") {
        setRetry(true);
        setMessage("Não foi possível restaurar a sessão. Confira a conexão ou entre novamente.");
      }
    }
  }, []);

  useEffect(() => {
    void run(read);
  }, [run, read]);

  function login() {
    void run(async () => {
      if (!auth) return;
      const credentials = await auth.webAuth.authorize({
        audience,
        scope: "openid offline_access",
        additionalParameters: { prompt: "login" },
      });
      await auth.credentialsManager.saveCredentials(credentials);
      await read();
    });
  }

  function logout() {
    void run(async () => {
      if (!auth) return;
      const status = await signOut(
        auth,
        () => {
          setResult(null);
          setRetry(false);
        },
        (token) => profileClient(origin, token).logout(),
      );
      setMessage(
        {
          storage: "Não foi possível remover as credenciais do aparelho. Tente sair novamente.",
          local: "Sessão local encerrada. Saída remota não confirmada.",
          complete: "Sessão encerrada.",
        }[status],
      );
      setRetry(status === "storage");
    });
  }

  function save(data: ProfileFields, key: string) {
    void run(async () => {
      if (!auth) return;
      const restored = await restore(auth.credentialsManager);
      if (restored.state === "unavailable") {
        setMessage(
          "Falha ao renovar a sessão. Confira a conexão e tente salvar novamente. Sua edição foi mantida.",
        );
        return;
      }
      if (restored.state !== "active") {
        setResult(null);
        setRetry(true);
        setMessage("Não foi possível renovar a sessão.");
        return;
      }
      const api = profileClient(origin, restored.token);
      if (result?.state !== "ready" && result?.state !== "missing") return;
      const next =
        result.state === "ready"
          ? await api.edit(profileChanges(result.profile, data))
          : await api.register({ handle: data.handle, display_name: data.display_name }, key);
      setStale(next.state === "stale");
      if (next.state === "denied" || next.state === "unverified") setResult(next);
      if (next.state === "ready") {
        setResult(next);
        setMessage("Perfil salvo.");
        scroll.current?.scrollToEnd({ animated: false });
      } else {
        const error =
          next.state === "invalid" && result.state === "missing"
            ? "Confira o nome de exibição e o identificador."
            : messages[next.state];
        setMessage(next.state === "failed" ? "Falha ao salvar. Tente novamente." : error);
      }
    });
  }

  const editing = result?.state === "ready" || result?.state === "missing";
  return (
    <ScrollView ref={scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.brand}>{appName}</Text>
      <Text accessibilityRole="header" style={styles.title}>
        {result ? (result.state === "missing" ? "Crie seu perfil" : "Meu perfil") : "Seu treino. Seu ritmo."}
      </Text>
      {!auth ? (
        <Text style={styles.body}>Login indisponível neste ambiente.</Text>
      ) : (
        <>
          {!result && !busy && (
            <Text style={styles.body}>Entre ou crie uma conta para configurar seu perfil.</Text>
          )}
          {editing && (
            <ProfileForm
              key={result.state === "ready" ? result.profile.id : "new"}
              profile={result.state === "ready" ? result.profile : null}
              save={save}
              busy={busy}
              onChange={() => setMessage("")}
            />
          )}
          <Text accessibilityLiveRegion="polite" style={[styles.body, { color: colors.muted }]}>
            {busy ? "Aguarde…" : message || (result ? messages[result.state] : "")}
          </Text>
          {stale && (
            <Action
              label="Descartar edição e recarregar perfil"
              disabled={busy}
              secondary
              onPress={() => void run(read)}
            />
          )}
          {!result && <Action label="Entrar ou criar conta" disabled={busy} onPress={login} />}
          {(result?.state === "failed" || retry) && (
            <Action label="Tentar novamente" disabled={busy} onPress={() => void run(read)} />
          )}
          {(result || retry) && <Action label="Sair da conta" disabled={busy} secondary onPress={logout} />}
        </>
      )}
    </ScrollView>
  );
}

function ProfileForm({
  profile,
  save,
  busy,
  onChange,
}: {
  onChange: () => void;
  profile: Profile | null;
  save: (fields: ProfileFields, key: string) => void;
  busy: boolean;
}) {
  const values = useCallback((): ProfileFields => {
    return {
      display_name: profile?.display_name ?? "",
      handle: profile?.handle ?? "",
      bio: profile?.bio ?? "",
      timezone: profile?.timezone ?? "UTC",
      preferred_unit: profile?.preferred_unit ?? "kg",
    };
  }, [profile]);
  const [fields, setFields] = useState(values);
  useEffect(() => {
    setFields(values());
  }, [values]);
  const key = useRef("");
  function field(name: "handle" | "display_name" | "bio" | "timezone") {
    return {
      value: fields[name],
      editable: !busy,
      onChangeText: (value: string) => {
        onChange();
        key.current = "";
        setFields((previous) => ({ ...previous, [name]: value }));
      },
    };
  }
  const validName = !!fields.display_name.trim();
  const validHandle = /^[a-zA-Z0-9_]{3,30}$/.test(fields.handle);
  const validZone = !!fields.timezone.trim();
  const valid = validName && validHandle && validZone;
  return (
    <View style={{ gap: space[3] }}>
      <Text style={styles.muted}>Perfil privado</Text>
      <Field label="Nome de exibição" maxLength={80} {...field("display_name")} />
      <Field
        label="Identificador"
        autoCapitalize="none"
        autoCorrect={false}
        maxLength={30}
        {...field("handle")}
      />
      <Text style={styles.muted}>Use de 3 a 30 letras sem acentos, números ou sublinhados.</Text>
      {profile && (
        <>
          <Field label="Bio (opcional)" multiline maxLength={500} {...field("bio")} />
          <Field
            label="Fuso horário"
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={100}
            {...field("timezone")}
          />
          <Text style={styles.body}>Unidade de carga</Text>
          {(["kg", "lb"] as const).map((unit) => (
            <Action
              key={unit}
              label={
                (unit === "kg" ? "Quilogramas (kg)" : "Libras (lb)") +
                (fields.preferred_unit === unit ? " · selecionado" : "")
              }
              secondary
              disabled={busy}
              onPress={() => {
                onChange();
                setFields({ ...fields, preferred_unit: unit });
              }}
            />
          ))}
        </>
      )}
      {!valid && (
        <Text accessibilityLiveRegion="polite" style={styles.muted}>
          {!validName
            ? "Informe o nome de exibição."
            : !validHandle
              ? "Confira o identificador."
              : "Informe o fuso horário."}
        </Text>
      )}
      <Action
        label={profile ? "Salvar alterações" : "Criar perfil"}
        disabled={busy || !valid}
        onPress={() => {
          if (!profile && !key.current) key.current = randomUUID();
          save(fields, key.current);
        }}
      />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        <StatusBar barStyle="light-content" />
        <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : "height"}>
          <Account />
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
