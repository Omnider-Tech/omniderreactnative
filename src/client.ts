import { OmniderError } from "./errors.js";
import { HttpClient } from "./http/http-client.js";
import { Contacts } from "./resources/contacts.js";

export type OmniderClientOptions = {
  baseUri?: string;
  timeoutMs?: number;
  /** Override fetch (tests / custom runtimes). */
  fetch?: typeof fetch;
};

export const DEFAULT_BASE_URI = "https://rest.omnider.com";

/**
 * Omnider REST API client.
 */
export class OmniderClient {
  readonly apiKey: string;
  readonly baseUri: string;
  readonly contacts: Contacts;

  private readonly http: HttpClient;

  constructor(apiKey: string, options: OmniderClientOptions = {}) {
    if (!apiKey) {
      throw new OmniderError("Omnider API key must not be empty.");
    }

    this.apiKey = apiKey;
    this.baseUri = (options.baseUri ?? DEFAULT_BASE_URI).replace(/\/$/, "");
    this.http = new HttpClient({
      baseUri: this.baseUri,
      apiKey: this.apiKey,
      timeoutMs: options.timeoutMs,
      fetchImpl: options.fetch,
    });
    this.contacts = new Contacts(this.http);
  }
}

export default OmniderClient;
