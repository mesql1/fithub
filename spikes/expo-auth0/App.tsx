import { useState } from "react";
import { Button, Text, View } from "react-native";
import Auth0 from "react-native-auth0";
import { profileStatus } from "./lib/profile";

const domain = process.env.EXPO_PUBLIC_AUTH0_DOMAIN;
const clientId = process.env.EXPO_PUBLIC_AUTH0_CLIENT_ID;
const audience = process.env.EXPO_PUBLIC_AUTH0_AUDIENCE;
const auth = domain && domain !== "example.invalid" && clientId && audience
  ? new Auth0({ domain, clientId })
  : null;

const messages = {
  found: "Token aceito. Perfil encontrado (200).",
  missing: "Token aceito. Esta conta ainda não tem perfil (404).",
  denied: "A API recusou o acesso. Encerre a sessão e entre de novo.",
  failed: "Não foi possível confirmar o perfil. Confira a conexão com a API.",
};

export default function App() {
  const [busy, setBusy] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [message, setMessage] = useState(auth
    ? "Entre com a conta de teste para consultar seu perfil."
    : "Configure o cliente mobile em .env.local e recompile o aplicativo.");

  async function changeSession() {
    if (!auth || busy) return;
    setBusy(true);
    try {
      if (signedIn) {
        await auth.webAuth.clearSession();
        setSignedIn(false);
        setMessage("Sessão encerrada.");
      } else {
        const credentials = await auth.webAuth.authorize({ audience, scope: "openid" });
        setSignedIn(true);
        setMessage(messages[await profileStatus(credentials.accessToken)]);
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
      <Button color="#25604E" disabled={!auth || busy} onPress={changeSession}
        title={signedIn ? "Encerrar sessão" : "Entrar com Auth0"} />
    </View>
  );
}
