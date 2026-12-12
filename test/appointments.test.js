import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it, mock } from "node:test";
import { OmniderClient } from "../dist/index.js";

describe("OmniderClient appointments", () => {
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

  it("availability create retrieve cancel", async () => {
    fetchMock.mock.mockImplementation(async (url, init) => {
      const path = new URL(String(url)).pathname;
      const method = (init && init.method) || "GET";
      if (path.endsWith("/availability")) {
        return new Response(
          JSON.stringify({ success: true, data: { date: "2026-12-14", slots: [] } }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (method === "POST" && path === "/appointments") {
        return new Response(
          JSON.stringify({ success: true, data: { id: "a1", status: "confirmed" } }),
          { status: 201, headers: { "Content-Type": "application/json" } },
        );
      }
      if (method === "PATCH") {
        return new Response(
          JSON.stringify({ success: true, data: { id: "a1", status: "cancelled" } }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response(
        JSON.stringify({ success: true, data: { id: "a1", status: "confirmed" } }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    });

    const client = new OmniderClient("od_test", { baseUri: "https://rest.example.test" });

    await client.appointments.availability({ date: "2026-12-14" });
    const u0 = new URL(String(fetchMock.mock.calls[0].arguments[0]));
    assert.equal(u0.pathname, "/appointments/availability");
    assert.equal(u0.searchParams.get("date"), "2026-12-14");

    await client.appointments.create({
      contact_id: "c1",
      starts_at: "2026-12-14T06:00:00.000Z",
      request_id: "appt-1",
    });
    assert.equal(fetchMock.mock.calls[1].arguments[1].method, "POST");
    assert.equal(new URL(String(fetchMock.mock.calls[1].arguments[0])).pathname, "/appointments");

    await client.appointments.retrieve("a1");
    assert.equal(new URL(String(fetchMock.mock.calls[2].arguments[0])).pathname, "/appointments/a1");

    await client.appointments.cancel("a1");
    const patchInit = fetchMock.mock.calls[3].arguments[1];
    assert.equal(patchInit.method, "PATCH");
    assert.equal(new URL(String(fetchMock.mock.calls[3].arguments[0])).pathname, "/appointments/a1");
    assert.equal(JSON.parse(patchInit.body).status, "cancelled");
  });
});
