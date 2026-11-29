import { Pressable, Text } from "react-native";
import { useHoliday } from "./holiday";
import { paper } from "./ui";
export function Filter({
  label,
  active,
  onPress,
  expanded,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  expanded?: boolean;
}) {
  const { colors } = useHoliday();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active, expanded }}
      onPress={onPress}
      style={{
        minHeight: 44,
        paddingHorizontal: 12,
        justifyContent: "center",
        backgroundColor: active ? colors.accent : colors.panel,
        borderRadius: 12,
      }}
    >
      <Text style={{ color: active ? colors.bg : paper, fontWeight: "600" }}>
        {label}
      </Text>
    </Pressable>
  );
}
