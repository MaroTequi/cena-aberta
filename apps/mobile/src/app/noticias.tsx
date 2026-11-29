import { Filter } from "../filter";
import { useCallback, useState } from "react";
import { Image, Linking, Pressable, Text, View } from "react-native";
import { newsFeed, dateFormat, topics } from "../news";
import {
  Screen,
  Heading,
  Label,
  Copy,
  Pending,
  Action,
  useLoad,
  paper,
} from "../ui";

export default function Noticias() {
  const [topic, setTopic] = useState<(typeof topics)[number]["slug"]>();
  const load = useLoad(useCallback(() => newsFeed(topic), [topic]));
  const [openError, setOpenError] = useState(false);
  async function open(link: string) {
    try {
      await Linking.openURL(link);
      setOpenError(false);
    } catch {
      setOpenError(true);
    }
  }
  return (
    <Screen scrollsChildToFocus={false}>
      <Heading>Notícias</Heading>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        <Filter
          label="Todas"
          active={!topic}
          onPress={() => setTopic(undefined)}
        />
        {topics.map((t) => (
          <Filter
            key={t.slug}
            label={t.topic}
            active={t.slug === topic}
            onPress={() => setTopic(t.slug)}
          />
        ))}
      </View>
      {openError && <Copy>Não foi possível abrir a matéria.</Copy>}
      {!load.data ? (
        <Pending {...load} />
      ) : (
        <>
          {load.data.failed.length > 0 && (
            <>
              <Copy>Algumas fontes estão indisponíveis.</Copy>
              <Action title="Atualizar notícias" onPress={load.retry} />
            </>
          )}
          {!load.data.items.length && (
            <Copy>Nenhuma notícia disponível agora.</Copy>
          )}
          {load.data.items.map((item) => (
            <Pressable
              key={item.link}
              accessibilityRole="link"
              onPress={() => open(item.link)}
              style={{ flexDirection: "row", gap: 12, paddingVertical: 8 }}
            >
              {item.image && (
                <Image
                  source={{ uri: item.image }}
                  style={{ width: 84, height: 80, borderRadius: 8 }}
                />
              )}
              <View style={{ flex: 1, gap: 4 }}>
                <Label>{item.source.topic}</Label>
                <Text style={{ color: paper, fontWeight: "700", fontSize: 17 }}>
                  {item.title}
                </Text>
                <Copy>
                  {item.source.name} · {dateFormat.format(item.date)}
                </Copy>
              </View>
            </Pressable>
          ))}
        </>
      )}
    </Screen>
  );
}
