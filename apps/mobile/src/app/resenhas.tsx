import { router } from "expo-router";
import { useCallback, useState } from "react";
import { Image, View } from "react-native";
import ReviewHistory from "../review-history";
import { catalog, friendsActivity, titleReviews, type Title } from "../data";
import { Filter } from "../filter";
import { useHoliday } from "../holiday";
import { ReviewText } from "../review-text";
import { Action, Copy, Field, Heading, Pending, Screen, useLoad } from "../ui";

function ReviewCard({ author, rating, text, spoiler }: {
  author: string; rating: number | null; text: string; spoiler: boolean;
}) {
  const { colors } = useHoliday();
  return <View style={{ gap: 8, backgroundColor: colors.panel, padding: 14, borderRadius: 12 }}>
    <Copy>{author}{rating != null ? " · ★ " + rating / 2 + " de 5" : ""}</Copy>
    <ReviewText text={text} spoiler={spoiler} />
  </View>;
}

function ReviewNotice({ message }: { message: string }) {
  const { colors } = useHoliday();
  return <View accessibilityLiveRegion="polite" style={{ alignItems: "center", gap: 8, padding: 16 }}>
    <Image accessible={false} source={require("../../assets/profile-menu/review.png")} style={{ width: 32, height: 32, tintColor: colors.accent }} />
    <Copy>{message}</Copy>
  </View>;
}

function FriendsReviews() {
  const first = useLoad(friendsActivity);
  const [pages, setPages] = useState<Awaited<ReturnType<typeof friendsActivity>>[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!first.data) return first.error ? <><ReviewNotice message="Não foi possível carregar as resenhas dos amigos." /><Action title="Tentar novamente" onPress={first.retry} /></> : <Pending {...first} />;
  const batches = [first.data, ...pages];
  const next = batches[batches.length - 1].next;
  const reviews = batches.flatMap(p => p.items.filter(i => i.kind === "reviewed" && i.review));
  async function more() {
    if (!next || busy) return;
    setBusy(true);
    setError("");
    try {
      const page = await friendsActivity(next);
      setPages(previous => [...previous, page]);
    } catch { setError("Não foi possível buscar as resenhas mais antigas."); }
    finally { setBusy(false); }
  }
  return <>
    {reviews.map(i => <View key={JSON.stringify([i.actor.username, i.title])} style={{gap: 6}}>
      <Action title={i.work?.name ?? "Ver obra"} onPress={() => router.push({pathname:"/obra", params:{id:i.title}})} />
      <ReviewCard author={i.actor.name} rating={i.rating} text={i.review!} spoiler={i.spoiler} />
    </View>)}
    {!reviews.length && <ReviewNotice message={next ? "Nenhuma resenha nas atividades carregadas." : "Seus amigos ainda não publicaram resenhas."} />}
    {!!error && <Copy>{error}</Copy>}
    {!!next && <Action title="Buscar mais antigas" disabled={busy} onPress={more} />}
  </>;
}

function WorkReviews() {
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [work, select] = useState<Title | null>(null);
  const search = useLoad(useCallback(() => catalog(query, "all", page, 0, false), [query, page]), !!query && !work);
  const reviews = useLoad(useCallback(() => titleReviews(work!.id), [work]), !!work);
  function submit() {
    setQuery(text.trim());
    setPage(1);
    select(null);
  }
  return <>
    <Field placeholder="Nome do filme ou série" accessibilityLabel="Nome da obra" maxLength={100} value={text} onChangeText={setText}
      returnKeyType="search" onSubmitEditing={submit} />
    <Action title="Buscar obra" disabled={!text.trim()} onPress={submit} />
    {work ? <>
      <Heading>{work.name}</Heading>
      <Action title="Trocar obra" onPress={() => select(null)} />
      {!reviews.data ? <Pending {...reviews} error={reviews.error && "Não foi possível carregar as resenhas desta obra."} /> : reviews.data.length ? reviews.data.map(i =>
        <ReviewCard key={i.username} author={i.name} rating={i.rating} text={i.review} spoiler={i.spoiler} />
      ) : <ReviewNotice message="Esta obra ainda não tem resenhas públicas." />}
    </> : !!query && (!search.data ? <Pending {...search} /> : <>
      {search.data.items.map(t => <Action key={t.id} title={[t.name, t.year, t.format === "tv" ? "Série" : "Filme"].filter(Boolean).join(" · ")} onPress={() => select(t)} />)}
      {!search.data.items.length && <Copy>Nenhuma obra encontrada.</Copy>}
      {page > 1 && <Action title="Página anterior" onPress={() => setPage(page - 1)} />}
      {search.data.hasMore && <Action title="Próxima página" onPress={() => setPage(page + 1)} />}
    </>)}
  </>;
}

const modes = ["Todas", "Só amigos", "Por obra"] as const;
export default function Resenhas() {
  const [mode, setMode] = useState<typeof modes[number]>("Todas");
  const { colors } = useHoliday();
  return <View style={{flex:1, backgroundColor:colors.bg}}>
    <View style={{flexDirection:"row", flexWrap:"wrap", gap:8, paddingHorizontal:16, paddingVertical:8}}>
      {modes.map(label => <Filter key={label} label={label} active={mode === label} onPress={() => setMode(label)} />)}
    </View>
    {mode === "Todas" ? <ReviewHistory /> : <Screen><Heading>{mode === "Só amigos" ? "Resenhas de amigos" : "Resenhas por obra"}</Heading>
      {mode === "Só amigos" ? <FriendsReviews /> : <WorkReviews />}
    </Screen>}
  </View>;
}
