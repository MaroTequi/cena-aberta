import { AccessScreen } from "../access-screen";
import { origin, onlineAvailable } from "../data";
import { Redirect, router } from "expo-router";
import { Pressable, Text, View, Platform, Linking } from "react-native";

import { Action, Copy, Label, gold, ink, paper, useAccount } from "../ui";

export default function Landing() {
  const { real } = useAccount();
  if (real) return <Redirect href="/explorar" />;

  function openAccount(create: boolean) {
    if (
      Platform.OS === "web" &&
      !onlineAvailable &&
      origin?.startsWith("https://")
    ) {
      void Linking.openURL(
        origin + (create ? "/conta?modo=register" : "/conta"),
      );
      return;
    }
    router.push(create ? "/cadastro" : "/login");
  }
  return (
    <AccessScreen>
      <View style={{ gap: 14, paddingTop: 16 }}>
        <Label>FILMES · SÉRIES · ANIMES</Label>
        <Text
          accessibilityRole="header"
          style={{
            color: paper,
            fontSize: 40,
            lineHeight: 46,
            fontWeight: "800",
          }}
        >
          O que você vê.{"\n"}
          <Text style={{ color: gold }}>O que vocês vão ver.</Text>
        </Text>
        <Copy>
          Descubra filmes, séries e animes. Escolha uma obra e dê sua nota aos
          episódios que você viu.
        </Copy>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={() => openAccount(false)}
        style={({ pressed }) => ({
          backgroundColor: gold,
          opacity: pressed ? 0.8 : 1,
          padding: 16,
          borderRadius: 12,
          alignItems: "center",
        })}
      >
        <Text style={{ color: ink, fontSize: 17, fontWeight: "700" }}>
          Entrar
        </Text>
      </Pressable>
      <Action title="Criar conta" onPress={() => openAccount(true)} />
    </AccessScreen>
  );
}
