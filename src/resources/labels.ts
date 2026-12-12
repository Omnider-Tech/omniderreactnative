import type { JsonObject } from "../errors.js";
import type { HttpClient } from "../http/http-client.js";

export type LabelListParams = {
  page?: number;
};

/** @see omniderrest/routes/labelRoutes.js */
export class Labels {
  constructor(private readonly http: HttpClient) {}

  /** GET /labels */
  list(params: LabelListParams = {}): Promise<JsonObject> {
    return this.http.get("/labels", { page: params.page });
  }
}