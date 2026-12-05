export class ApiConnectionError extends Error {
  constructor() {
    super("Não foi possível conectar ao Cena Aberta. Tente novamente.");
  }
}

class InviteRequiredError extends Error {}

export function googleCallbackError(body: { url?: unknown } | null) {
  if (typeof body?.url === "string") {
    try {
      if (new URL(body.url).searchParams.get("error") === "google-convite") {
        return new InviteRequiredError("O cadastro está aberto só para convidados. Peça um convite ou entre com uma conta que já existe.");
      }
    } catch {
      // Respostas inesperadas usam a mensagem genérica.
    }
  }
  return new Error("Login Google recusado.");
}

export async function googleLoginFeedback(login: () => Promise<boolean>) {
  try {
    return { signedIn: await login(), message: "" };
  } catch (error) {
    const message = error instanceof ApiConnectionError || error instanceof InviteRequiredError
      ? error.message
      : "Não foi possível entrar com o Google. Tente novamente.";
    return { signedIn: false, message };
  }
}
