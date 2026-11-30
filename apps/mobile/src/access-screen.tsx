import type { PropsWithChildren } from "react";
import { ImageBackground, ScrollView, StyleSheet, View } from "react-native";
import { useHoliday } from "./holiday";

export function AccessScreen({ children }: PropsWithChildren) {
  const { colors, enabled } = useHoliday();
  return (
    <ImageBackground
      source={require("../assets/cinema-access.jpg")}
      resizeMode="cover"
      style={[styles.screen, { backgroundColor: colors.bg }]}
    >
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: enabled
              ? "rgba(6, 21, 17, 0.40)"
              : "rgba(10, 12, 19, 0.42)",
          },
        ]}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        {children}
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    gap: 16,
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 48,
  },
});
