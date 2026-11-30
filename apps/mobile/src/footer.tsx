import { useHoliday } from "./holiday";
import { Avatar, useProfile } from "./profile";
import { router, usePathname } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const tabs = [
  ["/explorar", "Explorar", "◈"],
  ["/noticias", "Notícias", "▤"],
  ["/selete", "Sélete", "▸"],
  ["/resenhas", "Resenhas", "★"],

  ["/perfil", "Perfil", ""],
] as const;
export function Footer() {
  const { colors } = useHoliday();
  const profile = useProfile();
  const path = usePathname(),
    insets = useSafeAreaInsets();
  return (
    <View
      style={{
        flexDirection: "row",
        backgroundColor: colors.header,
        borderTopColor: colors.border,
        borderTopWidth: 1,
        paddingBottom: insets.bottom,
      }}
    >
      {tabs.map(([href, label, icon]) => {
        const selected =
          href === path ||
          (href === "/perfil" &&
            ["/meu-perfil", "/pagina-conta", "/biblioteca", "/mural"].includes(
              path,
            )) ||
          (href === "/explorar" &&
            ["/obra", "/temporadas", "/episodio"].includes(path));
        const central = href === "/selete";
        const color = selected || central ? colors.accent : "#c4c8d0";
        return (
          <Pressable
            key={href}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected }}
            onPress={() => {
              if (path !== href) router.navigate(href);
            }}
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "flex-end",
              paddingVertical: 7,
              gap: 2,
            }}
          >
            {central ? (
              <View
                style={{
                  minWidth: 48,
                  height: 30,
                  borderRadius: 10,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: colors.accent,
                  borderWidth: 2,
                  borderColor: selected ? colors.accent : colors.border,
                }}
              >
                <Text
                  accessible={false}
                  style={{
                    color: colors.bg,
                    fontSize: 21,
                    fontWeight: "800",
                    lineHeight: 24,
                  }}
                >
                  ▶
                </Text>
              </View>
            ) : href === "/perfil" ? (
              <Avatar size={26} profile={profile.data} />
            ) : (
              <Text style={{ fontSize: 20, color }}>{icon}</Text>
            )}
            <Text
              style={{
                fontSize: 13,
                color,
                fontWeight: selected || central ? "700" : "500",
              }}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
