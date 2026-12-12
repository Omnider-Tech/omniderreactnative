import type { JsonObject } from "../errors.js";
import type { HttpClient } from "../http/http-client.js";

/** @see omniderrest/routes/messageRoutes.js */
export class Messages {
  constructor(private readonly http: HttpClient) {}

  /** GET /messages/:id/status */
  status(id: string): Promise<JsonObject> {
    return this.http.get(`/messages/${encodeURIComponent(id)}/status`);
  }
}
