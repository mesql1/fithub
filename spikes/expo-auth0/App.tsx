import { useState } from "react";
import { Button, Text, View } from "react-native";
import Auth0 from "react-native-auth0";
import { profileStatus, type Profile } from "./lib/profile";

const domain = process.env.EXPO_PUBLIC_AUTH0_DOMAIN;
const clientId = process.env.EXPO_PUBLIC_AUTH0_CLIENT_ID;
const audience = process.env.EXPO_PUBLIC_AUTH0_AUDIENCE;
const auth = domain && domain !== "example.invalid" && clientId && audience
  ? new Auth0({ domain, clientId })
  : null;

const messages = {
  unverified: "Confirme seu e-mail pelo link recebido. Se já confirmou, encerre a sessão e entre novamente.",
  missing: "Token aceito. Esta conta ainda não tem perfil (404).",
  denied: "A API recusou o acesso. Encerre a sessão e entre de novo.",
  failed: "Não foi possível confirmar o perfil. Confira a conexão com a API.",
};

export default function App() {
  const [busy, setBusy] = useState(false);
  const [token, setToken] = useState("");
  const [profile, setProfile] = useState<Profile>();
  const signedIn = !!token;
  const [message, setMessage] = useState(auth
    ? "Entre com a conta de teste para consultar seu perfil."
    : "Configure o cliente mobile em .env.local e recompile o aplicativo.");

  async function consult(access: string, editId?: string) {
    setBusy(true);
    const result = await profileStatus(access, fetch, editId);
    if (typeof result === "string") {
      setProfile(undefined);
      setMessage(messages[result]);
    } else {
      setProfile(result);
      setMessage(editId ? "Bio atualizada." : "Perfil encontrado.");
    }
    setBusy(false);
  }

  async function changeSession() {
    if (!auth || busy) return;
    setBusy(true);
    try {
      if (signedIn) {
        await auth.webAuth.clearSession();
        setToken("");
        setProfile(undefined);
        setMessage("Sessão encerrada.");
      } else {
        const credentials = await auth.webAuth.authorize({ audience, scope: "openid" });
        setToken(credentials.accessToken);
        await consult(credentials.accessToken);
      }
    } catch {
      setMessage(signedIn
        ? "Não foi possível confirmar o logout. Tente novamente."
        : "Login cancelado ou indisponível. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={{ flex: 1, justifyContent: "center", padding: 24, gap: 16, backgroundColor: "#101418" }}>
      <Text accessibilityRole="header" style={{ fontSize: 28, fontWeight: "600", color: "#F4F7FA" }}>
        Identidade · Mobile
      </Text>
      <Text accessibilityLiveRegion="polite" style={{ fontSize: 16, lineHeight: 24, color: "#B8C4CF" }}>
        {busy ? "Aguarde…" : message}
      </Text>
      {profile && <Text selectable style={{ color: "#F4F7FA", fontSize: 16 }}>
        @{profile.handle}{"\n"}{profile.id}{"\n"}Bio · {profile.bio || "Ainda vazia"}
      </Text>}
      {profile && !profile.bio && !process.env.EXPO_PUBLIC_API_ORIGIN &&
        <Button color="#25604E" disabled={busy} title="Preencher bio de teste"
          onPress={() => consult(token, profile.id)} />}
      {signedIn && <Button color="#25604E" disabled={busy} title="Consultar novamente"
        onPress={() => consult(token)} />}
      <Button color="#25604E" disabled={!auth || busy} onPress={changeSession}
        title={signedIn ? "Encerrar sessão" : "Entrar com Auth0"} />
    </View>
  );
}
