import { CatalogSwiper } from "../catalog-swiper";
import { useIsFocused } from "expo-router";

import { useEffect, useState } from "react";
import { Filter } from "../filter";
import { Keyboard, View } from "react-native";
import { type CatalogType } from "../data";

import { Screen, Heading, Field } from "../ui";
const types = {
  all: "Todos",
  movie: "Filmes",
  tv: "Séries",
  anime: "Animes",
} as const;
const genres: Record<number, string> = {
  28: "Ação",
  12: "Aventura",
  16: "Animação",
  35: "Comédia",
  80: "Crime",
  99: "Documentário",
  18: "Drama",
  10751: "Família",
  14: "Fantasia",
  36: "História",
  27: "Terror",
  10402: "Música",
  9648: "Mistério",
  10749: "Romance",
  878: "Ficção científica",
  10770: "Cinema TV",
  53: "Thriller",
  10752: "Guerra",
  37: "Faroeste",
};
const genreOptions = Object.entries(genres).sort((a, b) =>
  a[1].localeCompare(b[1], "pt-BR"),
);
const row = { flexDirection: "row", flexWrap: "wrap", gap: 8 } as const;
export default function Explorar() {
  const [text, setText] = useState(""),
    [query, setQuery] = useState(""),
    [type, setType] = useState<CatalogType>("all"),
    [genre, setGenre] = useState(0),
    [streaming, setStreaming] = useState(false),
    [open, setOpen] = useState<"type" | "genre" | null>(null);
  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(text.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [text]);
  const focused = useIsFocused();
  return (
    <Screen scrollsChildToFocus={false}>
      <Heading>Explorar</Heading>
      <Field
        accessibilityLabel="Buscar obras"
        placeholder="Buscar por título"
        maxLength={100}
        returnKeyType="search"
        value={text}
        onChangeText={setText}
        onSubmitEditing={() => {
          setQuery(text.trim());
          Keyboard.dismiss();
        }}
      />
      <View style={row}>
        <Filter
          label={type === "all" ? "Tipo · Todos" : types[type]}
          active={type !== "all"}
          expanded={open === "type"}
          onPress={() => {
            Keyboard.dismiss();
            setOpen(open === "type" ? null : "type");
          }}
        />
        <Filter
          label="Meus Streamings"
          active={streaming}
          onPress={() => {
            Keyboard.dismiss();
            setStreaming(!streaming);
          }}
        />
        <Filter
          label={genre ? "Gênero · " + genres[genre] : "Gênero"}
          active={!!genre}
          expanded={open === "genre"}
          onPress={() => {
            Keyboard.dismiss();
            setOpen(open === "genre" ? null : "genre");
          }}
        />
      </View>
      {open === "type" && (
        <View style={row}>
          {(Object.keys(types) as CatalogType[]).map((key) => (
            <Filter
              key={key}
              label={types[key]}
              active={type === key}
              onPress={() => {
                Keyboard.dismiss();
                setType(key);
                setOpen(null);
              }}
            />
          ))}
        </View>
      )}
      {open === "genre" && (
        <View style={row}>
          {[["0", "Todos os gêneros"], ...genreOptions].map(([id, name]) => (
            <Filter
              key={id}
              label={name}
              active={genre === Number(id)}
              onPress={() => {
                setGenre(Number(id));
                setOpen(null);
              }}
            />
          ))}
        </View>
      )}
      {(!streaming || focused) && (
        <CatalogSwiper
          key={JSON.stringify([query, type, genre, streaming])}
          query={query}
          type={type}
          genre={genre}
          streaming={streaming}
        />
      )}
    </Screen>
  );
}
