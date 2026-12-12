import type { JsonObject } from "../errors.js";
import type { HttpClient, QueryValue } from "../http/http-client.js";

export type CallListParams = {
  page?: number;
  limit?: number;
  channel_id?: string;
  direction?: string;
  status?: string;
  from?: string;
  to?: string;
};

/** @see omniderrest/routes/callRoutes.js */
export class Calls {
  constructor(private readonly http: HttpClient) {}

  /** GET /calls */
  list(params: CallListParams = {}): Promise<JsonObject> {
    const query: Record<string, QueryValue> = {
      page: params.page,
      limit: params.limit,
      channel_id: params.channel_id,
      direction: params.direction,
      status: params.status,
      from: params.from,
      to: params.to,
    };
    return this.http.get("/calls", query);
  }

  /** GET /calls/:id */
  retrieve(id: string): Promise<JsonObject> {
    return this.http.get(`/calls/${encodeURIComponent(id)}`);
  }

  /** POST /calls/dial */
  dial(body: JsonObject): Promise<JsonObject> {
    return this.http.post("/calls/dial", body);
  }
}
