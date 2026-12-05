import Constants from "expo-constants";
import { useEffect, useState } from "react";
import { Image, Platform, Pressable, Text } from "react-native";
import { loginGoogleAndroid, request } from "./data";
import { loadGoogleLoginConfig } from "./google-login-config";
import { googleLoginFeedback } from "./google-login-result";
import { useAccount } from "./ui";

type Props = {
  busy: boolean;
  setBusy: (busy: boolean) => void;
  setError: (error: string) => void;
};

export function GoogleLoginButton({ busy, setBusy, setError }: Props) {
  const { setReal } = useAccount();
  const [clientId, setClientId] = useState("");
  useEffect(() => {
    if (Platform.OS !== "android" || Constants.executionEnvironment === "storeClient") return;
    return loadGoogleLoginConfig(
      async () => (await request("/api/mobile/google")).json(),
      setClientId,
    );
  }, []);
  async function google() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const { signedIn, message } = await googleLoginFeedback(() => loginGoogleAndroid(clientId));
      if (signedIn) setReal(true);
      else setError(message);
    }
    finally { setBusy(false); }
  }
  if (!clientId) return null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Entrar com Google"
      accessibilityState={{ disabled: busy }}
      disabled={busy}
      onPress={google}
      style={({ pressed }) => ({
        flexDirection: "row", gap: 10, minHeight: 48, justifyContent: "center", alignItems: "center",
        backgroundColor: pressed ? "#e3e3e3" : "#fff", borderRadius: 12,
        padding: 12, opacity: busy ? 0.65 : 1,
      })}
    >
      <Image accessible={false} source={require("../assets/google-g.png")} resizeMode="contain" style={{ width: 20, height: 20 }} />
      <Text style={{ color: "#1f1f1f", fontSize: 16, fontWeight: "600" }}>Entrar com Google</Text>
    </Pressable>
  );
}
