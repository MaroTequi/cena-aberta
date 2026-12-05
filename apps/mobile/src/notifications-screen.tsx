import { router, Stack, useIsFocused } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { origin, request } from "./data";
import { Action, Copy, Heading, Pending, Screen, useLoad } from "./ui";

const messages = {
  friendAccepted: "Aceitou sua solicitação de amizade.",
  friendDeclined: "Recusou sua solicitação de amizade.",
  closedByHost: "O anfitrião desfez a sala.",
  closedByLeave: "A sala foi desfeita porque restaria apenas um participante.",
  expired: "O prazo da sala terminou.",
};
type Notice = { kind: keyof typeof messages | "recommendation" | "friend" | "room"; id?: string; target: string; label: string; sender: string };
async function inbox(): Promise<{items: Notice[]; total: number}> {
  return (await request("/api/v1/notifications", {cache:"no-store"})).json();
}
export function NotificationsScreen() {
  const load = useLoad(inbox, useIsFocused());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function read(item: Notice, open = false) {
    if (busy) return;
    setBusy(true);
    setError("");
    const id = encodeURIComponent(item.id ?? "");
    const path = item.kind === "recommendation" ? "recommendations/" + id :
      item.kind === "friendAccepted" || item.kind === "friendDeclined" ? "notifications/friends/" + id :
      "notifications/rooms/" + encodeURIComponent(item.target);
    try {
      await request("/api/v1/" + path + "/read", {method:"PUT", headers:{Origin:origin!}});
      load.retry();
      if (open) router.push({pathname:"/obra",params:{id:item.target}});
    } catch { setError("Não foi possível marcar o aviso como lido. Tente novamente."); }
    finally { setBusy(false); }
  }
  return <Screen><Stack.Screen options={{headerTitle:"Notificações", headerRight:() => null}}/>
    <Heading>Notificações</Heading>
    {!load.data ? <Pending {...load}/> : !load.data.items.length ? <Copy>Nenhuma notificação pendente.</Copy> :
      load.data.items.map(item => <View key={[item.kind,item.target,item.id].join(":")} style={{gap:8}}>
        <Copy>{item.label}</Copy>
        {item.kind === "friend" || item.kind === "room" ?
          <Action title={item.kind === "friend" ? "Abrir solicitação de amizade" : "Abrir convite de " + item.sender}
            onPress={() => router.push({pathname:"/pagina-conta",params:{page:item.kind === "friend" ? "Solicitação" : "Convite",target:item.target}})}/> :
          <><Copy>{item.kind === "recommendation" ? "Recomendado por " + item.sender : messages[item.kind]}</Copy>
            {item.kind === "recommendation" && <Action disabled={busy} title="Abrir obra" onPress={() => read(item,true)}/>}
            <Action disabled={busy} title="Marcar como lido" onPress={() => read(item)}/></>}
      </View>)}
    {!!error && <Copy>{error}</Copy>}
  </Screen>;
}
