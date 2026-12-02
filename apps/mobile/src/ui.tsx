import { useHoliday } from "./holiday";
import React, { createContext, useContext, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  type ImageSourcePropType,
  type TextProps,
  Pressable,
  ScrollView,
  Text,
  View,
  TextInput,
} from "react-native";
export const Account = createContext({
  real: false,
  setReal: (_value: boolean) => {},
});
export const useAccount = () => useContext(Account);
export const gold = "#ffca77",
  ink = "#12151c",
  paper = "#f5f1e8";
export function Screen({
  children,
  scrollsChildToFocus,
}: React.PropsWithChildren<{ scrollsChildToFocus?: boolean }>) {
  const { colors } = useHoliday();
  return (
    <ScrollView
      scrollsChildToFocus={scrollsChildToFocus}
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={{
        padding: 22,
        gap: 16,
        maxWidth: 680,
        width: "100%",
        alignSelf: "center",
        paddingBottom: 54,
      }}
    >
      {children}
    </ScrollView>
  );
}
export function Heading({ children, style }: Pick<TextProps, "children" | "style">) {
  return (
    <Text
      accessibilityRole="header"
      style={[{ fontSize: 34, fontWeight: "800", color: paper }, style]}
    >
      {children}
    </Text>
  );
}
export function Copy({ children, style }: Pick<TextProps, "children" | "style">) {
  return (
    <Text style={[{ color: "#c7c9d0", fontSize: 16, lineHeight: 24 }, style]}>
      {children}
    </Text>
  );
}
export function Label({ children, style }: Pick<TextProps, "children" | "style">) {
  return (
    <Text
      style={[{ color: gold, fontWeight: "700", letterSpacing: 2, fontSize: 12 }, style]}
    >
      {children}
    </Text>
  );
}
export function Action({
  title,
  onPress,
  disabled = false,
  icon,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  icon?: ImageSourcePropType;
}) {
  const { colors } = useHoliday();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        backgroundColor: pressed ? colors.pressed : colors.panel,
        borderColor: colors.border,
        borderWidth: 1,
        padding: 15,
        borderRadius: 12,
        ...(icon
          ? {
              flexDirection: "row" as const,
              alignItems: "center" as const,
              gap: 12,
            }
          : {}),
        opacity: disabled ? 0.5 : 1,
      })}
    >
      {icon && (
        <Image
          accessible={false}
          source={icon}
          style={{ width: 22, height: 22, tintColor: colors.accent }}
        />
      )}
      <Text
        style={{ color: paper, fontWeight: "700", fontSize: 17, flexShrink: 1 }}
      >
        {title}
      </Text>
    </Pressable>
  );
}
export function Field(props: React.ComponentProps<typeof TextInput>) {
  const { colors } = useHoliday();
  return (
    <TextInput
      autoCapitalize="none"
      placeholderTextColor="#a6a9b3"
      style={{
        backgroundColor: colors.panel,
        color: paper,
        padding: 14,
        borderRadius: 10,
      }}
      {...props}
    />
  );
}
export function useLoad<T>(get: () => Promise<T>, enabled = true) {
  const [attempt, retry] = useState(0),
    [state, set] = useState<{
      data?: T;
      error?: string;
      get?: typeof get;
      attempt?: number;
    }>({});
  useEffect(() => {
    let current = true;
    if (!enabled) return;
    get().then(
      (data) => {
        if (current) set({ data, get, attempt });
      },
      (e) => {
        if (current)
          set({ get, attempt, error: e.message || "Falha ao carregar." });
      },
    );
    return () => {
      current = false;
    };
  }, [get, attempt, enabled]);
  return {
    ...(state.get === get && state.attempt === attempt ? state : {}),
    retry: () => retry((n) => n + 1),
  };
}
export function Pending({
  error,
  retry,
}: {
  error?: string;
  retry: () => void;
}) {
  if (!error) return <LoadingScreen />;
  return (
    <View style={{ gap: 12 }}>
      <Copy>{error}</Copy>
      <Action title="Tentar novamente" onPress={retry} />
    </View>
  );
}

export function LoadingScreen({ title, full = false }: { title?: string; full?: boolean }) {
  const { colors } = useHoliday();
  return (
    <View
      accessibilityLiveRegion="polite"
      accessibilityState={{ busy: true }}
      style={{
        flex: full ? 1 : undefined,
        backgroundColor: colors.bg,
        justifyContent: full ? "center" : undefined,
        paddingHorizontal: full ? 22 : 0,
      }}
    >
      <View style={{
        width: "100%",
        maxWidth: 460,
        alignSelf: "center",
        gap: 16,
        padding: 20,
        borderRadius: 18,
        backgroundColor: colors.panel,
        borderWidth: 1,
        borderColor: colors.border,
      }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <ActivityIndicator accessible={false} color={colors.accent} />
          <Text style={{ color: paper, fontSize: 16, fontWeight: "700", flex: 1 }}>
            {title ? `Carregando · ${title}` : "Carregando…"}
          </Text>
        </View>
        <View accessible={false} style={{ gap: 8 }}>
          <View style={{ height: 8, width: "78%", borderRadius: 4, backgroundColor: colors.border }} />
          <View style={{ height: 8, width: "52%", borderRadius: 4, backgroundColor: colors.border }} />
        </View>
      </View>
    </View>
  );
}
