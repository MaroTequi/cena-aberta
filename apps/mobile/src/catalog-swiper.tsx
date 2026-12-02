import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { FlatList, Pressable, Text, View , AccessibilityInfo, Animated, Easing, ScrollView } from "react-native";
import { catalog, libraryPage, type LibrarySection, type CatalogType, type Title } from "./data";
import { useHoliday } from "./holiday";
import { Poster } from "./poster";
import { Copy, Action, paper } from "./ui";

const titleStyle = {
  color: paper,
  fontWeight: "700" as const,
  fontSize: 15,
  lineHeight: 20,
};
function SlidingTitle({
  name,
  active,
  reduceMotion,
}: {
  name: string;
  active: boolean;
  reduceMotion: boolean;
}) {
  const [width, setWidth] = useState(0),
    [textWidth, setTextWidth] = useState(0);
  const [translation] = useState(() => new Animated.Value(0));
  const overflow = Math.max(0, textWidth - width);
  useEffect(() => {
    translation.setValue(0);
    if (!active || reduceMotion || !width || overflow < 1) return;
    const move = (toValue: number) =>
      Animated.timing(translation, {
        toValue,
        duration: Math.max(1300, overflow * 42),
        delay: 1000,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
        isInteraction: false,
      });
    const animation = Animated.loop(
      Animated.sequence([move(-overflow), move(0)]),
    );
    animation.start();
    return () => animation.stop();
  }, [active, reduceMotion, width, overflow, translation]);
  if (reduceMotion) return <Text style={titleStyle}>{name}</Text>;
  return (
    <View
      style={{ overflow: "hidden" }}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      <ScrollView
        horizontal
        scrollEnabled={false}
        pointerEvents="none"
        showsHorizontalScrollIndicator={false}
        onContentSizeChange={(w) => setTextWidth(w)}
      >
        <Animated.Text
          numberOfLines={1}
          style={[titleStyle, { transform: [{ translateX: translation }] }]}
        >
          {name}
        </Animated.Text>
      </ScrollView>
    </View>
  );
}
type Props = {
  query: string;
  type: CatalogType;
  genre: number;
  streaming: boolean;
};
export function CatalogSwiper(props: Props | { section: LibrarySection; compact?: boolean }) {
  const perSlide = "compact" in props && props.compact ? 3 : 9;
  const section = "section" in props ? props.section : undefined;
  const { query, type, genre, streaming } = "query" in props ? props : { query: "", type: "all" as const, genre: 0, streaming: false };
  const { colors } = useHoliday();
  const [reduceMotion, setReduceMotion] = useState(true);
  useEffect(() => {
    let active = true;
    const sub = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReduceMotion,
    );
    AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        if (active) setReduceMotion(value);
      })
      .catch(() => {});
    return () => {
      active = false;
      sub.remove();
    };
  }, []);
  const [width, setWidth] = useState(0),
    [slide, setSlide] = useState(0),
    [furthestSlide, setFurthestSlide] = useState(0),
    [titles, setTitles] = useState<Pick<Title, "id" | "name" | "year" | "poster">[]>([]),
    [manualPage, setManualPage] = useState(1),
    [loadedPage, setLoadedPage] = useState(0),
    [more, setMore] = useState(true),
    [emptyBatch, setEmptyBatch] = useState(false),
    [noProviders, setNoProviders] = useState(false),
    [error, setError] = useState(""),
    [attempt, retry] = useState(0);
  const count = Math.ceil(titles.length / perSlide);
  const last = Math.max(0, count - 1);
  // Queue one API page per new slide and keep a neighbor ready at the loaded edge.
  const needsNeighbor = count > 0 && furthestSlide >= last && !emptyBatch;
  const targetPage = Math.max(manualPage, furthestSlide + 1, needsNeighbor ? loadedPage + 1 : loadedPage);
  const requestPage = more ? Math.min(loadedPage + 1, targetPage) : loadedPage;
  const list = useRef<FlatList<number>>(null);
  useEffect(() => {
    let current = true;
    const batch = section
      ? libraryPage(section, requestPage).then(result => ({ items: result.items, hasMore: requestPage < result.pages, noProviders: false }))
      : catalog(query, type, requestPage, genre, streaming);
    batch.then(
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
  }, [section, query, type, genre, streaming, requestPage, attempt]);
  const latestSlide = useRef(0);
  useEffect(() => {
    if (width)
      list.current?.scrollToOffset({
        offset: latestSlide.current * width,
        animated: false,
      });
  }, [width]);
  const dotCount = more ? 3 : Math.min(3, count);
  const activeDot = slide === 0 ? 0 : !more && slide === last ? dotCount - 1 : 1;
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
            if (latestSlide.current === index) return;
            latestSlide.current = index;
            setFurthestSlide(previous => Math.max(previous, index));
            setSlide(index);
          }}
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
                    style={({ pressed }) => ({
                      width: "32%",
                      padding: 4,
                      gap: 5,
                      borderRadius: 14,
                      borderWidth: 1,
                      borderColor: pressed ? colors.accent : colors.border,
                      backgroundColor: pressed ? colors.pressed : colors.panel,
                    })}
                    onPress={() =>
                      router.push({ pathname: "/obra", params: { id: t.id } })
                    }
                  >
                    <Poster title={t} />
                    <SlidingTitle
                      name={t.name}
                      active={slide === index}
                      reduceMotion={reduceMotion}
                    />
                    <Copy>{t.year}</Copy>
                  </Pressable>
                ))}
            </View>
          )}
        />
      )}
      {count > 0 && dotCount > 1 && (
        <View
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel="Página do catálogo"
          accessibilityValue={{ text: more ? `Página ${slide + 1}` : `Página ${slide + 1} de ${count}` }}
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
          style={{
            flexDirection: "row",
            justifyContent: "center",
            alignItems: "center",
            gap: 5,
            minHeight: 28,
          }}
        >
          {Array.from({ length: dotCount }, (_, i) => {
            return (
              <View
                key={i}
                style={{
                  width: i === activeDot ? 20 : 7,
                  height: 7,
                  borderRadius: 4,
                  backgroundColor:
                    i === activeDot ? colors.accent : colors.border,
                }}
              />
            );
          })}
        </View>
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
            onPress={() => setManualPage(requestPage + 1)}
          />
        )}
    </View>
  );
}
