import { HttpClient } from "./http/http-client.js";
import { Contacts } from "./resources/contacts.js";
import { OAuth } from "./resources/oauth.js";

export type OmniderClientOptions = {
  baseUri?: string;
  timeoutMs?: number;
  /** Override fetch (tests / custom runtimes). */
  fetch?: typeof fetch;
};

export const DEFAULT_BASE_URI = "https://rest.omnider.com";

/**
 * Omnider REST API client.
 *
 * Empty `apiKey` is allowed for OAuth bootstrap (`oauth.createAuthorizationUrl`).
 */
export class OmniderClient {
  readonly apiKey: string;
  readonly baseUri: string;
  readonly contacts: Contacts;
  readonly oauth: OAuth;

  private readonly http: HttpClient;

  constructor(apiKey: string = "", options: OmniderClientOptions = {}) {
    this.apiKey = apiKey;
    this.baseUri = (options.baseUri ?? DEFAULT_BASE_URI).replace(/\/$/, "");
    this.http = new HttpClient({
      baseUri: this.baseUri,
      apiKey: this.apiKey,
      timeoutMs: options.timeoutMs,
      fetchImpl: options.fetch,
    });
    this.contacts = new Contacts(this.http);
    this.oauth = new OAuth(this.http);
  }
}

export default OmniderClient;
