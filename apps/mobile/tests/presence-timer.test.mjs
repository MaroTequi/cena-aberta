import assert from "node:assert/strict";
import test from "node:test";
import { createPresenceTimer } from "../src/presence-timer.ts";

test("presença pausa em segundo plano e reinicia uma única contagem na retomada", t => {
  t.mock.timers.enable({ apis: ["setInterval"] });
  const ping = t.mock.fn();
  const setActive = createPresenceTimer(ping);

  setActive(true);
  t.mock.timers.tick(20_000);
  assert.equal(ping.mock.callCount(), 1);

  setActive(false);
  t.mock.timers.tick(35_000);
  assert.equal(ping.mock.callCount(), 1);

  setActive(true);
  setActive(true);
  assert.equal(ping.mock.callCount(), 2);
  t.mock.timers.tick(29_999);
  assert.equal(ping.mock.callCount(), 2);
  t.mock.timers.tick(1);
  assert.equal(ping.mock.callCount(), 3);
  t.mock.timers.tick(30_000);
  assert.equal(ping.mock.callCount(), 4);

  setActive(false);
  t.mock.timers.tick(60_000);
  assert.equal(ping.mock.callCount(), 4);
});
