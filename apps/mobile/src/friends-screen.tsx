import { useCallback, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Stack } from "expo-router";
import { AccountPage } from "./account-page";
import { Avatar } from "./profile";
import { useHoliday } from "./holiday";
import {
  blockedPage,
  setPersonBlocked,
  changeFriend,
  friendsPage,
  origin,
  searchFriends,
  type Person,
} from "./data";
import {
  Action,
  Copy,
  Field,
  Heading,
  Label,
  Pending,
  Screen,
  useLoad,
} from "./ui";

export function FriendsScreen() {
  const { colors } = useHoliday();
  const [blockedOffset, setBlockedOffset] = useState(0);
  const blocked = useLoad(
    useCallback(() => blockedPage(blockedOffset), [blockedOffset]),
  );
  const [menu, setMenu] = useState<{
    key: string;
    confirm?: "remove" | "block";
  } | null>(null);
  const [text, setText] = useState("");
  const [query, search] = useState("");
  const [offset, setOffset] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [person, open] = useState<Person | null>(null);
  const list = useLoad(useCallback(() => friendsPage(offset), [offset]));
  const results = useLoad(
    useCallback(() => searchFriends(query), [query]),
    !!query,
  );
  async function mutate(operation: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await operation();
      setMenu(null);
      setBlockedOffset(0);
      blocked.retry();
      setOffset(0);
      list.retry();
      results.retry();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  function card(p: Person, section: string) {
    const key = section + ":" + p.username;
    const current = menu?.key === key ? menu : null;
    const update = (action: Parameters<typeof changeFriend>[1]) =>
      mutate(() => changeFriend(p, action));
    return (
      <View key={key} style={{ gap: 6 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: colors.panel,
            borderRadius: 12,
          }}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={p.name + ", @" + p.username}
            onPress={() => open(p)}
            style={{
              flex: 1,
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              padding: 10,
            }}
          >
            <Avatar profile={p} size={40} />
            <View style={{ flex: 1 }}>
              <Text
                numberOfLines={1}
                style={{ color: "#f5f1e8", fontWeight: "700" }}
              >
                {p.name}
              </Text>
              <Text numberOfLines={1} style={{ color: "#c7c9d0" }}>
                @{p.username}
              </Text>
            </View>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={"Opções para " + p.name}
            accessibilityState={{ expanded: !!current }}
            disabled={busy}
            onPress={() => setMenu(current ? null : { key })}
            style={{
              width: 48,
              minHeight: 48,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 23, color: colors.accent }}>⋯</Text>
          </Pressable>
        </View>
        {current &&
          (current.confirm ? (
            <>
              <Copy>
                {current.confirm === "block"
                  ? "Bloquear @" +
                    p.username +
                    "? A amizade ou pedido será removido e novos pedidos serão impedidos."
                  : "Remover a amizade com @" + p.username + "?"}
              </Copy>
              <Action
                title="Cancelar"
                disabled={busy}
                onPress={() => setMenu(null)}
              />
              <Action
                title={
                  current.confirm === "block"
                    ? "Confirmar bloqueio"
                    : "Confirmar remoção"
                }
                disabled={busy}
                onPress={() =>
                  void (current.confirm === "block"
                    ? mutate(() => setPersonBlocked(p.username, true))
                    : update("remove"))
                }
              />
            </>
          ) : (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {(["remove", "block"] as const)
                .filter(
                  (action) =>
                    action === "block" || p.relationship === "friends",
                )
                .map((action) => (
                  <Pressable
                    key={action}
                    accessibilityRole="button"
                    disabled={busy}
                    onPress={() => setMenu({ key, confirm: action })}
                    style={{
                      minHeight: 44,
                      paddingHorizontal: 12,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                      backgroundColor: colors.panel,
                      borderRadius: 10,
                    }}
                  >
                    <Text
                      accessible={false}
                      importantForAccessibility="no"
                      style={{ color: colors.accent, fontSize: 21 }}
                    >
                      {action === "remove" ? "−" : "⊘"}
                    </Text>
                    <Text style={{ color: "#f5f1e8" }}>
                      {action === "remove" ? "Remover" : "Bloquear"}
                    </Text>
                  </Pressable>
                ))}
            </View>
          ))}
        {p.relationship === "none" && (
          <Action
            title="Adicionar amigo"
            disabled={busy}
            onPress={() => void update("invite")}
          />
        )}
        {p.relationship === "incoming" && (
          <>
            <Action
              title="Aceitar"
              disabled={busy}
              onPress={() => void update("accept")}
            />
            <Action
              title="Recusar"
              disabled={busy}
              onPress={() => void update("decline")}
            />
          </>
        )}
        {p.relationship === "outgoing" && (
          <Action
            title="Cancelar pedido"
            disabled={busy}
            onPress={() => void update("cancel")}
          />
        )}
      </View>
    );
  }
  if (person)
    return (
      <>
        <Action title="Voltar aos amigos" onPress={() => open(null)} />
        <AccountPage
          title={person.name}
          uri={origin + "/?usuario=" + encodeURIComponent(person.username)}
        />
      </>
    );
  return (
    <Screen>
      <Stack.Screen options={{ headerTitle: "Amigos" }} />
      <Heading>Amigos</Heading>
      <Field
        placeholder="Nome ou usuário"
        accessibilityLabel="Buscar pessoas"
        maxLength={80}
        value={text}
        onChangeText={setText}
      />
      <Action
        title="Buscar"
        disabled={text.trim().length < 2}
        onPress={() => search(text.trim())}
      />
      {!!query && (
        <>
          <Label>Resultados para {query}</Label>
          {!results.data ? (
            <Pending {...results} />
          ) : results.data.length ? (
            results.data.map((p) => card(p, "search"))
          ) : (
            <Copy>Nenhuma pessoa encontrada.</Copy>
          )}
          <Action
            title="Fechar busca"
            onPress={() => {
              search("");
              setText("");
            }}
          />
        </>
      )}
      {!!error && <Copy>{error}</Copy>}
      {!list.data ? (
        <Pending {...list} />
      ) : (
        <>
          {(
            [
              ["friends", "Meus amigos"],
              ["incoming", "Pedidos recebidos"],
              ["outgoing", "Pedidos enviados"],
            ] as const
          ).map(([kind, label]) => {
            const people = list.data!.items.filter(
              (p) => p.relationship === kind,
            );
            return (
              <View key={kind} style={{ gap: 8 }}>
                <Label>{label}</Label>
                {people.length ? (
                  people.map((p) => card(p, kind))
                ) : (
                  <Copy>Nenhum nesta página.</Copy>
                )}
              </View>
            );
          })}
          {offset > 0 && (
            <Action
              title="Página anterior"
              onPress={() => setOffset(offset - 50)}
            />
          )}
          {list.data.hasMore && (
            <Action
              title="Próxima página"
              onPress={() => setOffset(offset + list.data!.items.length)}
            />
          )}
        </>
      )}
      <View style={{ gap: 8 }}>
        <Label>Pessoas bloqueadas</Label>
        {!blocked.data ? (
          <Pending {...blocked} />
        ) : (
          <>
            {!blocked.data.items.length && (
              <Copy>Nenhuma pessoa bloqueada nesta página.</Copy>
            )}
            {blocked.data.items.map((p) => (
              <View
                key={p.username}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                  backgroundColor: colors.panel,
                  padding: 10,
                  borderRadius: 12,
                }}
              >
                <Avatar profile={p} size={40} />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: "#f5f1e8", fontWeight: "700" }}>
                    {p.name}
                  </Text>
                  <Text style={{ color: "#c7c9d0" }}>@{p.username}</Text>
                </View>
                <Action
                  title="Desbloquear"
                  disabled={busy}
                  onPress={() =>
                    void mutate(() => setPersonBlocked(p.username, false))
                  }
                />
              </View>
            ))}
            {blockedOffset > 0 && (
              <Action
                title="Bloqueados anteriores"
                onPress={() => setBlockedOffset(blockedOffset - 50)}
              />
            )}
            {blocked.data.hasMore && (
              <Action
                title="Mais bloqueados"
                onPress={() => setBlockedOffset(blockedOffset + 50)}
              />
            )}
          </>
        )}
      </View>
    </Screen>
  );
}
