import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { authOptions, emailAccounts } from "../../lib/auth";
import { requireProfile } from "../../lib/profile";
import { WatchGuides } from "../watch-guides";
import { UserPageHeader } from "../user-pages";

export const metadata: Metadata = { title: "Recomendações · Cena Aberta" };

export default async function RecommendationsPage({ searchParams }: { searchParams: Promise<{ tema?: string }> }) {
  const session = (await getServerSession(authOptions)) as { actor?: string } | null;
  const viewer = session?.actor;
  if (viewer) await requireProfile(viewer, "/recomendacoes");
  const { tema } = await searchParams;
  return (
    <>
      <UserPageHeader authenticated={Boolean(viewer)} emailAccounts={emailAccounts} tab="recommendations" />
      <main className="wrap">
        <WatchGuides standalone tema={tema} />
      </main>
    </>
  );
}
