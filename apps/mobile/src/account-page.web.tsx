import { useHolidayFrame } from "./holiday-frame.web";
export function AccountPage({ uri, title }: { uri: string; title: string }) {
  const { ref, apply } = useHolidayFrame();
  return (
    <iframe
      ref={ref}
      onLoad={apply}
      src={uri}
      title={title}
      style={{ flex: 1, width: "100%", border: 0 }}
    />
  );
}
