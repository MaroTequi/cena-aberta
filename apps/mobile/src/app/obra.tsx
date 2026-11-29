import { useLocalSearchParams } from "expo-router";
import { AccountPage } from "../account-page";
import { origin } from "../data";
import { Copy, Screen } from "../ui";

function detailPath(id: string) {
  const episode = /^ep-(demo-[a-z0-9-]+|tmdb-tv-\d+)-s(\d+)-e(\d+)$/.exec(id);
  if (episode)
    return (
      "/obra/" + episode[1] + "/episodios/" + episode[2] + "/" + episode[3]
    );
  const season = /^season-(demo-[a-z0-9-]+|tmdb-tv-\d+)-s(\d+)$/.exec(id);
  if (season) return "/obra/" + season[1] + "/temporadas/" + season[2];
  return "/obra/" + encodeURIComponent(id);
}
export default function Obra() {
  const { id } = useLocalSearchParams<{ id: string }>();
  if (!id || !origin)
    return (
      <Screen>
        <Copy>Obra indisponível.</Copy>
      </Screen>
    );
  return (
    <AccountPage
      key={id}
      uri={origin + detailPath(id)}
      title="Detalhes da obra"
    />
  );
}
