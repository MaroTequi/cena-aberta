import { Pressable, Text, View } from "react-native";
import { useState } from "react";
import { ProfileHeader, useProfile } from "../profile";
import { ProfileDetails, registrationProviders, updateProfile } from "../data";
import {
  Action,
  Copy,
  Field,
  Heading,
  Label,
  Pending,
  Screen,
  useLoad,
} from "../ui";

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
  const creating = !initial.username;
  const options = useLoad(registrationProviders, creating);
  const [selected, select] = useState<number[]>([]);
  async function save() {
    setBusy(true);
    try {
      await updateProfile({
        name: draft.name.trim(),
        username: draft.username,
        ...(creating ? { providers: selected } : {}),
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
        autoCapitalize="none"
        autoCorrect={false}
        maxLength={32}
        value={draft.username}
        onChangeText={(username) => setDraft({ ...draft, username })}
      />
      <Copy>Use de 3 a 32 letras sem acento ou números, sem espaços.</Copy>
      <Label>Biografia</Label>
      <Field
        accessibilityLabel="Biografia"
        maxLength={300}
        multiline
        value={draft.bio ?? ""}
        onChangeText={(bio) => setDraft({ ...draft, bio })}
      />
      {creating && (
        <>
          <Label>Meus streamings (opcional)</Label>
          {!options.data ? (
            <Pending {...options} />
          ) : (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
              {options.data.map((p) => (
                <Pressable
                  key={p.id}
                  accessibilityRole="checkbox"
                  accessibilityState={{
                    checked: selected.includes(p.id),
                    disabled: busy,
                  }}
                  disabled={busy}
                  onPress={() =>
                    select((ids) =>
                      ids.includes(p.id)
                        ? ids.filter((id) => id !== p.id)
                        : [...ids, p.id],
                    )
                  }
                  style={{
                    minHeight: 44,
                    justifyContent: "center",
                    paddingHorizontal: 12,
                    borderRadius: 12,
                    backgroundColor: selected.includes(p.id)
                      ? "#ffca77"
                      : "#222733",
                  }}
                >
                  <Text
                    style={{
                      color: selected.includes(p.id) ? "#12151c" : "#f5f1e8",
                    }}
                  >
                    {p.name}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}
        </>
      )}
      {error && <Copy>{error}</Copy>}
      <Action
        icon={require("../../assets/profile-menu/check.png")}
        title="Salvar perfil"
        disabled={busy || !draft.name.trim() || !/^[A-Za-z0-9]{3,32}$/.test(draft.username)}
        onPress={save}
      />
      {!creating && (
        <Action
          icon={require("../../assets/profile-menu/cancel.png")}
          title="Cancelar"
          disabled={busy}
          onPress={onClose}
        />
      )}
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
      ) : editing || !load.data.username ? (
        <Editor
          initial={load.data}
          onClose={() => {
            setEditing(false);
            load.retry();
          }}
        />
      ) : (
        <>
          <ProfileHeader profile={load.data} />
          {!!load.data.bio && <Copy>{load.data.bio}</Copy>}
          <Action
            icon={require("../../assets/profile-menu/edit.png")}
            title="Editar perfil"
            onPress={() => setEditing(true)}
          />
        </>
      )}
    </Screen>
  );
}
