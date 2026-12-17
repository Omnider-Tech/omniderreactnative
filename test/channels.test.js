import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it, mock } from "node:test";
import { OmniderClient } from "../dist/index.js";

describe("OmniderClient channels", () => {
  let originalFetch;
  let fetchMock;
  beforeEach(() => {
    originalFetch = globalThis.fetch;
    fetchMock = mock.fn(async () => { throw new Error("unstubbed"); });
    globalThis.fetch = fetchMock;
  });
  afterEach(() => {
    globalThis.fetch = originalFetch;
    mock.restoreAll();
  });
  it("list and connection", async () => {
    fetchMock.mock.mockImplementation(async (url) => {
      const path = new URL(String(url)).pathname;
      if (path.endsWith("/connection")) {
        return new Response(JSON.stringify({ success: true, data: { channel_id: "ch1", is_connected: true } }), { status: 200, headers: { "Content-Type": "application/json" } });
      }
      return new Response(JSON.stringify({ success: true, data: [{ id: "ch1" }], meta: {} }), { status: 200, headers: { "Content-Type": "application/json" } });
    });
    const client = new OmniderClient("od_test", { baseUri: "https://rest.example.test" });
    await client.channels.list({ page: 1, platform: "whatsappbusiness", is_active: true });
    const u = new URL(String(fetchMock.mock.calls[0].arguments[0]));
    assert.equal(u.pathname, "/channels");
    assert.equal(u.searchParams.get("is_active"), "true");
    const d = await client.channels.connection("ch1");
    assert.equal(d.data.is_connected, true);
    assert.equal(new URL(String(fetchMock.mock.calls[1].arguments[0])).pathname, "/channels/ch1/connection");
  });

  it("reads and updates ai settings by section", async () => {
    fetchMock.mock.mockImplementation(async () => new Response(JSON.stringify({ success: true, data: { channel_id: "ch1" } }), { status: 200, headers: { "Content-Type": "application/json" } }));
    const client = new OmniderClient("od_test", { baseUri: "https://rest.example.test" });
    const steps = [
      ["GET", "/channels/ch1/ai", () => client.channels.ai("ch1"), undefined],
      ["PATCH", "/channels/ch1/ai", () => client.channels.updateAi("ch1", { ai_persona: { bot_name: "Ada" } }), { ai_persona: { bot_name: "Ada" } }],
      ["GET", "/channels/ch1/ai/persona", () => client.channels.persona("ch1"), undefined],
      ["PATCH", "/channels/ch1/ai/persona", () => client.channels.updatePersona("ch1", { bot_name: "Ada" }), { bot_name: "Ada" }],
      ["GET", "/channels/ch1/ai/auto-label", () => client.channels.autoLabel("ch1"), undefined],
      ["PATCH", "/channels/ch1/ai/auto-label", () => client.channels.updateAutoLabel("ch1", { enabled: true }), { enabled: true }],
      ["GET", "/channels/ch1/ai/session-reminder", () => client.channels.sessionReminder("ch1"), undefined],
      ["PATCH", "/channels/ch1/ai/session-reminder", () => client.channels.updateSessionReminder("ch1", { enabled: true, mode: "fixed", message: "Merhaba" }), { enabled: true, mode: "fixed", message: "Merhaba" }],
    ];
    for (const [index, [method, path, call, body]] of steps.entries()) {
      await call();
      const [url, init] = fetchMock.mock.calls[index].arguments;
      assert.equal(new URL(String(url)).pathname, path);
      assert.equal(init.method, method);
      if (body) assert.deepEqual(JSON.parse(init.body), body);
    }
  });
});
