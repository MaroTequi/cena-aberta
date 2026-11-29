import { Pressable, Text, View } from "react-native";
import { useHoliday } from "./holiday";

export function Pagination({
  page,
  hasNext,
  onChange,
}: {
  page: number;
  hasNext: boolean;
  onChange: (page: number) => void;
}) {
  const { colors } = useHoliday();
  if (page <= 1 && !hasNext) return null;
  return (
    <View style={{ flexDirection: "row", justifyContent: "center", gap: 12 }}>
      {([-1, 1] as const).map((step) => {
        const previous = step === -1;
        if (previous ? page <= 1 : !hasNext) return null;
        return (
          <Pressable
            key={step}
            accessibilityRole="button"
            accessibilityLabel={previous ? "Página anterior" : "Próxima página"}
            onPress={() => onChange(page + step)}
            style={({ pressed }) => ({
              minWidth: 48,
              minHeight: 48,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 12,
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: pressed ? colors.pressed : colors.panel,
            })}
          >
            <Text style={{ color: colors.accent, fontSize: 24 }}>
              {previous ? "←" : "→"}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
