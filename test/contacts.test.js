import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it, mock } from "node:test";
import { OmniderApiError, OmniderClient } from "../dist/index.js";

describe("OmniderClient contacts", () => {
  /** @type {typeof fetch | undefined} */
  let originalFetch;
  /** @type {import("node:test").Mock<typeof fetch>} */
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

  /**
   * @param {unknown} body
   * @param {number} [status]
   */
  function jsonResponse(body, status = 200) {
    return new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    });
  }

  it("list sends GET /contacts with query and Bearer token", async () => {
    fetchMock.mock.mockImplementation(async () =>
      jsonResponse({
        success: true,
        data: [{ id: "c1", name: "Ayşe" }],
        meta: { total: 1, page: 1, limit: 100, pages: 1 },
      }),
    );

    const client = new OmniderClient("od_test", {
      baseUri: "https://rest.example.test",
    });
    const res = await client.contacts.list({
      page: 2,
      search: "Ayşe",
      platform: "whatsappbusiness",
      channel_id: "ch1",
    });

    assert.equal(fetchMock.mock.callCount(), 1);
    const [url, init] = fetchMock.mock.calls[0].arguments;
    const parsed = new URL(String(url));
    assert.equal(parsed.origin + parsed.pathname, "https://rest.example.test/contacts");
    assert.equal(parsed.searchParams.get("page"), "2");
    assert.equal(parsed.searchParams.get("search"), "Ayşe");
    assert.equal(parsed.searchParams.get("platform"), "whatsappbusiness");
    assert.equal(parsed.searchParams.get("channel_id"), "ch1");
    assert.equal(init.method, "GET");
    assert.equal(init.headers.Authorization, "Bearer od_test");
    assert.equal(init.headers["X-API-Token"], "od_test");
    assert.equal(res.data[0].id, "c1");
    assert.equal(res.meta.total, 1);
  });

  it("find repeats phone/whatsapp/email query keys", async () => {
    fetchMock.mock.mockImplementation(async () =>
      jsonResponse({ success: true, data: [] }),
    );

    const client = new OmniderClient("od_test", {
      baseUri: "https://rest.example.test",
    });
    await client.contacts.find({
      phone: ["905551112233", "905559998877"],
      whatsapp: "905551112233",
      email: "a@example.com",
    });

    const [url] = fetchMock.mock.calls[0].arguments;
    const parsed = new URL(String(url));
    assert.equal(parsed.pathname, "/contacts/find");
    assert.deepEqual(parsed.searchParams.getAll("phone"), [
      "905551112233",
      "905559998877",
    ]);
    assert.deepEqual(parsed.searchParams.getAll("whatsapp"), ["905551112233"]);
    assert.deepEqual(parsed.searchParams.getAll("email"), ["a@example.com"]);
  });

  it("retrieve GETs /contacts/:id", async () => {
    fetchMock.mock.mockImplementation(async () =>
      jsonResponse({
        success: true,
        data: { id: "abc", name: "Ayşe" },
      }),
    );

    const client = new OmniderClient("od_test", {
      baseUri: "https://rest.example.test",
    });
    const res = await client.contacts.retrieve("abc");

    const [url, init] = fetchMock.mock.calls[0].arguments;
    assert.equal(String(url), "https://rest.example.test/contacts/abc");
    assert.equal(init.method, "GET");
    assert.equal(res.data.id, "abc");
  });

  it("create POSTs /contacts and returns body", async () => {
    fetchMock.mock.mockImplementation(async () =>
      jsonResponse(
        {
          success: true,
          data: { id: "new1", phone: "905551112233" },
          message: "created",
        },
        201,
      ),
    );

    const client = new OmniderClient("od_test", {
      baseUri: "https://rest.example.test",
    });
    const body = {
      channel_id: "ch1",
      phone: "905551112233",
      name: "Ayşe",
    };
    const res = await client.contacts.create(body);

    const [url, init] = fetchMock.mock.calls[0].arguments;
    assert.equal(String(url), "https://rest.example.test/contacts");
    assert.equal(init.method, "POST");
    assert.equal(init.headers["Content-Type"], "application/json");
    assert.deepEqual(JSON.parse(init.body), body);
    assert.equal(res.data.id, "new1");
  });

  it("capture POSTs /contacts/capture", async () => {
    fetchMock.mock.mockImplementation(async () =>
      jsonResponse(
        {
          success: true,
          data: { created: [{ id: "c1" }], updated: [] },
        },
        201,
      ),
    );

    const client = new OmniderClient("od_test", {
      baseUri: "https://rest.example.test",
    });
    const res = await client.contacts.capture({
      phones: ["905551112233"],
      name: "Ayşe",
    });

    const [url, init] = fetchMock.mock.calls[0].arguments;
    assert.equal(String(url), "https://rest.example.test/contacts/capture");
    assert.equal(init.method, "POST");
    assert.equal(res.data.created[0].id, "c1");
  });

  it("update PUTs /contacts/:id", async () => {
    fetchMock.mock.mockImplementation(async () =>
      jsonResponse({
        success: true,
        data: { id: "abc", name: "Yeni" },
      }),
    );

    const client = new OmniderClient("od_test", {
      baseUri: "https://rest.example.test",
    });
    const res = await client.contacts.update("abc", { name: "Yeni" });

    const [url, init] = fetchMock.mock.calls[0].arguments;
    assert.equal(String(url), "https://rest.example.test/contacts/abc");
    assert.equal(init.method, "PUT");
    assert.deepEqual(JSON.parse(init.body), { name: "Yeni" });
    assert.equal(res.data.name, "Yeni");
  });

  it("upsert PUTs /contacts/update", async () => {
    fetchMock.mock.mockImplementation(async () =>
      jsonResponse({
        success: true,
        data: { created: [], updated: [{ id: "abc" }] },
      }),
    );

    const client = new OmniderClient("od_test", {
      baseUri: "https://rest.example.test",
    });
    const payload = {
      filter: { phone: "905551112233", channel_id: "ch1" },
      payload: { name: "Ayşe", lead_status: "interested" },
    };
    const res = await client.contacts.upsert(payload);

    const [url, init] = fetchMock.mock.calls[0].arguments;
    assert.equal(String(url), "https://rest.example.test/contacts/update");
    assert.equal(init.method, "PUT");
    assert.deepEqual(JSON.parse(init.body), payload);
    assert.equal(res.data.updated[0].id, "abc");
  });

  it("throws OmniderApiError on non-2xx", async () => {
    fetchMock.mock.mockImplementation(async () =>
      jsonResponse(
        { success: false, error: "not found", code: "CONTACT_NOT_FOUND" },
        404,
      ),
    );

    const client = new OmniderClient("od_test", {
      baseUri: "https://rest.example.test",
    });

    await assert.rejects(
      () => client.contacts.retrieve("missing"),
      (err) => {
        assert.ok(err instanceof OmniderApiError);
        assert.equal(err.statusCode, 404);
        assert.equal(err.body.code, "CONTACT_NOT_FOUND");
        return true;
      },
    );
  });
});
