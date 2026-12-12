import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it, mock } from "node:test";
import { OmniderClient } from "../dist/index.js";

describe("OmniderClient emails", () => {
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

  it("list find messages send reply status", async () => {
    fetchMock.mock.mockImplementation(async (url, init) => {
      const path = new URL(String(url)).pathname;
      const method = (init && init.method) || "GET";
      if (method === "POST") {
        return new Response(
          JSON.stringify({ success: true, data: { id: "m2", send_status: "pending" } }),
          { status: 201, headers: { "Content-Type": "application/json" } },
        );
      }
      if (path.endsWith("/status")) {
        return new Response(
          JSON.stringify({ success: true, data: { id: "m2", send_status: "delivered" } }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response(
        JSON.stringify({ success: true, data: [{ id: "e1" }], meta: { total: 1 } }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    });

    const client = new OmniderClient("od_test", { baseUri: "https://rest.example.test" });

    await client.emails.list({ page: 1, channel_id: "ch1", unread: true, search: "hello" });
    const u0 = new URL(String(fetchMock.mock.calls[0].arguments[0]));
    assert.equal(u0.pathname, "/emails");
    assert.equal(u0.searchParams.get("unread"), "true");

    await client.emails.find({ email: "ayse@example.com" });
    assert.equal(new URL(String(fetchMock.mock.calls[1].arguments[0])).pathname, "/emails/find");

    await client.emails.messages("e1", { page: 1 });
    assert.equal(new URL(String(fetchMock.mock.calls[2].arguments[0])).pathname, "/emails/e1/messages");

    await client.emails.send({
      channel_id: "ch1",
      to: "ayse@example.com",
      subject: "Hi",
      message: "<p>Hello</p>",
    });
    assert.equal(fetchMock.mock.calls[3].arguments[1].method, "POST");
    assert.equal(new URL(String(fetchMock.mock.calls[3].arguments[0])).pathname, "/emails/send");

    await client.emails.reply("e1", { message: "<p>Re</p>" });
    assert.equal(new URL(String(fetchMock.mock.calls[4].arguments[0])).pathname, "/emails/e1/reply");

    await client.emails.status("m2");
    assert.equal(new URL(String(fetchMock.mock.calls[5].arguments[0])).pathname, "/emails/m2/status");
  });
});
