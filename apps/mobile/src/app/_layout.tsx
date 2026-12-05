import { createPresenceTimer } from "../presence-timer";
import { HolidayProvider, Lights, useHoliday } from "../holiday";
import { ProfileContext, useProfileState } from "../profile";
import { Footer } from "../footer";
import { AppState, Image, Pressable, Text, View } from "react-native";
import { router, Stack, usePathname } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { heartbeat, onlineAvailable, session } from "../data";
import { useEffect, useState } from "react";
import { Account, LoadingScreen, paper } from "../ui";
export default function Layout() {
  return (
    <HolidayProvider>
      <Navigation />
    </HolidayProvider>
  );
}
function Navigation() {
  const { colors, enabled } = useHoliday();
  const [real, setReal] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    (onlineAvailable ? session() : Promise.resolve(null))
      .then((actor) => {
        if (active) setReal(Boolean(actor));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  const profile = useProfileState(real);
  const presenceEnabled = real && Boolean(profile.data?.username);
  useEffect(() => {
    if (!presenceEnabled) return;
    function ping() {
      if (AppState.currentState === "active") void heartbeat().catch(() => {});
    }
    const setActive = createPresenceTimer(ping);
    const subscription = AppState.addEventListener("change", state => setActive(state === "active"));
    setActive(AppState.currentState === "active");
    return () => {
      setActive(false);
      subscription.remove();
    };
  }, [presenceEnabled]);
  const path = usePathname();
  const creatingProfile = real && !!profile.data && !profile.data.username;
  useEffect(() => {
    if (creatingProfile && path !== "/meu-perfil") router.replace("/meu-perfil");
  }, [creatingProfile, path]);
  if (loading) return <LoadingScreen full title="Cena Aberta" />;
  return (
    <Account.Provider value={{ real, setReal }}>
      <ProfileContext.Provider value={profile}>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerRight: () => real && !creatingProfile ? <Pressable accessibilityRole="button" accessibilityLabel="Notificações" hitSlop={10} onPress={() => router.push({ pathname: "/pagina-conta", params: { page: "Notificações" } })}><Text style={{fontSize:20}}>🔔</Text></Pressable> : null,
            headerTitle: () => <Image accessibilityLabel="Cena Aberta" source={require("../../assets/brand.png")} style={{ width: 149, height: 30, borderRadius: 5 }} />,
            headerStyle: { backgroundColor: colors.header },
            headerBackground: enabled
              ? () => (
                  <View
                    style={{
                      flex: 1,
                      justifyContent: "flex-end",
                      backgroundColor: colors.header,
                    }}
                  >
                    <Lights />
                  </View>
                )
              : undefined,
            headerTintColor: paper,
            contentStyle: { backgroundColor: colors.bg },
          }}
        >
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Protected guard={!real}>
            <Stack.Screen name="boas-vindas" />
            <Stack.Screen name="login" />
            <Stack.Screen name="cadastro" />
            <Stack.Screen name="recuperar-senha" />
          </Stack.Protected>
          <Stack.Protected guard={real}>
            <Stack.Screen name="explorar" />
            <Stack.Screen name="noticias" />
            <Stack.Screen name="selete" options={{ headerTitle: "Sélete" }} />
            <Stack.Screen name="resenhas" />
            <Stack.Screen name="mural" />
            <Stack.Screen name="perfil" />
            <Stack.Screen name="meu-perfil" />
            <Stack.Screen name="biblioteca" />
            <Stack.Screen name="pagina-conta" />
            <Stack.Screen name="obra" />
            <Stack.Screen name="temporadas" />
            <Stack.Screen name="episodio" />
          </Stack.Protected>
        </Stack>
        {real && !creatingProfile && <Footer />}
      </ProfileContext.Provider>
    </Account.Provider>
  );
}
