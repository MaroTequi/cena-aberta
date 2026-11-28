import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { logout } from "../data";
import { Avatar, useProfile } from "../profile";
import { Action, Copy, Heading, Screen, useAccount } from "../ui";
const pages = [
  ["Coleções", require("../../assets/profile-menu/list.png")],
  ["Estatísticas", require("../../assets/profile-menu/chart.png")],
  ["Configurações", require("../../assets/profile-menu/settings.png")],
] as const;
export default function ProfileMenu() {
  const profile = useProfile(),
    { setReal } = useAccount(),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <Screen>
      <View style={{ gap: 12 }}>
        <Avatar size={64} profile={profile.data} />
        <Heading>{profile.data?.name || "Perfil"}</Heading>
      </View>
      {profile.error && (
        <Action title="Recarregar perfil" onPress={profile.retry} />
      )}
      <Action
        title="Meu Perfil"
        icon={require("../../assets/profile-menu/user.png")}
        onPress={() => router.push("/meu-perfil")}
      />
      <Action
        title="Mural"
        icon={require("../../assets/profile-menu/feed.png")}
        onPress={() => router.navigate("/mural")}
      />
      {pages.map(([page, icon]) => (
        <Action
          key={page}
          title={page}
          icon={icon}
          onPress={() =>
            router.push({ pathname: "/pagina-conta", params: { page } })
          }
        />
      ))}
      <Action
        title="Sair"
        icon={require("../../assets/profile-menu/logout.png")}
        disabled={busy}
        onPress={async () => {
          setBusy(true);
          try {
            await logout();
            setReal(false);
          } catch (e) {
            setError((e as Error).message);
            setBusy(false);
          }
        }}
      />
      {!!error && <Copy>{error}</Copy>}
    </Screen>
  );
}
