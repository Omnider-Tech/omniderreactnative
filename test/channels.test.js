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
});
