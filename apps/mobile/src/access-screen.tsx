import { useEffect, useRef, useState, type PropsWithChildren } from "react";
import {
  ImageBackground,
  Keyboard,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { useHoliday } from "./holiday";

export function AccessScreen({ children }: PropsWithChildren) {
  const { colors, enabled } = useHoliday();
  const viewport = useRef<React.ComponentRef<typeof View>>(null);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const offset = useRef(0);
  const [inset, setInset] = useState(0);
  function fitKeyboard() {
    if (Platform.OS !== "android") return;
    const keyboard = Keyboard.metrics();
    if (!keyboard) {
      setInset(0);
      return;
    }
    viewport.current?.measureInWindow((_x, y, _w, h) => {
      if (Keyboard.isVisible()) setInset(Math.max(0, y + h - keyboard.screenY));
    });
  }
  function revealField() {
    const keyboard = Keyboard.metrics();
    if (!keyboard || Platform.OS !== "android") return;
    TextInput.State.currentlyFocusedInput()?.measureInWindow((_x, y, _w, h) => {
      const overlap = y + h + 16 - keyboard.screenY;
      if (overlap > 0 && Keyboard.isVisible())
        scroll.current?.scrollTo({
          y: offset.current + overlap,
          animated: false,
        });
    });
  }
  useEffect(() => {
    const show = Keyboard.addListener("keyboardDidShow", () => {
      fitKeyboard();
      revealField();
    });
    const hide = Keyboard.addListener("keyboardDidHide", () => setInset(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return (
    <ImageBackground
      source={require("../assets/cinema-access.jpg")}
      resizeMode="cover"
      style={[styles.screen, { backgroundColor: colors.bg }]}
    >
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: enabled
              ? "rgba(6, 21, 17, 0.40)"
              : "rgba(10, 12, 19, 0.42)",
          },
        ]}
      />
      <View
        ref={viewport}
        collapsable={false}
        onLayout={fitKeyboard}
        style={{ flex: 1, paddingBottom: inset }}
      >
        <ScrollView
          ref={scroll}
          scrollsChildToFocus
          automaticallyAdjustKeyboardInsets
          onLayout={revealField}
          onScroll={(e) => {
            offset.current = e.nativeEvent.contentOffset.y;
          }}
          scrollEventThrottle={16}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}
        >
          {children}
        </ScrollView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    gap: 16,
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 48,
  },
});
