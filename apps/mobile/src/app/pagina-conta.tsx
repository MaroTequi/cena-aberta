import { NotificationsScreen } from "../notifications-screen";
import { FriendsScreen } from "../friends-screen";
import { HolidayOption } from "../holiday";
import { Stack, useIsFocused, useLocalSearchParams } from "expo-router";
import { AccountPage } from "../account-page";
import { feedbackAccess, origin } from "../data";
import { Copy, Pending, Screen, useLoad } from "../ui";
const pages = new Map([
  ["Coleções", "/colecoes"],
  ["Estatísticas", "/estatisticas"],
  ["Configurações", "/conta/configuracoes"],
  ["Enviar feedback", "/creditos"],
  ["Painel ADM de feedback", "/admin/feedback"],
]);
export default function Page() {
  const { page, target } = useLocalSearchParams<{ page: string; target?: string }>();
  const focused = useIsFocused();
  const path = target && page === "Convite" ? "/salas?sala="+encodeURIComponent(target) : target && page === "Solicitação" ? "/?usuario="+encodeURIComponent(target) : pages.get(page);
  const feedbackOnly = page === "Enviar feedback";
  const adminOnly = page === "Painel ADM de feedback";
  const needsAccess = feedbackOnly || adminOnly;
  const access = useLoad(feedbackAccess, needsAccess && focused);
  if (page === "Notificações") return <NotificationsScreen />;
  if (page === "Amigos") return <FriendsScreen />;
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
      {needsAccess && !access.data ? (
        <Screen><Pending {...access} /></Screen>
      ) : adminOnly && access.data?.admin !== true ? (
        <Screen><Copy>Esta página é exclusiva de administradores.</Copy></Screen>
      ) : (
        <AccountPage key={path} uri={origin + path} title={page} feedbackOnly={feedbackOnly} />
      )}
    </>
  );
}
