import { useIsFocused, useLocalSearchParams } from "expo-router";
import { CatalogSwiper } from "../catalog-swiper";
import { Heading, Screen } from "../ui";

export default function Biblioteca() {
  const { section } = useLocalSearchParams<{ section: string }>();
  const list = section === "watched" ? "watched" : "watchlist";
  const focused = useIsFocused();
  return (
    <Screen scrollsChildToFocus={false}>
      <Heading>{list === "watched" ? "Já vistos" : "Vou ver"}</Heading>
      {focused && <CatalogSwiper key={list} section={list} />}
    </Screen>
  );
}
