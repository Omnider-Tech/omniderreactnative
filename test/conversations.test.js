import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it, mock } from "node:test";
import { OmniderClient } from "../dist/index.js";

describe("OmniderClient conversations", () => {
  let originalFetch;
  let fetchMock;
  beforeEach(() => {
    originalFetch = globalThis.fetch;
    fetchMock = mock.fn(async () => new Response(JSON.stringify({ success: true, data: {} }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }));
    globalThis.fetch = fetchMock;
  });
  afterEach(() => {
    globalThis.fetch = originalFetch;
    mock.restoreAll();
  });

  it("covers conversation routes", async () => {
    const client = new OmniderClient("od_test", { baseUri: "https://rest.example.test" });

    await client.conversations.list({ page: 1, unread: true });
    assert.equal(new URL(String(fetchMock.mock.calls[0].arguments[0])).pathname, "/conversations");
    assert.equal(new URL(String(fetchMock.mock.calls[0].arguments[0])).searchParams.get("unread"), "true");

    await client.conversations.find({ phone: "905551112233" });
    assert.equal(new URL(String(fetchMock.mock.calls[1].arguments[0])).pathname, "/conversations/find");

    await client.conversations.messages("cv1", { page: 1 });
    assert.equal(new URL(String(fetchMock.mock.calls[2].arguments[0])).pathname, "/conversations/cv1/messages");

    await client.conversations.send({ contact_id: "c1", message: "hi" });
    assert.equal(fetchMock.mock.calls[3].arguments[1].method, "POST");
    assert.equal(new URL(String(fetchMock.mock.calls[3].arguments[0])).pathname, "/conversations/send");

    await client.conversations.assign("cv1", { agent_id: "a1" });
    assert.equal(fetchMock.mock.calls[4].arguments[1].method, "PATCH");
    assert.equal(new URL(String(fetchMock.mock.calls[4].arguments[0])).pathname, "/conversations/cv1/assign");

    await client.conversations.close("cv1");
    assert.equal(new URL(String(fetchMock.mock.calls[5].arguments[0])).pathname, "/conversations/cv1/close");

    await client.conversations.reopen("cv1");
    assert.equal(new URL(String(fetchMock.mock.calls[6].arguments[0])).pathname, "/conversations/cv1/reopen");

    await client.conversations.addLabel("cv1", "l1");
    assert.equal(fetchMock.mock.calls[7].arguments[1].method, "PUT");
    assert.equal(new URL(String(fetchMock.mock.calls[7].arguments[0])).pathname, "/conversations/cv1/labels/l1");

    await client.conversations.removeLabel("cv1", "l1");
    assert.equal(fetchMock.mock.calls[8].arguments[1].method, "DELETE");
    assert.equal(new URL(String(fetchMock.mock.calls[8].arguments[0])).pathname, "/conversations/cv1/labels/l1");
  });
});
