import assert from "node:assert/strict";
import test from "node:test";
import { loadGoogleLoginConfig } from "../src/google-login-config.ts";

test("recupera a configuração após abrir offline sem remontar o login", async t => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  let online = false;
  const read = t.mock.fn(async () => {
    if (!online) throw new Error("offline");
    return { clientId: "teste" };
  });
  const ready = t.mock.fn();
  const stop = loadGoogleLoginConfig(read, ready);
  await Promise.resolve();
  assert.equal(ready.mock.callCount(), 0);
  online = true;
  t.mock.timers.tick(2_000);
  await Promise.resolve();
  assert.deepEqual(ready.mock.calls.map(call => call.arguments), [["teste"]]);
  t.mock.timers.tick(60_000);
  assert.equal(read.mock.callCount(), 2);
  stop();
});

test("configuração desabilitada não exibe o botão nem repete a consulta", async t => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const read = t.mock.fn(async () => ({ clientId: null }));
  const ready = t.mock.fn();
  const stop = loadGoogleLoginConfig(read, ready);
  await Promise.resolve();
  t.mock.timers.tick(60_000);
  assert.equal(read.mock.callCount(), 1);
  assert.equal(ready.mock.callCount(), 0);
  stop();
});

test("sair da tela cancela a tentativa agendada", async t => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const read = t.mock.fn(async () => { throw new Error("offline"); });
  const stop = loadGoogleLoginConfig(read, assert.fail);
  await Promise.resolve();
  stop();
  t.mock.timers.tick(60_000);
  assert.equal(read.mock.callCount(), 1);
});
