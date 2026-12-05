import assert from "node:assert/strict";
import test from "node:test";
import { ApiConnectionError, googleCallbackError, googleLoginFeedback } from "../src/google-login-result.ts";

test("cancelar o seletor deixa o login sem mensagem", async () => {
  assert.deepEqual(await googleLoginFeedback(async () => false), { signedIn: false, message: "" });
});

test("falha de rede informa indisponibilidade da conexão com o Cena Aberta", async () => {
  const result = await googleLoginFeedback(async () => { throw new ApiConnectionError(); });
  assert.deepEqual(result, { signedIn: false, message: "Não foi possível conectar ao Cena Aberta. Tente novamente." });
});

test("somente a recusa explícita por convite mostra a orientação sobre convite", async () => {
  for (const code of ["google-convite", "CredentialsSignin"]) {
    const result = await googleLoginFeedback(async () => {
      throw googleCallbackError({ url: "http://localhost/api/auth/error?error=" + code });
    });
    assert.equal(result.signedIn, false);
    assert.equal(result.message.includes("Peça um convite"), code === "google-convite");
  }
});
