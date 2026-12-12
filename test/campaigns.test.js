import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it, mock } from "node:test";
import { OmniderClient } from "../dist/index.js";

describe("OmniderClient campaigns", () => {
  let originalFetch;
  let fetchMock;

  beforeEach(() => {
    originalFetch = globalThis.fetch;
    fetchMock = mock.fn(async () => {
      throw new Error("fetch not stubbed");
    });
    globalThis.fetch = fetchMock;
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    mock.restoreAll();
  });

  it("list GET /campaigns with filters", async () => {
    fetchMock.mock.mockImplementation(async () =>
      new Response(
        JSON.stringify({
          success: true,
          data: [{ id: "c1", name: "Promo" }],
          meta: { total: 1, page: 1, limit: 500, pages: 1 },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );
    const client = new OmniderClient("od_test", {
      baseUri: "https://rest.example.test",
    });
    const res = await client.campaigns.list({
      page: 2,
      search: "promo",
      channel_id: "ch1",
      status: "running",
      is_active: true,
    });
    assert.equal(res.data[0].id, "c1");
    const u = new URL(String(fetchMock.mock.calls[0].arguments[0]));
    assert.equal(u.pathname, "/campaigns");
    assert.equal(u.searchParams.get("page"), "2");
    assert.equal(u.searchParams.get("search"), "promo");
    assert.equal(u.searchParams.get("channel_id"), "ch1");
    assert.equal(u.searchParams.get("status"), "running");
    assert.equal(u.searchParams.get("is_active"), "true");
  });
});
