export function createPresenceTimer(ping: () => void) {
  let timer: ReturnType<typeof setInterval> | undefined;

  return (active: boolean) => {
    if (!active) {
      clearInterval(timer);
      timer = undefined;
    } else if (timer === undefined) {
      ping();
      timer = setInterval(ping, 30_000);
    }
  };
}
