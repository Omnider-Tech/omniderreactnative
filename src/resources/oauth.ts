import { OmniderError, type JsonObject } from "../errors.js";
import type { HttpClient } from "../http/http-client.js";

export type CreateAuthorizationUrlParams = {
  clientId: string;
  redirectUri: string;
  scope?: string | ReadonlyArray<string>;
  state?: string;
  codeVerifier?: string;
};

export type AuthorizationUrlResult = {
  url: string;
  state: string;
  codeVerifier: string;
  codeChallenge: string;
};

export type ExchangeCodeParams = {
  code: string;
  redirectUri: string;
  clientId: string;
  codeVerifier: string;
};

export type RefreshParams = {
  refreshToken: string;
  clientId: string;
};

const VERIFIER_ALPHABET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~";

function randomUrlSafe(length: number): string {
  const bytes = new Uint8Array(length);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let out = "";
  for (let i = 0; i < length; i++) {
    out += VERIFIER_ALPHABET[bytes[i]! % VERIFIER_ALPHABET.length]!;
  }
  return out;
}

function base64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]!);
  }
  if (typeof btoa === "function") {
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  let result = "";
  let i = 0;
  while (i < binary.length) {
    const a = binary.charCodeAt(i++);
    const b = i < binary.length ? binary.charCodeAt(i++) : 0;
    const c = i < binary.length ? binary.charCodeAt(i++) : 0;
    const triple = (a << 16) | (b << 8) | c;
    result +=
      chars[(triple >> 18) & 63] +
      chars[(triple >> 12) & 63] +
      (i - 2 <= binary.length ? chars[(triple >> 6) & 63] : "=") +
      (i - 1 <= binary.length ? chars[triple & 63] : "=");
  }
  return result.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

/** Pure JS SHA-256 (sync) for ASCII input — React Native safe. */
function sha256Ascii(ascii: string): Uint8Array {
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1,
    0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
    0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
    0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
    0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
    0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
    0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
    0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
    0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);
  const msg = new Uint8Array(ascii.length);
  for (let i = 0; i < ascii.length; i++) msg[i] = ascii.charCodeAt(i) & 0xff;
  const bitLen = msg.length * 8;
  const padLen = ((msg.length + 9 + 63) & ~63) - msg.length;
  const padded = new Uint8Array(msg.length + padLen);
  padded.set(msg);
  padded[msg.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 4, bitLen, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);
  for (let offset = 0; offset < padded.length; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 =
        ((w[i - 15]! >>> 7) | (w[i - 15]! << 25)) ^
        ((w[i - 15]! >>> 18) | (w[i - 15]! << 14)) ^
        (w[i - 15]! >>> 3);
      const s1 =
        ((w[i - 2]! >>> 17) | (w[i - 2]! << 15)) ^
        ((w[i - 2]! >>> 19) | (w[i - 2]! << 13)) ^
        (w[i - 2]! >>> 10);
      w[i] = (w[i - 16]! + s0 + w[i - 7]! + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let hh = h7;

    for (let i = 0; i < 64; i++) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const ch = (e & f) ^ (~e & g);
      const t1 = (hh + S1 + ch + K[i]! + w[i]!) >>> 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;

      hh = g;
      g = f;
      f = e;
      e = (d + t1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (t1 + t2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + hh) >>> 0;
  }

  const out = new Uint8Array(32);
  const outView = new DataView(out.buffer);
  outView.setUint32(0, h0, false);
  outView.setUint32(4, h1, false);
  outView.setUint32(8, h2, false);
  outView.setUint32(12, h3, false);
  outView.setUint32(16, h4, false);
  outView.setUint32(20, h5, false);
  outView.setUint32(24, h6, false);
  outView.setUint32(28, h7, false);
  return out;
}

function codeChallengeS256(verifier: string): string {
  return base64Url(sha256Ascii(verifier));
}

function assertValidCodeVerifier(verifier: string): void {
  if (
    verifier.length < 43 ||
    verifier.length > 128 ||
    !/^[A-Za-z0-9\-._~]+$/.test(verifier)
  ) {
    throw new OmniderError(
      "code_verifier must be 43–128 characters from [A-Za-z0-9-._~].",
    );
  }
}

function normalizeScope(scope: string | ReadonlyArray<string>): string {
  if (Array.isArray(scope)) {
    return scope.map(String).map((s) => s.trim()).filter(Boolean).join(" ");
  }
  return String(scope).trim();
}

/** OAuth 2.1 Authorization Code + PKCE (S256). */
export class OAuth {
  constructor(private readonly http: HttpClient) {}

  createAuthorizationUrl(
    params: CreateAuthorizationUrlParams,
  ): AuthorizationUrlResult {
    const clientId = params.clientId?.trim() ?? "";
    const redirectUri = params.redirectUri?.trim() ?? "";
    if (!clientId) throw new OmniderError("client_id is required.");
    if (!redirectUri) throw new OmniderError("redirect_uri is required.");

    const state = params.state?.trim() || randomUrlSafe(32);
    const codeVerifier = params.codeVerifier?.trim() || randomUrlSafe(64);
    assertValidCodeVerifier(codeVerifier);
    const codeChallenge = codeChallengeS256(codeVerifier);

    const url = new URL("/oauth/authorize", `${this.http.baseUri}/`);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("client_id", clientId);
    url.searchParams.set("redirect_uri", redirectUri);
    url.searchParams.set("state", state);
    url.searchParams.set("code_challenge", codeChallenge);
    url.searchParams.set("code_challenge_method", "S256");
    if (params.scope !== undefined && params.scope !== "") {
      url.searchParams.set("scope", normalizeScope(params.scope));
    }

    return {
      url: url.toString(),
      state,
      codeVerifier,
      codeChallenge,
    };
  }

  exchangeCode(params: ExchangeCodeParams): Promise<JsonObject> {
    const code = params.code?.trim() ?? "";
    const redirectUri = params.redirectUri?.trim() ?? "";
    const clientId = params.clientId?.trim() ?? "";
    const codeVerifier = params.codeVerifier ?? "";
    if (!code || !redirectUri || !clientId || !codeVerifier) {
      throw new OmniderError(
        "code, redirect_uri, client_id, and code_verifier are required.",
      );
    }
    return this.http.postPublic("/oauth/token", {
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
      client_id: clientId,
      code_verifier: codeVerifier,
    });
  }

  refresh(params: RefreshParams): Promise<JsonObject> {
    const refreshToken = params.refreshToken?.trim() ?? "";
    const clientId = params.clientId?.trim() ?? "";
    if (!refreshToken || !clientId) {
      throw new OmniderError("refresh_token and client_id are required.");
    }
    return this.http.postPublic("/oauth/token", {
      grant_type: "refresh_token",
      refresh_token: refreshToken,
      client_id: clientId,
    });
  }
}