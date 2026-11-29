import { router } from "expo-router";
import { useState } from "react";
import { Avatar, useProfile } from "../profile";
import { ProfileDetails, updateProfile } from "../data";
import { Action, Copy, Field, Heading, Label, Pending, Screen } from "../ui";

function Editor({
  initial,
  onClose,
}: {
  initial: ProfileDetails;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(initial),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function save() {
    setBusy(true);
    try {
      await updateProfile({
        name: draft.name.trim(),
        username: draft.username.trim(),
        bio: draft.bio ?? "",
      });
      onClose();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Label>Nome</Label>
      <Field
        accessibilityLabel="Nome"
        maxLength={80}
        value={draft.name}
        onChangeText={(name) => setDraft({ ...draft, name })}
      />
      <Label>Nome de usuário</Label>
      <Field
        accessibilityLabel="Nome de usuário"
        maxLength={32}
        value={draft.username}
        onChangeText={(username) => setDraft({ ...draft, username })}
      />
      <Label>Biografia</Label>
      <Field
        accessibilityLabel="Biografia"
        maxLength={300}
        multiline
        value={draft.bio ?? ""}
        onChangeText={(bio) => setDraft({ ...draft, bio })}
      />
      {error && <Copy>{error}</Copy>}
      <Action
        title="Salvar perfil"
        disabled={busy || !draft.name.trim() || !draft.username.trim()}
        onPress={save}
      />
      <Action title="Cancelar" disabled={busy} onPress={onClose} />
    </>
  );
}
export default function Perfil() {
  const load = useProfile(),
    [editing, setEditing] = useState(false);
  return (
    <Screen>
      <Heading>Meu perfil</Heading>
      {!load.data ? (
        <Pending {...load} />
      ) : editing ? (
        <Editor
          initial={load.data}
          onClose={() => {
            setEditing(false);
            load.retry();
          }}
        />
      ) : (
        <>
          <Avatar profile={load.data} size={64} />
          <Label>{load.data.name}</Label>
          <Copy>@{load.data.username}</Copy>
          {!!load.data.bio && <Copy>{load.data.bio}</Copy>}
          <Action
            title="Vou ver"
            onPress={() =>
              router.push({
                pathname: "/biblioteca",
                params: { section: "watchlist" },
              })
            }
          />
          <Action
            title="Já vistos"
            onPress={() =>
              router.push({
                pathname: "/biblioteca",
                params: { section: "watched" },
              })
            }
          />
          <Action title="Editar perfil" onPress={() => setEditing(true)} />
        </>
      )}
    </Screen>
  );
}
