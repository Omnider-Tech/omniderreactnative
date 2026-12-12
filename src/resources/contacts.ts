import type { JsonObject, JsonValue } from "../errors.js";
import type { HttpClient, QueryValue } from "../http/http-client.js";

export type ContactListParams = {
  page?: number;
  search?: string;
  channel_id?: string;
  platform?: string;
};

export type ContactFindParams = {
  phone?: string | ReadonlyArray<string>;
  whatsapp?: string | ReadonlyArray<string>;
  email?: string | ReadonlyArray<string>;
};

/**
 * Contacts resource — mirrors omniderrest `/contacts` routes.
 *
 * @see routes/contactRoutes.js
 */
export class Contacts {
  constructor(private readonly http: HttpClient) {}

  /** GET /contacts */
  list(params: ContactListParams = {}): Promise<JsonObject> {
    return this.http.get("/contacts", {
      page: params.page,
      search: params.search,
      channel_id: params.channel_id,
      platform: params.platform,
    });
  }

  /** GET /contacts/find */
  find(params: ContactFindParams = {}): Promise<JsonObject> {
    const query: Record<string, QueryValue> = {};
    if (params.phone !== undefined) query.phone = params.phone;
    if (params.whatsapp !== undefined) query.whatsapp = params.whatsapp;
    if (params.email !== undefined) query.email = params.email;
    return this.http.get("/contacts/find", query);
  }

  /** GET /contacts/:id */
  retrieve(id: string): Promise<JsonObject> {
    return this.http.get(`/contacts/${encodeURIComponent(id)}`);
  }

  /** POST /contacts */
  create(body: JsonObject): Promise<JsonObject> {
    return this.http.post("/contacts", body);
  }

  /** POST /contacts/capture */
  capture(body: JsonObject): Promise<JsonObject> {
    return this.http.post("/contacts/capture", body);
  }

  /** PUT /contacts/:id */
  update(id: string, body: JsonObject): Promise<JsonObject> {
    return this.http.put(`/contacts/${encodeURIComponent(id)}`, body);
  }

  /** PUT /contacts/update (upsert by identity) */
  upsert(body: JsonObject): Promise<JsonObject> {
    return this.http.put("/contacts/update", body as JsonValue);
  }
}
