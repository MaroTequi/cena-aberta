import { GoogleLoginButton } from "../google-login-button";
import { router, useFocusEffect } from "expo-router";
import { AccessScreen, accessTextShadow } from "../access-screen";
import { useHoliday } from "../holiday";

import { useCallback, useRef, useState } from "react";
import {
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { checkPasswordRecovery, login } from "../data";
import { Heading, gold, ink, paper, useAccount } from "../ui";

export default function Login() {
  const { colors, enabled } = useHoliday();
  const { setReal } = useAccount();
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const [focused, setFocused] = useState<"email" | "password" | null>(null);
  const passwordField = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [checkingRecovery, setCheckingRecovery] = useState(false);
  const checking = useRef(false);
  const focusVersion = useRef(0);
  useFocusEffect(useCallback(() => () => { focusVersion.current += 1; }, []));
  async function openRecovery() {
    if (checking.current) return;
    const version = focusVersion.current;
    checking.current = true;
    setCheckingRecovery(true);
    setError("");
    try {
      await checkPasswordRecovery();
      if (focusVersion.current === version) router.push("/recuperar-senha");
    } catch (e) {
      if (focusVersion.current === version) setError((e as Error).message);
    } finally {
      checking.current = false;
      setCheckingRecovery(false);
    }
  }
  const disabled = checkingRecovery || busy || !email.trim() || !password;

  async function submit() {
    if (disabled) return;
    Keyboard.dismiss();
    setBusy(true);
    setError("");
    try {
      await login(email.trim(), password);
      setReal(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AccessScreen>
      <View style={s.intro}>
        <View style={s.accent} />
        <Heading style={accessTextShadow}>Entrar</Heading>
      </View>
      <View
        style={[
          s.form,
          enabled && {
            backgroundColor: colors.panel,
            borderColor: colors.border,
          },
        ]}
      >
        <View style={s.group}>
          <Text style={s.label}>E-mail</Text>
          <TextInput
            accessibilityLabel="E-mail"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            keyboardType="email-address"
            returnKeyType="next"
            submitBehavior="submit"
            placeholder="voce@exemplo.com"
            placeholderTextColor="#9299a8"
            editable={!busy}
            value={email}
            onChangeText={setEmail}
            onFocus={() => setFocused("email")}
            onBlur={() => setFocused(null)}
            onSubmitEditing={() => passwordField.current?.focus()}
            style={[
              s.input,
              s.border,
              enabled && { backgroundColor: colors.bg },
              focused === "email" && s.focused,
            ]}
          />
        </View>
        <View style={s.group}>
          <Text style={s.label}>Senha</Text>
          <View
            style={[
              s.password,
              s.border,
              enabled && { backgroundColor: colors.bg },
              focused === "password" && s.focused,
            ]}
          >
            <TextInput
              ref={passwordField}
              accessibilityLabel="Senha"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="current-password"
              secureTextEntry={!visible}
              returnKeyType="go"
              placeholder="Sua senha"
              placeholderTextColor="#9299a8"
              editable={!busy}
              value={password}
              onChangeText={setPassword}
              onSubmitEditing={submit}
              onFocus={() => setFocused("password")}
              onBlur={() => setFocused(null)}
              style={[s.input, s.flex]}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={visible ? "Ocultar senha" : "Mostrar senha"}
              onPress={() => setVisible(!visible)}
              style={s.toggle}
            >
              <Text style={s.toggleText}>
                {visible ? "Ocultar" : "Mostrar"}
              </Text>
            </Pressable>
          </View>
          <Pressable
            accessibilityRole="link"
            disabled={busy || checkingRecovery}
            accessibilityState={{ busy: checkingRecovery, disabled: busy || checkingRecovery }}
            onPress={openRecovery}
            style={{
              alignSelf: "flex-end",
              minHeight: 44,
              justifyContent: "center",
            }}
          >
            <Text style={{ color: colors.accent, fontWeight: "600" }}>
              {checkingRecovery ? "Verificando serviço…" : "Esqueci minha senha"}
            </Text>
          </Pressable>
        </View>
        {!!error && (
          <Text accessibilityRole="alert" style={s.error}>
            {error}
          </Text>
        )}
        <Pressable
          accessibilityRole="button"
          disabled={disabled}
          accessibilityState={{ disabled, busy }}
          onPress={submit}
          style={({ pressed }) => [
            s.button,
            disabled && s.disabled,
            pressed && { opacity: 0.8 },
          ]}
        >
          <Text style={s.buttonText}>{busy ? "Entrando…" : "Entrar"}</Text>
        </Pressable>
        <GoogleLoginButton busy={busy || checkingRecovery} setBusy={setBusy} setError={setError} />
        <Pressable
          accessibilityRole="button"
          disabled={busy}
          onPress={() => router.push("/cadastro")}
          style={({ pressed }) => [
            s.registerButton,
            { backgroundColor: pressed ? colors.pressed : colors.panel, borderColor: colors.accent },
          ]}
        >
          <Text style={[s.registerText, { color: colors.accent }]}>Criar conta</Text>
        </Pressable>
      </View>
    </AccessScreen>
  );
}

const s = StyleSheet.create({
  registerButton: { minHeight: 48, padding: 12, alignItems: "center", justifyContent: "center", borderWidth: 1, borderRadius: 12 },
  registerText: { fontSize: 16, fontWeight: "700" },
  intro: { gap: 12, paddingTop: 18 },
  accent: { backgroundColor: gold, width: 32, height: 4, borderRadius: 2 },
  form: {
    borderRadius: 18,
    backgroundColor: "#1b1f29",
    padding: 20,
    gap: 22,
    borderColor: "#363c49",
    borderWidth: 1,
  },
  group: { gap: 8 },
  label: { color: paper, fontSize: 16, fontWeight: "600" },
  input: {
    color: paper,
    fontSize: 16,
    minHeight: 52,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  border: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#515968",
    backgroundColor: ink,
  },
  focused: { borderColor: gold },
  password: { flexDirection: "row", alignItems: "center" },
  flex: { flex: 1, minWidth: 0 },
  toggle: { minHeight: 48, justifyContent: "center", paddingHorizontal: 12 },
  toggleText: { color: gold, fontWeight: "600" },
  error: { color: "#ffb4a9", fontSize: 15 },
  button: {
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: gold,
    borderRadius: 12,
  },
  disabled: { backgroundColor: "#ae9776" },
  buttonText: { color: ink, fontWeight: "700", fontSize: 17 },
});
