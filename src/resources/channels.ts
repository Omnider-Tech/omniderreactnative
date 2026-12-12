import type { JsonObject } from "../errors.js";
import type { HttpClient, QueryValue } from "../http/http-client.js";

export type ChannelListParams = {
  page?: number;
  platform?: string;
  is_active?: boolean | string;
};

/** @see omniderrest/routes/channelRoutes.js */
export class Channels {
  constructor(private readonly http: HttpClient) {}

  /** GET /channels */
  list(params: ChannelListParams = {}): Promise<JsonObject> {
    const query: Record<string, QueryValue> = {
      page: params.page,
      platform: params.platform,
    };
    if (params.is_active !== undefined) {
      query.is_active =
        typeof params.is_active === "boolean"
          ? params.is_active
            ? "true"
            : "false"
          : params.is_active;
    }
    return this.http.get("/channels", query);
  }

  /** GET /channels/:id/connection */
  connection(id: string): Promise<JsonObject> {
    return this.http.get(`/channels/${encodeURIComponent(id)}/connection`);
  }
}
