import { ApiConnectionError, googleCallbackError } from "./google-login-result";
import { Platform } from "react-native";

export const defaultSeries = "demo-mare-alta";
export type Title = {
  id: string;
  format: string;
  anime: boolean;
  name: string;
  year: string;
  summary: string;
  poster: string | null;
};
export type CatalogType = "all" | "movie" | "tv" | "anime";
export async function catalog(
  query: string,
  type: CatalogType,
  page: number,
  genre: number,
  streaming: boolean,
): Promise<{
  items: Title[];
  hasMore: boolean;
  approximate?: boolean;
  noProviders?: boolean;
}> {
  const providers: number[] = streaming
    ? (await (await request("/api/v1/me/providers")).json()).providers
    : [];
  if (streaming && !providers.length)
    return { items: [], hasMore: false, noProviders: true };
  const params = new URLSearchParams({ query, type, page: String(page) });
  const result: { items: Title[]; hasMore: boolean; approximate?: boolean } =
    await (await request("/api/v1/titles?" + params)).json();
  if ((!genre && !streaming) || !result.items.length) return result;
  const batches: Promise<Title[]>[] = [];
  for (let i = 0; i < result.items.length; i += 30) {
    const ids = result.items
      .slice(i, i + 30)
      .map((t) => t.id)
      .join(",");
    batches.push(
      request(
        "/api/v1/title-batch?" +
          new URLSearchParams({
            ids,
            genre: String(genre),
            ...(streaming ? { providers: providers.join(",") } : {}),
          }),
      ).then((r) => r.json()),
    );
  }
  const matching = new Set(
    (await Promise.all(batches)).flat().map((t) => t.id),
  );
  return { ...result, items: result.items.filter((t) => matching.has(t.id)) };
}
export async function detail(id: string): Promise<Title> {
  return (await request("/api/v1/titles/" + encodeURIComponent(id))).json();
}
const alphaOrigin = "https://cena-aberta-alpha.tail79e9bd.ts.net";
const configuredOrigin = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/$/, "");
const localPreview = __DEV__ && /^http:\/\/127\.0\.0\.1:\d+$/.test(configuredOrigin ?? "");
export const origin = (localPreview || configuredOrigin?.startsWith("https://")) && configuredOrigin ? configuredOrigin : alphaOrigin;
export const onlineAvailable = Boolean(
  origin &&
  (localPreview || /^https:\/\//.test(origin)) &&
  (Platform.OS !== "web" ||
    (typeof location !== "undefined" && location.origin === origin)),
);
export type Item = { number: number; name: string; summary?: string };
export async function request(path: string, options: RequestInit = {}) {
  if (!onlineAvailable) throw Error("Abra o Cena Aberta pelo endereço da alpha para entrar.");
  const response = await fetch(origin + path, {
    credentials: "include",
    ...options,
  }).catch(() => { throw new ApiConnectionError(); });
  if (!response.ok) {
    if (response.status === 401 && path === "/api/auth/callback/email-account") throw Error("Confira o e-mail e a senha.");
    const error = await response.json().catch(() => ({}));
    if (response.status === 401 && path === "/api/auth/callback/google-android") throw googleCallbackError(error);
    throw Error(error.message || "Não foi possível acessar a conta.");
  }
  return response;
}

export async function heartbeat() {
  await request("/api/v1/presence", {
    method: "PUT",
    headers: { Origin: origin! },
  });
}

export async function feedbackAccess(): Promise<{ admin: boolean }> {
  return (await request("/api/v1/feedback/access", { cache: "no-store" })).json();
}

export async function session() {
  return (await (await request("/api/auth/session")).json())?.actor;
}

async function authForm(path: string, fields: Record<string, string>) {
  const { csrfToken } = await (await request("/api/auth/csrf")).json();
  const body = new URLSearchParams({
    ...fields,
    csrfToken,
    json: "true",
    callbackUrl: origin!,
  });
  const result = await request("/api/auth/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });
  return result.json();
}
export async function login(email: string, password: string) {
  const result = await authForm("callback/email-account", {
    email: email.trim(),
    password,
  });
  if (
    !result.url ||
    new URL(result.url).searchParams.has("error") ||
    !(await session())
  )
    throw Error("Confira o e-mail e a senha.");
}
export async function loginGoogleAndroid(clientId: string) {
  const { GoogleSignin, isSuccessResponse } = await import("@react-native-google-signin/google-signin");
  GoogleSignin.configure({ webClientId: clientId });
  await GoogleSignin.hasPlayServices();
  // Cada login explícito permite escolher a conta, inclusive após reabrir o APK.
  await GoogleSignin.signOut();
  const result = await GoogleSignin.signIn();
  if (!isSuccessResponse(result)) return false;
  if (!result.data.idToken) throw Error("O Google não confirmou a conta.");
  await authForm("callback/google-android", { idToken: result.data.idToken });
  if (!(await session())) throw Error("Não foi possível entrar com essa conta Google.");
  return true;
}
export async function logout() {
  await authForm("signout", {});
}

export async function items(
  season?: number,
  series = defaultSeries,
): Promise<Item[]> {
  return (
    await request(
      "/api/v1/titles/" +
        encodeURIComponent(series) +
        "/seasons" +
        (season === undefined ? "" : "/" + season),
    )
  ).json();
}
function path(series: string, season: number) {
  return "/api/v1/me/episodes/" + encodeURIComponent(series) + "/" + season;
}
export async function rating(
  season: number,
  episode: number,
  series = defaultSeries,
): Promise<number | null> {
  const entries: { episode: number; rating: number }[] = await (
    await request(path(series, season))
  ).json();
  return entries.find((row) => row.episode === episode)?.rating ?? null;
}
export async function save(
  season: number,
  episode: number,
  value: number,
  series = defaultSeries,
) {
  await request(path(series, season) + "/" + episode, {
    method: "PUT",
    headers: { Origin: origin!, "Content-Type": "application/json" },
    body: JSON.stringify({ rating: value }),
  });
}

const recoveryUnavailable = "A recuperação de senha está indisponível. Tente novamente em instantes.";
const recoveryConnection = "Não foi possível conectar ao Cena Aberta. Confira sua conexão e tente novamente.";

async function recoveryRequest(email?: string) {
  if (!onlineAvailable) throw Error(recoveryConnection);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const checking = email === undefined;
    const response = await fetch(origin + "/api/accounts/reset", {
      method: checking ? "GET" : "POST",
      headers: checking ? { Accept: "application/json" } : { Origin: origin!, "Content-Type": "application/json" },
      body: checking ? undefined : JSON.stringify({ email }),
      signal: controller.signal,
    });
    if (checking && response.ok && (await response.json()).available === true) return;
    if (!checking && response.status === 202) return;
    if (response.status === 429) return "Aguarde um pouco antes de solicitar outro link.";
    return recoveryUnavailable;
  } catch {
    return recoveryConnection;
  } finally {
    clearTimeout(timeout);
  }
}

export async function checkPasswordRecovery() {
  const error = await recoveryRequest();
  if (error) throw Error(error);
}

export async function requestAccountLink(
  purpose: "register" | "reset",
  email: string,
) {
  if (purpose === "reset") {
    await checkPasswordRecovery();
    const error = await recoveryRequest(email.trim());
    if (error) throw Error(error);
    return;
  }
  await request("/api/accounts/" + purpose, {
    method: "POST",
    headers: { Origin: origin!, "Content-Type": "application/json" },
    body: JSON.stringify({ email: email.trim() }),
  });
}

export type ProfileDetails = {
  name: string;
  username: string;
  bio: string;
  avatar?: string | null;
};
export async function myProfile(): Promise<ProfileDetails> {
  const { profile } = await (await request("/api/v1/me?summary=true")).json();
  return profile ?? { name: "", username: "", bio: "" };
}
export async function registrationProviders(): Promise<{id:number; name:string}[]> {
  return (await request("/api/v1/providers")).json();
}
export async function updateProfile(profile: ProfileDetails & { providers?: number[] }) {
  await request("/api/v1/me/profile", {
    method: "PUT",
    headers: { Origin: origin!, "Content-Type": "application/json" },
    body: JSON.stringify(profile),
  });
}
export type Activity = {
  kind: "watched" | "rated" | "reviewed";
  actor: { username: string; name: string };
  title: string;
  at: string;
  rating: number | null;
  review: string | null;
  spoiler: boolean;
};
export async function friendsActivity(cursor?: string) {
  const page: { items: Activity[]; next: string | null } = await (
    await request(
      "/api/v1/feed" + (cursor ? "?before=" + encodeURIComponent(cursor) : ""),
    )
  ).json();
  const ids = [...new Set(page.items.map((i) => i.title))];
  const works: Title[] = ids.length
    ? await (
        await request(
          "/api/v1/title-batch?ids=" + encodeURIComponent(ids.join(",")),
        )
      ).json()
    : [];
  const byId = new Map(works.map((t) => [t.id, t]));
  return {
    next: page.next,
    items: page.items.map((i) => ({ ...i, work: byId.get(i.title) })),
  };
}

export type LibrarySection = "watchlist" | "watched";
export async function libraryPage(section: LibrarySection, page: number) {
  const data: { items: { title: string }[]; pages: number } = await (
    await request(
      "/api/v1/library-page?" +
        new URLSearchParams({ section, page: String(page) }),
    )
  ).json();
  const ids = data.items.map((i) => i.title);
  const works: Title[] = ids.length
    ? await (
        await request(
          "/api/v1/title-batch?ids=" + encodeURIComponent(ids.join(",")),
        )
      ).json()
    : [];
  const byId = new Map(works.map((w) => [w.id, w]));
  return {
    pages: data.pages,
    items: ids.map((id) => {
      const work = byId.get(id);
      return { id, name: work?.name ?? id, poster: work?.poster ?? null, year: work?.year ?? "" };
    }),
  };
}

export type Person = { id: string | null; name: string; username: string; avatar?: string | null; relationship: "friends" | "incoming" | "outgoing" | "none" };
export async function friendsPage(offset: number): Promise<{ items: Person[]; hasMore: boolean }> {
  return (await request("/api/v1/friends?offset=" + offset)).json();
}
export type BlockedPerson = Pick<Person, "username" | "name" | "avatar">;
export async function blockedPage(offset: number): Promise<{ items: BlockedPerson[]; hasMore: boolean }> {
  return (await request("/api/v1/friends/blocked?offset=" + offset)).json();
}
export async function setPersonBlocked(username: string, blocked: boolean) {
  await request("/api/v1/friends/blocked/" + encodeURIComponent(username), {
    method: blocked ? "PUT" : "DELETE",
    headers: { Origin: origin! },
  });
}
export async function searchFriends(query: string): Promise<Person[]> {
  return (await request("/api/v1/friends/search?q=" + encodeURIComponent(query))).json();
}
export async function changeFriend(person: Person, action: "invite" | "accept" | "decline" | "cancel" | "remove") {
  const invite = action === "invite";
  await request("/api/v1/friends" + (invite ? "" : "/" + encodeURIComponent(person.id!)), {
    method: invite ? "POST" : "PUT",
    headers: { Origin: origin!, "Content-Type": "application/json" },
    body: JSON.stringify(invite ? { username: person.username } : { action }),
  });
}
export async function titleReviews(id: string): Promise<{ username: string; name: string; review: string; rating: number | null; spoiler: boolean }[]> {
  return (await request("/api/v1/titles/" + encodeURIComponent(id) + "/reviews")).json();
}
