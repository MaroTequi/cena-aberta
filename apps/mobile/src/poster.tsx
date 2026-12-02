import { useState } from "react";
import { Image, Text, View } from "react-native";
import type { Title } from "./data";
import { gold } from "./ui";
export function Poster({
  title,
  large = false,
}: {
  title: Pick<Title, "name" | "poster">;
  large?: boolean;
}) {
  const [failed, setFailed] = useState<string | null>(null);
  return (
    <View
      style={{
        width: large ? "60%" : "100%",
        maxWidth: large ? 260 : undefined,
        alignSelf: "center",
        aspectRatio: 2 / 3,
        borderRadius: 12,
        overflow: "hidden",
        backgroundColor: "#2a303e",
        justifyContent: "center",
      }}
    >
      {title.poster && failed !== title.poster ? (
        <Image
          source={{ uri: title.poster }}
          accessible={false}
          resizeMode="contain"
          onError={() => setFailed(title.poster)}
          style={{
            width: "100%",
            height: "100%",
          }}
        />
      ) : (
        <Text
          numberOfLines={3}
          style={{
            color: gold,
            fontSize: 18,
            paddingHorizontal: 6,
            textAlign: "center",
            fontWeight: "700",
          }}
        >
          {title.name}
        </Text>
      )}
    </View>
  );
}
