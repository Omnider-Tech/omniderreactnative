import type { JsonObject } from "../errors.js";
import type { HttpClient, QueryValue } from "../http/http-client.js";

export type EmailListParams = {
  page?: number;
  channel_id?: string;
  contact_id?: string;
  status?: string;
  unread?: boolean | string;
  search?: string;
  platform?: string;
};

export type EmailFindParams = {
  contact_id?: string;
  email?: string;
  channel_id?: string;
};

export type EmailMessagesParams = {
  page?: number;
};

/** @see omniderrest/routes/emailRoutes.js */
export class Emails {
  constructor(private readonly http: HttpClient) {}

  /** GET /emails */
  list(params: EmailListParams = {}): Promise<JsonObject> {
    const query: Record<string, QueryValue> = {
      page: params.page,
      channel_id: params.channel_id,
      contact_id: params.contact_id,
      status: params.status,
      search: params.search,
      platform: params.platform,
    };
    if (params.unread !== undefined) {
      query.unread =
        typeof params.unread === "boolean"
          ? params.unread
            ? "true"
            : "false"
          : params.unread;
    }
    return this.http.get("/emails", query);
  }

  /** GET /emails/find */
  find(params: EmailFindParams = {}): Promise<JsonObject> {
    return this.http.get("/emails/find", {
      contact_id: params.contact_id,
      email: params.email,
      channel_id: params.channel_id,
    });
  }

  /** GET /emails/:id/messages */
  messages(id: string, params: EmailMessagesParams = {}): Promise<JsonObject> {
    return this.http.get(`/emails/${encodeURIComponent(id)}/messages`, {
      page: params.page,
    });
  }

  /** POST /emails/send */
  send(body: JsonObject): Promise<JsonObject> {
    return this.http.post("/emails/send", body);
  }

  /** POST /emails/:conversationId/reply */
  reply(conversationId: string, body: JsonObject): Promise<JsonObject> {
    return this.http.post(
      `/emails/${encodeURIComponent(conversationId)}/reply`,
      body,
    );
  }

  /** GET /emails/:id/status */
  status(id: string): Promise<JsonObject> {
    return this.http.get(`/emails/${encodeURIComponent(id)}/status`);
  }
}
