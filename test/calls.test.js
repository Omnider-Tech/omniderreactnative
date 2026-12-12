import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it, mock } from "node:test";
import { OmniderClient } from "../dist/index.js";

describe("OmniderClient calls", () => {
  let originalFetch;
  let fetchMock;
  beforeEach(() => {
    originalFetch = globalThis.fetch;
    fetchMock = mock.fn(async () => {
      throw new Error("unstubbed");
    });
    globalThis.fetch = fetchMock;
  });
  afterEach(() => {
    globalThis.fetch = originalFetch;
    mock.restoreAll();
  });

  it("list retrieve dial", async () => {
    fetchMock.mock.mockImplementation(async (url, init) => {
      const path = new URL(String(url)).pathname;
      const method = (init && init.method) || "GET";
      if (method === "POST" && path === "/calls/dial") {
        return new Response(
          JSON.stringify({ success: true, data: { call_id: "c2", status: "ringing" } }),
          { status: 201, headers: { "Content-Type": "application/json" } },
        );
      }
      if (path === "/calls/c1") {
        return new Response(
          JSON.stringify({ success: true, data: { id: "c1", status: "completed" } }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response(
        JSON.stringify({ success: true, data: [{ id: "c1" }], meta: { total: 1 } }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    });

    const client = new OmniderClient("od_test", { baseUri: "https://rest.example.test" });

    await client.calls.list({
      page: 1,
      channel_id: "ch1",
      direction: "outbound",
      status: "completed",
      from: "2026-01-01",
      to: "2026-12-31",
    });
    const u0 = new URL(String(fetchMock.mock.calls[0].arguments[0]));
    assert.equal(u0.pathname, "/calls");
    assert.equal(u0.searchParams.get("channel_id"), "ch1");
    assert.equal(u0.searchParams.get("direction"), "outbound");

    await client.calls.retrieve("c1");
    assert.equal(new URL(String(fetchMock.mock.calls[1].arguments[0])).pathname, "/calls/c1");

    await client.calls.dial({ phone: "+905551112233", channel_id: "ch1" });
    const dialInit = fetchMock.mock.calls[2].arguments[1];
    assert.equal(dialInit.method, "POST");
    assert.equal(new URL(String(fetchMock.mock.calls[2].arguments[0])).pathname, "/calls/dial");
    assert.equal(JSON.parse(dialInit.body).phone, "+905551112233");
  });
});
