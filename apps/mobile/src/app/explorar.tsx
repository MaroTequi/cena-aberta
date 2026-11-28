import { router } from "expo-router";

import { Pressable, Text, View } from "react-native";
import { catalog } from "../data";
import { Poster } from "../poster";
import { Screen, Heading, Label, Copy, useLoad, Pending, paper } from "../ui";
export default function Explorar() {
  const load = useLoad(catalog);
  return (
    <Screen scrollsChildToFocus={false}>
      <Heading>Explorar</Heading>
      <Label>CATÁLOGO</Label>
      {load.data ? (
        <>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              justifyContent: "space-between",
              rowGap: 20,
            }}
          >
            {load.data.map((t) => (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t.name}
                key={t.id}
                style={{ width: "48%", gap: 5 }}
                onPress={() =>
                  router.push({ pathname: "/obra", params: { id: t.id } })
                }
              >
                <Poster title={t} />
                <Text style={{ color: paper, fontSize: 17, fontWeight: "700" }}>
                  {t.name}
                </Text>
                <Copy>{t.year}</Copy>
              </Pressable>
            ))}
          </View>
          {!load.data.length && <Copy>Nenhuma obra disponível.</Copy>}
        </>
      ) : (
        <Pending {...load} />
      )}
    </Screen>
  );
}
