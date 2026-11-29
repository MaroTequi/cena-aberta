import { Pagination } from "../pagination";
import { router, useLocalSearchParams, useIsFocused } from "expo-router";
import { useCallback, useState } from "react";
import { libraryPage } from "../data";
import { Screen, Heading, Action, Pending, Copy, useLoad } from "../ui";
export default function Biblioteca() {
  const { section } = useLocalSearchParams<{ section: string }>(),
    watched = section === "watched";
  const [page, setPage] = useState(1);
  const focused = useIsFocused();
  const load = useLoad(
    useCallback(() => {
      return libraryPage(watched ? "watched" : "watchlist", page);
    }, [watched, page]),
    focused,
  );
  return (
    <Screen>
      <Heading>{watched ? "Já vistos" : "Vou ver"}</Heading>
      {!load.data ? (
        <Pending {...load} />
      ) : (
        <>
          {load.data.items.map((t) => (
            <Action
              key={t.id}
              title={t.name}
              onPress={() =>
                router.push({ pathname: "/obra", params: { id: t.id } })
              }
            />
          ))}
          {!load.data.items.length && <Copy>Nenhuma obra nesta página.</Copy>}
          <Pagination
            page={page}
            hasNext={page < load.data.pages}
            onChange={setPage}
          />
        </>
      )}
    </Screen>
  );
}
