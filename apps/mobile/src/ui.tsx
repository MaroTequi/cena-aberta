import { useHoliday } from "./holiday";
import React, { createContext, useContext, useEffect, useState } from "react";
import {
  Image,
  type ImageSourcePropType,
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
export function Heading({ children }: React.PropsWithChildren) {
  return (
    <Text
      accessibilityRole="header"
      style={{ fontSize: 34, fontWeight: "800", color: paper }}
    >
      {children}
    </Text>
  );
}
export function Copy({ children }: React.PropsWithChildren) {
  return (
    <Text style={{ color: "#c7c9d0", fontSize: 16, lineHeight: 24 }}>
      {children}
    </Text>
  );
}
export function Label({ children }: React.PropsWithChildren) {
  return (
    <Text
      style={{ color: gold, fontWeight: "700", letterSpacing: 2, fontSize: 12 }}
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
  return (
    <View style={{ gap: 12 }}>
      <Copy>{error || "Carregando…"}</Copy>
      {error && <Action title="Tentar novamente" onPress={retry} />}
    </View>
  );
}
