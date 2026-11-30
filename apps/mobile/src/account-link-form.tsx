import { router } from "expo-router";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { AccessScreen } from "./access-screen";
import { requestAccountLink } from "./data";
import { useHoliday } from "./holiday";
import { Copy, Field, Heading, ink, paper } from "./ui";

export function AccountLinkForm({ recovery = false }: { recovery?: boolean }) {
  const emailLabel = recovery ? "E-mail da conta" : "E-mail do convite";
  const { colors } = useHoliday();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState("");
  const submitting = useRef(false);
  const address = email.trim();
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address);
  const invalid = touched && !!address && !valid;

  async function submit() {
    if (submitting.current || !valid) return;
    submitting.current = true;
    Keyboard.dismiss();
    setBusy(true);
    setError("");
    try {
      await requestAccountLink(recovery ? "reset" : "register", address);
      setSent(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }
  const disabled = !sent && (busy || !valid);
  return (
    <AccessScreen>
      <View
        style={[
          styles.card,
          { backgroundColor: colors.header, borderColor: colors.border },
        ]}
      >
        <View style={[styles.accent, { backgroundColor: colors.accent }]} />
        <Heading>
          {sent
            ? "Confira seu e-mail"
            : recovery
              ? "Recuperar senha"
              : "Criar conta"}
        </Heading>
        {sent ? (
          <View style={styles.group}>
            <Copy>
              {recovery
                ? "Se houver uma conta com este endereço, você receberá o link em"
                : "Se o endereço estiver na lista de convidados, você receberá o link em"}
            </Copy>
            <Text selectable style={[styles.address, { color: colors.accent }]}>
              {address}
            </Text>
            <Copy>
              {recovery
                ? "Abra o link para escolher uma nova senha. Depois, volte ao app para entrar."
                : "Abra o link para definir sua senha e completar o perfil. Se precisar, confira a pasta de spam."}
            </Copy>
          </View>
        ) : (
          <>
            <Copy>
              {recovery
                ? "Informe o e-mail que você usa para entrar no Cena Aberta."
                : "O acesso à alpha é por convite. Use o e-mail do convite para receber seu link de cadastro."}
            </Copy>
            <View style={styles.group}>
              <Text style={styles.label}>{emailLabel}</Text>
              <Field
                accessibilityLabel={emailLabel}
                placeholder="voce@exemplo.com"
                keyboardType="email-address"
                autoComplete="email"
                autoCorrect={false}
                returnKeyType="send"
                editable={!busy}
                value={email}
                onFocus={() => setFocused(true)}
                onBlur={() => {
                  setFocused(false);
                  setTouched(true);
                }}
                onChangeText={(value) => {
                  setEmail(value);
                  setError("");
                }}
                onSubmitEditing={() => void submit()}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.bg,
                    borderColor: invalid
                      ? "#ffb4a9"
                      : focused
                        ? colors.accent
                        : colors.border,
                  },
                ]}
              />
              {(invalid || error) && (
                <Text accessibilityRole="alert" style={styles.error}>
                  {invalid ? "Confira o formato do e-mail." : error}
                </Text>
              )}
            </View>
          </>
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled, busy }}
          disabled={disabled}
          onPress={sent ? () => router.replace("/login") : submit}
          style={({ pressed }) => [
            styles.button,
            {
              backgroundColor: colors.accent,
              opacity: disabled ? 0.6 : pressed ? 0.85 : 1,
            },
          ]}
        >
          {busy && <ActivityIndicator color={ink} size="small" />}
          <Text style={styles.buttonText}>
            {sent
              ? "Entrar"
              : busy
                ? "Enviando…"
                : recovery
                  ? "Enviar link de recuperação"
                  : "Enviar link de cadastro"}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          style={styles.secondary}
          onPress={
            sent
              ? () => {
                  setSent(false);
                  setTouched(false);
                }
              : () => router.replace("/login")
          }
        >
          <Text style={styles.link}>
            {sent
              ? "Alterar e-mail"
              : recovery
                ? "Voltar para entrar"
                : "Já tenho conta · Entrar"}
          </Text>
        </Pressable>
      </View>
    </AccessScreen>
  );
}

const styles = StyleSheet.create({
  card: { padding: 22, gap: 16, borderWidth: 1, borderRadius: 20 },
  accent: { width: 36, height: 4, borderRadius: 2 },
  group: { gap: 8 },
  label: { color: paper, fontSize: 16, fontWeight: "600" },
  input: {
    color: paper,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 52,
    fontSize: 16,
  },
  error: { color: "#ffb4a9", fontSize: 15 },
  address: { fontSize: 17, fontWeight: "700" },
  button: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 52,
    padding: 12,
    borderRadius: 12,
  },
  buttonText: { color: ink, fontSize: 17, fontWeight: "700" },
  secondary: { alignItems: "center", justifyContent: "center", minHeight: 44 },
  link: { color: paper, fontSize: 16, fontWeight: "600" },
});
