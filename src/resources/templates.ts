import type { JsonObject } from "../errors.js";
import type { HttpClient, QueryValue } from "../http/http-client.js";

export type TemplateListParams = {
  page?: number;
  search?: string;
  message_type?: string;
  tag?: string;
  is_active?: boolean | string;
};

/** @see omniderrest/routes/templateRoutes.js */
export class Templates {
  constructor(private readonly http: HttpClient) {}

  /** GET /templates */
  list(params: TemplateListParams = {}): Promise<JsonObject> {
    const query: Record<string, QueryValue> = {
      page: params.page,
      search: params.search,
      message_type: params.message_type,
      tag: params.tag,
    };
    if (params.is_active !== undefined) {
      query.is_active =
        typeof params.is_active === "boolean"
          ? params.is_active
            ? "true"
            : "false"
          : params.is_active;
    }
    return this.http.get("/templates", query);
  }

  /** GET /templates/:id */
  retrieve(id: string): Promise<JsonObject> {
    return this.http.get(`/templates/${encodeURIComponent(id)}`);
  }
}