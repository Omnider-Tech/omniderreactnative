import type { JsonObject } from "../errors.js";
import type { HttpClient, QueryValue } from "../http/http-client.js";

export type CampaignListParams = {
  page?: number;
  search?: string;
  channel_id?: string;
  status?: string;
  is_active?: boolean | string;
};

/** @see omniderrest/routes/campaignRoutes.js */
export class Campaigns {
  constructor(private readonly http: HttpClient) {}

  /** GET /campaigns */
  list(params: CampaignListParams = {}): Promise<JsonObject> {
    const query: Record<string, QueryValue> = {
      page: params.page,
      search: params.search,
      channel_id: params.channel_id,
      status: params.status,
    };
    if (params.is_active !== undefined) {
      query.is_active =
        typeof params.is_active === "boolean"
          ? params.is_active
            ? "true"
            : "false"
          : params.is_active;
    }
    return this.http.get("/campaigns", query);
  }
}
