import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { friendsActivity } from "../data";
import { ReviewText } from "../review-text";
import { Screen, Heading, Label, Copy, Pending, Action, useLoad } from "../ui";
type Page = Awaited<ReturnType<typeof friendsActivity>>;
const verb = {
  watched: "assistiu",
  rated: "avaliou",
  reviewed: "escreveu sobre",
};
export default function Mural() {
  const load = useLoad(friendsActivity),
    [pages, setPages] = useState<Page[]>([]),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const all = load.data ? [load.data, ...pages] : [];
  const next = all[all.length - 1]?.next;
  async function more() {
    if (!next || busy) return;
    setBusy(true);
    setError("");
    try {
      const page = await friendsActivity(next);
      setPages((p) => [...p, page]);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Screen scrollsChildToFocus={false}>
      <Heading>Mural</Heading>
      <Label>ATIVIDADE DOS AMIGOS</Label>
      {!load.data ? (
        <Pending {...load} />
      ) : !load.data.items.length ? (
        <Copy>As sessões, notas e resenhas dos seus amigos aparecem aqui.</Copy>
      ) : (
        all
          .flatMap((p) => p.items)
          .map((i) => (
            <View
              key={[i.actor.username, i.title, i.at, i.kind].join(":")}
              style={{ gap: 8, paddingBottom: 12 }}
            >
              <Copy>
                {i.actor.name} {verb[i.kind]}
              </Copy>
              <Action
                title={i.work?.name ?? "Ver obra"}
                onPress={() =>
                  router.push({ pathname: "/obra", params: { id: i.title } })
                }
              />
              <Copy>
                {new Date(i.at).toLocaleDateString("pt-BR")}
                {i.rating != null ? " · ★ " + i.rating / 2 + " de 5" : ""}
              </Copy>
              {!!i.review && <ReviewText text={i.review} spoiler={i.spoiler} />}
            </View>
          ))
      )}
      {!!error && <Copy>{error}</Copy>}
      {!!next && (
        <Action disabled={busy} title="Ver mais antigos" onPress={more} />
      )}
    </Screen>
  );
}
