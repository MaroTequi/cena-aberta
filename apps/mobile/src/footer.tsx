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
            ["/meu-perfil", "/pagina-conta", "/biblioteca", "/mural"].includes(path)) ||
          (href === "/explorar" &&
            ["/obra", "/temporadas", "/episodio"].includes(path));
        const color = selected ? colors.accent : "#c4c8d0";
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
              paddingVertical: 7,
              gap: 2,
            }}
          >
            {href === "/perfil" ? (
              <Avatar size={26} profile={profile.data} />
            ) : (
              <Text style={{ fontSize: 20, color }}>{icon}</Text>
            )}
            <Text
              style={{
                fontSize: 13,
                color,
                fontWeight: selected ? "700" : "500",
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
