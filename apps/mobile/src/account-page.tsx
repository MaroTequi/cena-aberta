import { embeddedHeaderScript, type AccountPageProps } from "./embedded-header";
import { useHolidayWebView } from "./holiday-webview";
import { useState } from "react";
import { Linking } from "react-native";
import { WebView } from "react-native-webview";
import { Action, Copy, Screen } from "./ui";
import { origin } from "./data";
export function AccountPage({ uri, title }: AccountPageProps) {
  const { ref, script } = useHolidayWebView();
  const [error, setError] = useState(false);
  if (error)
    return (
      <Screen>
        <Copy>Não foi possível abrir {title}.</Copy>
        <Action title="Tentar novamente" onPress={() => setError(false)} />
      </Screen>
    );
  return (
    <WebView<unknown>
      ref={ref}
      injectedJavaScriptBeforeContentLoaded={embeddedHeaderScript}
      injectedJavaScript={script + embeddedHeaderScript}
      onMessage={() => {}}
      source={{ uri }}
      accessibilityLabel={title}
      sharedCookiesEnabled
      startInLoadingState
      setSupportMultipleWindows={false}
      onShouldStartLoadWithRequest={({ url }) => {
        if (url === "about:blank" || url.startsWith(origin + "/")) return true;
        if (
          url.startsWith("https://www.themoviedb.org/") ||
          url.startsWith("https://www.justwatch.com/")
        ) {
          void Linking.openURL(url).catch(() => {});
        }
        return false;
      }}
      onError={() => setError(true)}
    />
  );
}
