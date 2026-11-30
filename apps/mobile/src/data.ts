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
export const origin = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, "");
export const onlineAvailable = Boolean(
  origin &&
  /^https:\/\//.test(origin) &&
  (Platform.OS !== "web" ||
    (typeof location !== "undefined" && location.origin === origin)),
);
export type Item = { number: number; name: string; summary?: string };
async function request(path: string, options: RequestInit = {}) {
  if (!onlineAvailable) throw Error("Configure a conexão com o Cena Aberta.");
  const response = await fetch(origin + path, {
    credentials: "include",
    ...options,
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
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

export async function requestAccountLink(
  purpose: "register" | "reset",
  email: string,
) {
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
export async function updateProfile(profile: ProfileDetails) {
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
    items: ids.map((id) => ({ id, name: byId.get(id)?.name ?? id })),
  };
}
