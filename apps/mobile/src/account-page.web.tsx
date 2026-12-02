import {
  hideEmbeddedHeader as hideHeader,
  type AccountPageProps,
} from "./embedded-header";
import { useHolidayFrame } from "./holiday-frame.web";
import { useState } from "react";
import { View } from "react-native";
import { LoadingScreen } from "./ui";
export function AccountPage({ uri, title, feedbackOnly }: AccountPageProps) {
  const { ref, apply } = useHolidayFrame();
  const [loadedUri, setLoadedUri] = useState<string>();
  const loading = loadedUri !== uri;
  return (
    <View style={{ flex: 1 }}>
      {loading && <LoadingScreen full title={title} />}
      <iframe
        ref={ref}
        onLoad={() => {
          apply();
          const doc = ref.current?.contentDocument;
          if (doc) hideHeader(doc, feedbackOnly);
          setLoadedUri(uri);
        }}
        src={uri}
        title={title}
        style={loading
          ? { position: "absolute", width: "100%", height: "100%", border: 0, visibility: "hidden" }
          : { flex: 1, width: "100%", border: 0 }}
      />
    </View>
  );
}
