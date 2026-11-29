import { HolidayOption } from "../holiday";
import { Stack, useLocalSearchParams } from "expo-router";
import { AccountPage } from "../account-page";
import { origin } from "../data";
import { Copy, Screen } from "../ui";
const pages = new Map([
  ["Coleções", "/colecoes"],
  ["Estatísticas", "/estatisticas"],
  ["Configurações", "/conta/configuracoes"],
]);
export default function Page() {
  const { page } = useLocalSearchParams<{ page: string }>(),
    path = pages.get(page);
  if (!path || !origin)
    return (
      <Screen>
        <Copy>Página indisponível.</Copy>
      </Screen>
    );
  return (
    <>
      <Stack.Screen options={{ headerTitle: page }} />
      {page === "Configurações" && <HolidayOption />}
      <AccountPage key={path} uri={origin + path} title={page} />
    </>
  );
}
