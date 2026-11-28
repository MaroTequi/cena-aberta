import { useState } from "react";
import { Action, Copy } from "./ui";
export function ReviewText({
  text,
  spoiler,
}: {
  text: string;
  spoiler: boolean;
}) {
  const [revealed, setRevealed] = useState(false);
  return spoiler && !revealed ? (
    <Action title="Revelar spoiler" onPress={() => setRevealed(true)} />
  ) : (
    <Copy>{text}</Copy>
  );
}
