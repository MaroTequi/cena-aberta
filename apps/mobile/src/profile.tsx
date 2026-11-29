import { createContext, useContext, useState } from "react";
import { Image, Text, View } from "react-native";

import { myProfile, type ProfileDetails } from "./data";
import { useLoad, gold } from "./ui";
const anonymous = async (): Promise<ProfileDetails | null> => null;
export function useProfileState(signedIn: boolean) {
  return useLoad<ProfileDetails | null>(signedIn ? myProfile : anonymous);
}
export const ProfileContext = createContext<ReturnType<
  typeof useProfileState
> | null>(null);
export function useProfile() {
  const state = useContext(ProfileContext);
  if (!state) throw new Error("Perfil indisponível");
  return state;
}
const presets: Record<string, number> = {
  animacao: require("../assets/avatars/animacao.png"),
  cinema: require("../assets/avatars/cinema.png"),
  espaco: require("../assets/avatars/espaco.png"),
  estrelas: require("../assets/avatars/estrelas.png"),
  fantasia: require("../assets/avatars/fantasia.png"),
  mago: require("../assets/avatars/mago.png"),
  misterio: require("../assets/avatars/misterio.png"),
  ninja: require("../assets/avatars/ninja.png"),
  retro: require("../assets/avatars/retro.png"),
  robo: require("../assets/avatars/robo.png"),
  samurai: require("../assets/avatars/samurai.png"),
  series: require("../assets/avatars/series.png"),
};
export function Avatar({
  profile,
  size,
}: {
  profile?: ProfileDetails | null;
  size: number;
}) {
  const [failed, setFailed] = useState<string | null>(null);
  const avatar = profile?.avatar;
  const source = avatar?.startsWith("preset:")
    ? presets[avatar.slice(7)]
    : avatar?.startsWith("data:image/jpeg;base64,")
      ? { uri: avatar }
      : null;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        overflow: "hidden",
        backgroundColor: "#343947",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {source && failed !== avatar ? (
        <Image
          accessible={false}
          style={{ width: size, height: size, borderRadius: size / 2 }}
          source={source}
          onError={() => setFailed(avatar ?? null)}
        />
      ) : (
        <Text style={{ color: gold, fontSize: size * 0.52, fontWeight: "700" }}>
          {Array.from(profile?.name.trim() || "·")[0].toLocaleUpperCase(
            "pt-BR",
          )}
        </Text>
      )}
    </View>
  );
}

