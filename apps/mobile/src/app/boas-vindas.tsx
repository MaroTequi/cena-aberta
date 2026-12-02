import { AccessScreen, accessTextShadow } from "../access-screen";
import { origin, onlineAvailable } from "../data";
import { Redirect, router } from "expo-router";
import { Pressable, Text, View, Platform, Linking } from "react-native";

import { useHoliday } from "../holiday";
import { Copy, Label, gold, ink, paper, useAccount } from "../ui";

export default function Landing() {
  const { colors } = useHoliday();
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
        <View style={{ alignSelf: "flex-start", backgroundColor: "#12151c", borderRadius: 6, paddingHorizontal: 10, paddingVertical: 5 }}>
          <Label>FILMES · SÉRIES · ANIMES</Label>
        </View>
        <Text
          accessibilityRole="header"
          style={{
            ...accessTextShadow,
            color: paper,
            fontSize: 40,
            lineHeight: 46,
            fontWeight: "800",
          }}
        >
          O que você vê.{"\n"}
          <Text style={[accessTextShadow, { color: gold }]}>O que vocês vão ver.</Text>
        </Text>
        <Copy style={accessTextShadow}>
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
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Criar conta"
        onPress={() => openAccount(true)}
        style={({ pressed }) => ({
          minHeight: 54,
          paddingHorizontal: 20,
          paddingVertical: 14,
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 12,
          borderWidth: 1,
          borderColor: colors.accent,
          backgroundColor: pressed ? colors.pressed : colors.header,
        })}
      >
        <Text style={{ color: colors.accent, fontSize: 17, fontWeight: "700" }}>
          Criar conta
        </Text>
      </Pressable>
    </AccessScreen>
  );
}
