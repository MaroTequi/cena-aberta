import {
  hideEmbeddedHeader as hideHeader,
  type AccountPageProps,
} from "./embedded-header";
import { useHolidayFrame } from "./holiday-frame.web";
export function AccountPage({ uri, title }: AccountPageProps) {
  const { ref, apply } = useHolidayFrame();
  return (
    <iframe
      ref={ref}
      onLoad={() => {
        apply();
        const doc = ref.current?.contentDocument;
        if (doc) hideHeader(doc);
      }}
      src={uri}
      title={title}
      style={{ flex: 1, width: "100%", border: 0 }}
    />
  );
}
