import Storage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type PropsWithChildren,
} from "react";
import { Switch, Text, View, useWindowDimensions } from "react-native";

const ordinary = {
  bg: "#12151c",
  header: "#191e28",
  panel: "#222733",
  border: "#454955",
  pressed: "#373138",
  accent: "#ffca77",
};
const christmas = {
  bg: "#101b19",
  header: "#142b25",
  panel: "#1c2b29",
  border: "#506957",
  pressed: "#304c40",
  accent: "#f5cf83",
};
const key = "cena-christmas";
const Holiday = createContext({
  enabled: true,
  colors: christmas,
  setEnabled: (_enabled: boolean) => {},
});
export const useHoliday = () => useContext(Holiday);
export function HolidayProvider({ children }: PropsWithChildren) {
  const [enabled, change] = useState<boolean | null>(null);
  useEffect(() => {
    let active = true;
    Storage.getItem(key).then(
      (value) => {
        if (active) change(value !== "off");
      },
      () => {
        if (active) change(true);
      },
    );
    return () => {
      active = false;
    };
  }, []);
  if (enabled === null) return null;
  function setEnabled(value: boolean) {
    change(value);
    void Storage.setItem(key, value ? "on" : "off").catch(() => {});
  }
  return (
    <Holiday.Provider
      value={{ enabled, colors: enabled ? christmas : ordinary, setEnabled }}
    >
      {children}
    </Holiday.Provider>
  );
}
const bulbs = ["#ee7b74", "#f8cd78", "#8cc9a1"];
export function Lights() {
  const { enabled, colors } = useHoliday(),
    { width } = useWindowDimensions();
  if (!enabled) return null;
  return (
    <View
      pointerEvents="none"
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        height: 12,
        overflow: "hidden",
        backgroundColor: colors.header,
        flexDirection: "row",
      }}
    >
      {Array.from({ length: Math.ceil(width / 90) }, (_, i) => (
        <View key={i} style={{ width: 90, height: 12, alignItems: "center" }}>
          <View
            style={{
              position: "absolute",
              top: -9,
              width: 91,
              height: 16,
              borderRadius: "50%",
              borderBottomWidth: 1,
              borderColor: "#849a76",
            }}
          />
          <View
            style={{
              width: "100%",
              flexDirection: "row",
              justifyContent: "space-around",
            }}
          >
            {bulbs.map((color, j) => (
              <View
                key={color}
                style={{
                  width: 4,
                  height: 6,
                  marginTop: j === 1 ? 6 : 4,
                  borderRadius: 3,
                  backgroundColor: color,
                }}
              />
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}
export function HolidayOption() {
  const { enabled, setEnabled, colors } = useHoliday();
  return (
    <View
      style={{
        backgroundColor: colors.panel,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 18,
        paddingVertical: 6,
      }}
    >
      <Text style={{ color: "#f5f1e8", fontSize: 16 }}>
        🎄 Decoração de Natal
      </Text>
      <Switch
        accessibilityLabel="Decoração de Natal"
        value={enabled}
        onValueChange={setEnabled}
        trackColor={{ true: "#508469" }}
      />
    </View>
  );
}
export function holidayScript(enabled: boolean) {
  return (
    'document.documentElement.dataset.christmas="' +
    (enabled ? "on" : "off") +
    '";true;'
  );
}
