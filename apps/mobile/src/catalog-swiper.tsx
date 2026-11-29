import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { catalog, type CatalogType, type Title } from "./data";
import { Poster } from "./poster";
import { Copy, Action, paper } from "./ui";

const perSlide = 9;
type Props = {
  query: string;
  type: CatalogType;
  genre: number;
  streaming: boolean;
};
export function CatalogSwiper({ query, type, genre, streaming }: Props) {
  const [width, setWidth] = useState(0),
    [slide, setSlide] = useState(0),
    [titles, setTitles] = useState<Title[]>([]),
    [requestPage, setRequestPage] = useState(1),
    [loadedPage, setLoadedPage] = useState(0),
    [more, setMore] = useState(true),
    [emptyBatch, setEmptyBatch] = useState(false),
    [noProviders, setNoProviders] = useState(false),
    [error, setError] = useState(""),
    [attempt, retry] = useState(0);
  const list = useRef<FlatList<number>>(null);
  useEffect(() => {
    let current = true;
    catalog(query, type, requestPage, genre, streaming).then(
      (result) => {
        if (!current) return;
        setTitles((previous) => {
          const ids = new Set(previous.map((t) => t.id));
          return [
            ...previous,
            ...result.items.filter((t) => {
              if (ids.has(t.id)) return false;
              ids.add(t.id);
              return true;
            }),
          ];
        });
        setNoProviders(!!result.noProviders);
        setMore(result.hasMore);
        setEmptyBatch(!result.items.length);
        setLoadedPage(requestPage);
      },
      (err) => {
        if (current) setError(err.message || "Falha ao carregar o catálogo.");
      },
    );
    return () => {
      current = false;
    };
  }, [query, type, genre, streaming, requestPage, attempt]);
  const count = Math.ceil(titles.length / perSlide);
  const last = Math.max(0, count - 1);
  const latestSlide = useRef(0);
  useEffect(() => {
    if (width)
      list.current?.scrollToOffset({
        offset: latestSlide.current * width,
        animated: false,
      });
  }, [width]);
  function nextBatch() {
    if (more && !error && loadedPage === requestPage)
      setRequestPage(requestPage + 1);
  }
  return (
    <View
      style={{ gap: 10 }}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      {width > 0 && count > 0 && (
        <FlatList
          ref={list}
          horizontal
          pagingEnabled
          nestedScrollEnabled
          showsHorizontalScrollIndicator={false}
          data={Array.from({ length: count }, (_, i) => i)}
          keyExtractor={(i) => String(i)}
          extraData={titles}
          getItemLayout={(_, index) => ({
            index,
            length: width,
            offset: index * width,
          })}
          onScroll={(e) => {
            const index = Math.max(
              0,
              Math.min(last, Math.round(e.nativeEvent.contentOffset.x / width)),
            );
            latestSlide.current = index;
            setSlide(index);
          }}
          onEndReached={() => {
            if (!emptyBatch) nextBatch();
          }}
          onEndReachedThreshold={0.4}
          scrollEventThrottle={32}
          renderItem={({ item: index }) => (
            <View
              style={{
                width,
                flexDirection: "row",
                alignContent: "flex-start",
                flexWrap: "wrap",
                columnGap: "2%",
                rowGap: 12,
              }}
            >
              {titles
                .slice(index * perSlide, (index + 1) * perSlide)
                .map((t) => (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={t.name}
                    key={t.id}
                    style={{ width: "32%", gap: 5 }}
                    onPress={() =>
                      router.push({ pathname: "/obra", params: { id: t.id } })
                    }
                  >
                    <Poster title={t} />
                    <Text
                      numberOfLines={2}
                      style={{
                        color: paper,
                        fontSize: 15,
                        lineHeight: 20,
                        fontWeight: "700",
                      }}
                    >
                      {t.name}
                    </Text>
                    <Copy>{t.year}</Copy>
                  </Pressable>
                ))}
            </View>
          )}
        />
      )}
      {count > 1 && (
        <Text
          accessibilityRole="adjustable"
          accessibilityLabel="Página do catálogo"
          accessibilityValue={{ min: 1, max: count, now: slide + 1 }}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(e) =>
            list.current?.scrollToOffset({
              offset:
                width *
                Math.max(
                  0,
                  Math.min(
                    last,
                    slide + (e.nativeEvent.actionName === "increment" ? 1 : -1),
                  ),
                ),
              animated: true,
            })
          }
          style={{ textAlign: "center", color: paper }}
        >
          Página {slide + 1}
        </Text>
      )}
      {!!error && (
        <>
          <Copy>{error}</Copy>
          <Action
            title="Tentar novamente"
            onPress={() => {
              setError("");
              retry(attempt + 1);
            }}
          />
        </>
      )}
      {!error && loadedPage !== requestPage && <Copy>Carregando obras…</Copy>}
      {noProviders ? (
        <>
          <Copy>
            Escolha seus serviços em Configurações para usar este filtro.
          </Copy>
          <Action
            title="Configurar meus streamings"
            onPress={() =>
              router.push({
                pathname: "/pagina-conta",
                params: { page: "Configurações" },
              })
            }
          />
        </>
      ) : (
        !error &&
        loadedPage === requestPage &&
        !count && (
          <Copy>
            Nenhuma obra encontrada{more ? " nesta parte do catálogo" : ""}.
          </Copy>
        )
      )}
      {!error &&
        (emptyBatch || count <= 1) &&
        more &&
        slide === last &&
        loadedPage === requestPage && (
          <Action
            title="Buscar mais obras"
            onPress={() => setRequestPage(requestPage + 1)}
          />
        )}
    </View>
  );
}
