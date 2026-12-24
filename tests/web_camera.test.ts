import { it } from "node:test";
import assert from "node:assert/strict";
import { startCamera } from "../apps/web/src/lib/camera";

it("stops a camera that is granted after the user already stopped it", async () => {
  let grant!: (stream: unknown) => void;
  let stopped = 0;
  let shown = 0;
  Object.defineProperty(globalThis.navigator, "mediaDevices", {
    configurable: true,
    value: { getUserMedia: () => new Promise((resolve) => (grant = resolve)) },
  });

  const stop = startCamera(() => shown++, () => assert.fail("no error expected"));
  stop();
  grant({ getTracks: () => [{ stop: () => stopped++ }] });
  await new Promise((resolve) => setImmediate(resolve));

  assert.equal(stopped, 1);
  assert.equal(shown, 0);
});
