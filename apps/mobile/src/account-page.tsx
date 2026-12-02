import { embeddedHeaderScript, type AccountPageProps } from "./embedded-header";
import { useHolidayWebView } from "./holiday-webview";
import { useState } from "react";
import { router } from "expo-router";
import { Linking, Platform, StyleSheet, View } from "react-native";
import { WebView } from "react-native-webview";
import { Action, Copy, LoadingScreen, Screen } from "./ui";
import { origin } from "./data";
import { useHoliday } from "./holiday";
export function AccountPage({ uri, title, feedbackOnly }: AccountPageProps) {
  const { ref, script } = useHolidayWebView();
  const { colors } = useHoliday();
  const [error, setError] = useState(false);
  const isWork = uri.startsWith(origin + "/obra/");
  const openCatalog = () => router.replace("/explorar");
  if (error)
    return (
      <Screen>
        <Copy>{isWork ? "Não foi possível carregar esta obra. Confira sua conexão e tente novamente." : "Não foi possível abrir " + title + "."}</Copy>
        <Action title="Tentar novamente" onPress={() => setError(false)} />
        {isWork && <Action title="Voltar ao Explorar" onPress={openCatalog} />}
      </Screen>
    );
  return (
    <WebView<unknown>
      ref={ref}
      injectedJavaScriptBeforeContentLoaded={embeddedHeaderScript(feedbackOnly)}
      injectedJavaScript={script + embeddedHeaderScript(feedbackOnly, feedbackOnly)}
      onMessage={() => {}}
      source={{ uri }}
      accessibilityLabel={title}
      sharedCookiesEnabled
      style={{ backgroundColor: colors.bg }}
      containerStyle={{ backgroundColor: colors.bg }}
      startInLoadingState
      renderLoading={() => (
        <View style={StyleSheet.absoluteFill}>
          <LoadingScreen full title={title} />
        </View>
      )}
      setSupportMultipleWindows={false}
      onShouldStartLoadWithRequest={({ url }) => {
        if (isWork && [origin, origin + "/", origin + "/explorar"].includes(url)) {
          openCatalog();
          return false;
        }
        if (url === "about:blank" || url.startsWith(origin + "/")) return true;
        if (
          url.startsWith("https://www.themoviedb.org/") ||
          url.startsWith("https://www.justwatch.com/")
        ) {
          void Linking.openURL(url).catch(() => {});
        }
        return false;
      }}
      onNavigationStateChange={({ url }) => {
        if (isWork && [origin, origin + "/", origin + "/explorar"].includes(url)) openCatalog();
      }}
      onError={() => setError(true)}
      onHttpError={({ nativeEvent }) => {
        if (Platform.OS === "android" || nativeEvent.url === uri) setError(true);
      }}
    />
  );
}
