import { router, useIsFocused } from "expo-router";
import { useState } from "react";
import Constants from "expo-constants";
import { Linking, Platform, Share, View } from "react-native";
import { feedbackAccess, logout, origin } from "../data";
import { CatalogSwiper } from "../catalog-swiper";
import { useHoliday } from "../holiday";
import { ProfileHeader, useProfile } from "../profile";
import { Action, Copy, Heading, Screen, useAccount, useLoad } from "../ui";
const playPackage = Constants.expoConfig?.android?.package;
const showGooglePlay = Platform.OS !== "ios";
const playListing = showGooglePlay && playPackage && process.env.EXPO_PUBLIC_GOOGLE_PLAY_LISTED === "true"
  ? `https://play.google.com/store/apps/details?id=${encodeURIComponent(playPackage)}`
  : undefined;
const pages = [
  ["Amigos", require("../../assets/profile-menu/friends.png")],
  ["Coleções", require("../../assets/profile-menu/list.png")],
  ["Estatísticas", require("../../assets/profile-menu/chart.png")],
  ["Configurações", require("../../assets/profile-menu/settings.png")],
] as const;
export default function ProfileMenu() {
  const { colors } = useHoliday();
  const focused = useIsFocused();
  const access = useLoad(feedbackAccess, focused);
  const profile = useProfile(),
    { setReal } = useAccount(),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [shareNotice, setShareNotice] = useState("");
  const shareUrl = playListing ?? origin;
  async function recommend() {
    if (!shareUrl) return;
    setError("");
    setShareNotice("");
    try {
      const title = "Cena Aberta";
      const message = `Conheça o Cena Aberta! ${shareUrl}`;
      if (Platform.OS === "web") {
        if (typeof navigator.share === "function") await navigator.share({ title, text: "Conheça o Cena Aberta!", url: shareUrl });
        else {
          await navigator.clipboard.writeText(shareUrl);
          setShareNotice("Link copiado.");
        }
      } else await Share.share({ title, message });
    } catch (e) {
      if ((e as Error).name !== "AbortError") setError("Não foi possível compartilhar o link.");
    }
  }
  return (
    <Screen scrollsChildToFocus={false}>
      <ProfileHeader profile={profile.data} />
      {([["watchlist", "Vou ver"], ["watched", "Já vistos"]] as const).map(([section, title]) => (
        <View key={section} style={{ gap: 8 }}>
          <Heading>{title}</Heading>
          {focused && <CatalogSwiper section={section} compact />}
        </View>
      ))}
      <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 4 }} />
      {profile.error && (
        <Action icon={require("../../assets/profile-menu/refresh.png")} title="Recarregar perfil" onPress={profile.retry} />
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
        icon={require("../../assets/profile-menu/feedback.png")} title="Enviar feedback"
        onPress={() =>
          router.push({ pathname: "/pagina-conta", params: { page: "Enviar feedback" } })
        }
      />
      {access.data?.admin === true && (
        <Action
          icon={require("../../assets/profile-menu/admin.png")} title="Painel ADM de feedback"
          onPress={() =>
            router.push({ pathname: "/pagina-conta", params: { page: "Painel ADM de feedback" } })
          }
        />
      )}
      <Action icon={require("../../assets/profile-menu/share.png")} title="Recomendar o app" disabled={!shareUrl} onPress={recommend} />
      {showGooglePlay && (
        <>
          <Action
            icon={require("../../assets/profile-menu/star.png")} title="Avaliar na Google Play"
            disabled={!playListing}
            onPress={() => {
              if (playListing) void Linking.openURL(playListing).catch(() => setError("Não foi possível abrir a Google Play."));
            }}
          />
          {!playListing && <Copy>A avaliação estará disponível após a publicação na Google Play.</Copy>}
        </>
      )}
      {!!shareNotice && <Copy>{shareNotice}</Copy>}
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
