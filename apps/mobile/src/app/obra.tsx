import { router, useLocalSearchParams } from "expo-router";
import { Poster } from "../poster";
import { useCallback } from "react";
import { detail } from "../data";
import { Screen, Heading, Label, Copy, Action, useLoad, Pending } from "../ui";
export default function Obra() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const load = useLoad(useCallback(() => detail(id), [id]));
  const title = load.data;
  return (
    <Screen>
      {title ? (
        <>
          <Label>
            {title.anime ? "ANIME" : title.format === "tv" ? "SÉRIE" : "FILME"}{" "}
            · {title.year}
          </Label>
          <Poster title={title} large />
          <Heading>{title.name}</Heading>
          <Copy>{title.summary}</Copy>
          {title.format === "tv" && (
            <Action
              title="Ver temporadas"
              onPress={() =>
                router.push({
                  pathname: "/temporadas",
                  params: { id, name: title.name },
                })
              }
            />
          )}
        </>
      ) : (
        <Pending {...load} />
      )}
    </Screen>
  );
}
