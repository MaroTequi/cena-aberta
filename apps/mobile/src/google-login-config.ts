export function loadGoogleLoginConfig(
  fetchConfig: () => Promise<{ clientId: string | null }>,
  onReady: (clientId: string) => void,
) {
  let active = true;
  let delay = 2_000;
  let timer: ReturnType<typeof setTimeout>;

  async function load() {
    try {
      const { clientId } = await fetchConfig();
      if (active && typeof clientId === "string" && clientId) onReady(clientId);
    } catch {
      if (!active) return;
      timer = setTimeout(load, delay);
      delay = Math.min(delay * 2, 30_000);
    }
  }

  void load();
  return () => {
    active = false;
    clearTimeout(timer);
  };
}
