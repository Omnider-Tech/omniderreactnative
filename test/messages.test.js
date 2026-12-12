import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it, mock } from "node:test";
import { OmniderClient } from "../dist/index.js";

describe("OmniderClient messages", () => {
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

  it("status", async () => {
    fetchMock.mock.mockImplementation(async () => {
      return new Response(
        JSON.stringify({ success: true, data: { id: "m1", send_status: "delivered" } }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    });

    const client = new OmniderClient("od_test", { baseUri: "https://rest.example.test" });
    const res = await client.messages.status("m1");
    assert.equal(new URL(String(fetchMock.mock.calls[0].arguments[0])).pathname, "/messages/m1/status");
    assert.equal(res.data.send_status, "delivered");
  });
});
