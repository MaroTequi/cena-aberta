import { useHoliday } from "./holiday";
import { Avatar, useProfile } from "./profile";
import { router, usePathname } from "expo-router";
import { Image, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const tabs = [
  ["/explorar", "Explorar", require("../assets/profile-menu/compass.png")],
  ["/noticias", "Notícias", require("../assets/profile-menu/feed.png")],
  ["/selete", "Sélete", "▸"],
  ["/resenhas", "Resenhas", require("../assets/profile-menu/review.png")],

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
              justifyContent: central ? "center" : "flex-end",
              minHeight: 56,
              paddingVertical: 7,
              gap: 2,
            }}
          >
            {central ? (
              <View
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 15,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: selected ? colors.accent : colors.panel,
                  borderWidth: 1.5,
                  borderColor: colors.accent,
                }}
              >
                <Image accessible={false} source={require("../assets/profile-menu/selete.png")}
                  style={{ width: 31, height: 31, tintColor: selected ? colors.bg : colors.accent }} />
              </View>
            ) : href === "/perfil" ? (
              <Avatar size={26} profile={profile.data} />
            ) : (
              <Image accessible={false} source={icon} style={{ width: 24, height: 24, tintColor: color }} />
            )}
            {!central && <Text
              style={{
                fontSize: 13,
                color,
                fontWeight: selected ? "700" : "500",
              }}
            >
              {label}
            </Text>}
          </Pressable>
        );
      })}
    </View>
  );
}
