import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it, mock } from "node:test";
import { OmniderClient } from "../dist/index.js";

describe("OmniderClient catalog resources", () => {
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

  function jsonResponse(body, status = 200) {
    return new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    });
  }

  function okList() {
    return jsonResponse({
      success: true,
      data: [{ id: "x1", name: "A" }],
      meta: { total: 1, page: 1, limit: 500, pages: 1 },
    });
  }

  it("labels.list GET /labels", async () => {
    fetchMock.mock.mockImplementation(async () => okList());
    const client = new OmniderClient("od_test", {
      baseUri: "https://rest.example.test",
    });
    await client.labels.list({ page: 2 });
    const [url] = fetchMock.mock.calls[0].arguments;
    const u = new URL(String(url));
    assert.equal(u.pathname, "/labels");
    assert.equal(u.searchParams.get("page"), "2");
  });

  it("departments.list GET /departments", async () => {
    fetchMock.mock.mockImplementation(async () => okList());
    const client = new OmniderClient("od_test", {
      baseUri: "https://rest.example.test",
    });
    await client.departments.list({ page: 1 });
    const [url] = fetchMock.mock.calls[0].arguments;
    assert.equal(new URL(String(url)).pathname, "/departments");
  });

  it("agents.list with department_id", async () => {
    fetchMock.mock.mockImplementation(async () => okList());
    const client = new OmniderClient("od_test", {
      baseUri: "https://rest.example.test",
    });
    await client.agents.list({ page: 1, department_id: "dep1" });
    const u = new URL(String(fetchMock.mock.calls[0].arguments[0]));
    assert.equal(u.pathname, "/agents");
    assert.equal(u.searchParams.get("department_id"), "dep1");
  });

  it("templates list and retrieve", async () => {
    fetchMock.mock.mockImplementation(async (url) => {
      if (String(url).includes("/templates/t1")) {
        return jsonResponse({
          success: true,
          data: { id: "t1", title: "Hi" },
        });
      }
      return okList();
    });
    const client = new OmniderClient("od_test", {
      baseUri: "https://rest.example.test",
    });
    await client.templates.list({
      page: 1,
      search: "siparis",
      message_type: "text",
      is_active: true,
      tag: "order",
    });
    const u = new URL(String(fetchMock.mock.calls[0].arguments[0]));
    assert.equal(u.pathname, "/templates");
    assert.equal(u.searchParams.get("is_active"), "true");
    assert.equal(u.searchParams.get("tag"), "order");

    const detail = await client.templates.retrieve("t1");
    assert.equal(detail.data.id, "t1");
    assert.equal(
      new URL(String(fetchMock.mock.calls[1].arguments[0])).pathname,
      "/templates/t1",
    );
  });

  it("whatsappTemplates list and retrieve", async () => {
    fetchMock.mock.mockImplementation(async (url) => {
      if (String(url).includes("/whatsapp-templates/wt1")) {
        return jsonResponse({
          success: true,
          data: { id: "wt1", name: "order" },
        });
      }
      return okList();
    });
    const client = new OmniderClient("od_test", {
      baseUri: "https://rest.example.test",
    });
    await client.whatsappTemplates.list({
      channel_id: "ch_wa",
      page: 1,
      search: "siparis",
      language: "tr",
      meta_status: "APPROVED",
      local_status: "SUBMITTED",
    });
    const u = new URL(String(fetchMock.mock.calls[0].arguments[0]));
    assert.equal(u.pathname, "/whatsapp-templates");
    assert.equal(u.searchParams.get("channel_id"), "ch_wa");
    assert.equal(u.searchParams.get("meta_status"), "APPROVED");

    const detail = await client.whatsappTemplates.retrieve("wt1");
    assert.equal(detail.data.id, "wt1");
  });
});