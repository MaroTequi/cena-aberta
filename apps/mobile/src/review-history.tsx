import { useHolidayWebView } from "./holiday-webview";
import { useHoliday } from "./holiday";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { WebView } from "react-native-webview";
import { router } from "expo-router";
import { origin } from "./data";
import { Action, Copy, Heading, LoadingScreen, Screen } from "./ui";
import { reviewSelector, reviewStyles } from "./review-document";

const url = origin + "/resenhas";
const prepare = `(function(){
 const section=${JSON.stringify(reviewSelector)};
 function sync(){
   if (!document.querySelector(section)) return false;
   const style=document.createElement("style"); style.textContent=${JSON.stringify(reviewStyles)};document.head.appendChild(style);
   window.ReactNativeWebView.postMessage("ready");return true;
 }
 if (!sync()){const observer=new MutationObserver(()=>{if(sync())observer.disconnect()});observer.observe(document.body,{childList:true,subtree:true});}
})();true;`;

export default function ReviewHistory() {
  const { ref, script } = useHolidayWebView();
  const { colors } = useHoliday();
  const [attempt, retry] = useState(0),
    [state, status] = useState<"loading" | "ready" | "error">("loading");
  useEffect(() => {
    if (state !== "loading") return;
    const t = setTimeout(() => status("error"), 45000);
    return () => clearTimeout(t);
  }, [state, attempt]);
  if (state === "error")
    return (
      <Screen>
        <Heading>Resenhas</Heading>
        <Copy>Não foi possível carregar o histórico.</Copy>
        <Action
          title="Tentar novamente"
          onPress={() => {
            status("loading");
            retry(attempt + 1);
          }}
        />
      </Screen>
    );
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <WebView<unknown>
        ref={ref}
        key={attempt}
        source={{ uri: url }}
        sharedCookiesEnabled
        setSupportMultipleWindows={false}
        style={{
          flex: 1,
          backgroundColor: colors.bg,
          opacity: state === "ready" ? 1 : 0,
        }}
        injectedJavaScript={script + prepare}
        onMessage={(e) => {
          if (e.nativeEvent.data === "ready") status("ready");
        }}
        onError={() => status("error")}
        onHttpError={(e) => {
          if (e.nativeEvent.url === url) status("error");
        }}
        onShouldStartLoadWithRequest={(req) => {
          if (req.url === url || req.url === "about:blank") return true;
          if (req.url.startsWith(origin + "/obra/")) {
            const id = new URL(req.url).pathname.split("/")[2];
            if (id)
              router.push({
                pathname: "/obra",
                params: { id: decodeURIComponent(id) },
              });
          }
          return false;
        }}
      />
      {state === "loading" && (
        <View style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}>
          <LoadingScreen full title="Resenhas" />
        </View>
      )}
    </View>
  );
}

