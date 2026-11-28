import { useHolidayWebView } from "./holiday-webview";
import { useState } from "react";
import { WebView } from "react-native-webview";
import { Action, Copy, Screen } from "./ui";
import { origin } from "./data";
export function AccountPage({ uri, title }: { uri: string; title: string }) {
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
      injectedJavaScript={script}
      onMessage={() => {}}
      source={{ uri }}
      accessibilityLabel={title}
      sharedCookiesEnabled
      startInLoadingState
      setSupportMultipleWindows={false}
      onShouldStartLoadWithRequest={({ url }) =>
        url === "about:blank" || url.startsWith(origin + "/")
      }
      onError={() => setError(true)}
    />
  );
}

