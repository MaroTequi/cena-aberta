import { accountRequest } from "../../../../lib/accounts";

export async function GET(_request: Request, { params }: { params: Promise<{ purpose: string }> }) {
  const { purpose } = await params;
  const headers = { "Cache-Control": "no-store" };
  if (purpose !== "reset" || process.env.OIDC_ISSUER || process.env.EMAIL_ACCOUNTS !== "true")
    return Response.json({ available: false }, { status: 404, headers });
  let available = false;
  try {
    const response = await accountRequest("reset/availability");
    available = response.ok && (await response.json()).available === true;
  } catch {
    // The account service could not confirm readiness.
  }
  return Response.json({ available }, { status: available ? 200 : 503, headers });
}

export async function POST(request: Request, { params }: { params: Promise<{ purpose: string }> }) {
  const { purpose } = await params;
  if (process.env.OIDC_ISSUER || process.env.EMAIL_ACCOUNTS !== "true" || !["register", "reset"].includes(purpose))
    return Response.json({ message: "Operação indisponível." }, { status: 404 });
  const origin = new URL(process.env.NEXTAUTH_URL ?? request.url).origin;
  if (request.headers.get("origin") !== origin) return Response.json({ message: "Origem inválida." }, { status: 403 });
  try {
    const body = await request.text();
    if (body.length > 2048) return Response.json({ message: "Solicitação muito grande." }, { status: 413 });
    const response = await accountRequest(purpose, { method: "POST", body });
    if (response.status === 202)
      return Response.json(
        {
          message:
            purpose === "reset"
              ? "Link de recuperação enviado. Confira também a pasta de spam."
              : "Link de cadastro enviado por e-mail.",
          ...(purpose === "reset" ? { retryAfterSeconds: 120 } : {}),
        },
        { status: 202 },
      );
    const error = await response.json().catch(() => null);
    const retryAfter = response.headers.get("Retry-After");
    const seconds = retryAfter && /^\d+$/.test(retryAfter) ? Number(retryAfter) : null;
    return Response.json(
      {
        message: error?.message ?? "Serviço de e-mail indisponível.",
        ...(seconds ? { retryAfterSeconds: seconds } : {}),
      },
      { status: response.status, headers: seconds ? { "Retry-After": String(seconds) } : {} },
    );
  } catch {
    return Response.json({ message: "Serviço de e-mail indisponível." }, { status: 503 });
  }
}
