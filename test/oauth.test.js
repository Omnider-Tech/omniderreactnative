import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it, mock } from "node:test";
import { OmniderClient, OmniderError } from "../dist/index.js";

describe("OmniderClient oauth", () => {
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

  it("createAuthorizationUrl builds PKCE S256 link (RFC 7636)", () => {
    const client = new OmniderClient("", {
      baseUri: "https://rest.example.test",
    });
    const verifier = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk";
    const expectedChallenge = "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM";

    const result = client.oauth.createAuthorizationUrl({
      clientId: "omnider-mcp",
      redirectUri: "https://app.example.com/oauth/callback",
      scope: ["contacts:list", "messages:send"],
      state: "demo-state",
      codeVerifier: verifier,
    });

    assert.equal(result.codeVerifier, verifier);
    assert.equal(result.codeChallenge, expectedChallenge);
    assert.equal(result.state, "demo-state");

    const url = new URL(result.url);
    assert.equal(url.origin, "https://rest.example.test");
    assert.equal(url.pathname, "/oauth/authorize");
    assert.equal(url.searchParams.get("response_type"), "code");
    assert.equal(url.searchParams.get("client_id"), "omnider-mcp");
    assert.equal(
      url.searchParams.get("redirect_uri"),
      "https://app.example.com/oauth/callback",
    );
    assert.equal(url.searchParams.get("scope"), "contacts:list messages:send");
    assert.equal(url.searchParams.get("state"), "demo-state");
    assert.equal(url.searchParams.get("code_challenge"), expectedChallenge);
    assert.equal(url.searchParams.get("code_challenge_method"), "S256");
  });

  it("createAuthorizationUrl generates state and verifier", () => {
    const client = new OmniderClient("", {
      baseUri: "https://rest.example.test",
    });
    const result = client.oauth.createAuthorizationUrl({
      clientId: "my-app",
      redirectUri: "https://app.example.com/cb",
    });
    assert.ok(result.state.length > 0);
    assert.ok(result.codeVerifier.length >= 43);
    assert.ok(result.codeVerifier.length <= 128);
    assert.match(result.codeVerifier, /^[A-Za-z0-9\-._~]+$/);
    assert.equal(result.codeChallenge.length > 0, true);
  });

  it("createAuthorizationUrl requires clientId", () => {
    const client = new OmniderClient("", {
      baseUri: "https://rest.example.test",
    });
    assert.throws(
      () =>
        client.oauth.createAuthorizationUrl({
          clientId: "",
          redirectUri: "https://app.example.com/cb",
        }),
      OmniderError,
    );
  });

  it("exchangeCode POSTs /oauth/token without auth headers", async () => {
    fetchMock.mock.mockImplementation(async () =>
      jsonResponse({
        access_token: "access-1",
        token_type: "Bearer",
        expires_in: 3600,
        refresh_token: "refresh-1",
        scope: "contacts:list",
      }),
    );

    const client = new OmniderClient("", {
      baseUri: "https://rest.example.test",
    });
    const res = await client.oauth.exchangeCode({
      code: "auth-code",
      redirectUri: "https://app.example.com/oauth/callback",
      clientId: "omnider-mcp",
      codeVerifier: "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk",
    });

    assert.equal(res.access_token, "access-1");
    assert.equal(fetchMock.mock.calls.length, 1);
    const [url, init] = fetchMock.mock.calls[0].arguments;
    assert.equal(String(url), "https://rest.example.test/oauth/token");
    assert.equal(init.method, "POST");
    assert.equal(init.headers.Authorization, undefined);
    assert.equal(init.headers["X-API-Token"], undefined);
    assert.deepEqual(JSON.parse(init.body), {
      grant_type: "authorization_code",
      code: "auth-code",
      redirect_uri: "https://app.example.com/oauth/callback",
      client_id: "omnider-mcp",
      code_verifier: "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk",
    });
  });

  it("refresh POSTs refresh_token grant", async () => {
    fetchMock.mock.mockImplementation(async () =>
      jsonResponse({
        access_token: "access-2",
        token_type: "Bearer",
        expires_in: 3600,
        refresh_token: "refresh-2",
      }),
    );

    const client = new OmniderClient("", {
      baseUri: "https://rest.example.test",
    });
    const res = await client.oauth.refresh({
      refreshToken: "refresh-1",
      clientId: "omnider-mcp",
    });
    assert.equal(res.access_token, "access-2");
    const [, init] = fetchMock.mock.calls[0].arguments;
    assert.deepEqual(JSON.parse(init.body), {
      grant_type: "refresh_token",
      refresh_token: "refresh-1",
      client_id: "omnider-mcp",
    });
  });
});