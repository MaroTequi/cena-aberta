import { getServerSession } from "next-auth";
import { authOptions, emailAccounts } from "../../lib/auth";
import { UserPageHeader } from "../user-pages";
import { EditorialPage } from "../editorial-page";
import type { Metadata } from "next";
import { topics, dateFormat, newsFeed } from "./feed";

export const metadata: Metadata = {
  title: "Notícias · Cena Aberta",
  description: "Manchetes de filmes, séries e animes da imprensa brasileira.",
};
export default async function News({ searchParams }: { searchParams: Promise<{ tema?: string }> }) {
  const { tema } = await searchParams;
  const selected = topics.find((s) => s.slug === tema);
  const [{ items, failed }, session] = await Promise.all([
    newsFeed(selected?.slug),
    getServerSession(authOptions) as Promise<{ actor?: string } | null>,
  ]);
  return (
    <>
      <UserPageHeader authenticated={Boolean(session?.actor)} emailAccounts={emailAccounts} tab="news" />
      <main className="wrap">
        <EditorialPage
          title="Notícias"
          href="/noticias"
          topics={topics}
          selected={selected?.slug}
          items={items.map((i) => ({
            topic: i.source.topic,
            source: i.source.name,
            title: i.title,
            link: i.link,
            image: i.image,
            date: dateFormat.format(i.date),
            iso: i.date.toISOString(),
          }))}
          status={
            failed.length
              ? "Não foi possível carregar " +
                failed.map((s) => s.topic.toLowerCase() + " (" + s.name + ")").join(", ") +
                " agora."
              : !items.length
                ? "Nenhuma notícia disponível."
                : undefined
          }
        />
      </main>
    </>
  );
}
