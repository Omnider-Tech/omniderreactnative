import type { JsonObject } from "../errors.js";
import type { HttpClient, QueryValue } from "../http/http-client.js";

export type ConversationListParams = {
  page?: number;
  channel_id?: string;
  contact_id?: string;
  platform?: string;
  status?: string;
  unread?: boolean | string;
  search?: string;
};

export type ConversationFindParams = {
  contact_id?: string;
  phone?: string;
  channel_id?: string;
};

export type ConversationMessagesParams = {
  page?: number;
};

/** @see omniderrest/routes/conversationRoutes.js */
export class Conversations {
  constructor(private readonly http: HttpClient) {}

  /** GET /conversations */
  list(params: ConversationListParams = {}): Promise<JsonObject> {
    const query: Record<string, QueryValue> = {
      page: params.page,
      channel_id: params.channel_id,
      contact_id: params.contact_id,
      platform: params.platform,
      status: params.status,
      search: params.search,
    };
    if (params.unread !== undefined) {
      query.unread =
        typeof params.unread === "boolean"
          ? params.unread
            ? "true"
            : "false"
          : params.unread;
    }
    return this.http.get("/conversations", query);
  }

  /** GET /conversations/find */
  find(params: ConversationFindParams = {}): Promise<JsonObject> {
    return this.http.get("/conversations/find", {
      contact_id: params.contact_id,
      phone: params.phone,
      channel_id: params.channel_id,
    });
  }

  /** GET /conversations/:id/messages */
  messages(
    id: string,
    params: ConversationMessagesParams = {},
  ): Promise<JsonObject> {
    return this.http.get(`/conversations/${encodeURIComponent(id)}/messages`, {
      page: params.page,
    });
  }

  /** POST /conversations/send */
  send(body: JsonObject): Promise<JsonObject> {
    return this.http.post("/conversations/send", body);
  }

  /** PATCH /conversations/:id/assign */
  assign(id: string, body: JsonObject): Promise<JsonObject> {
    return this.http.patch(
      `/conversations/${encodeURIComponent(id)}/assign`,
      body,
    );
  }

  /** PATCH /conversations/:id/close */
  close(id: string): Promise<JsonObject> {
    return this.http.patch(`/conversations/${encodeURIComponent(id)}/close`);
  }

  /** PATCH /conversations/:id/reopen */
  reopen(id: string): Promise<JsonObject> {
    return this.http.patch(`/conversations/${encodeURIComponent(id)}/reopen`);
  }

  /** PUT /conversations/:id/labels/:labelId */
  addLabel(id: string, labelId: string): Promise<JsonObject> {
    return this.http.put(
      `/conversations/${encodeURIComponent(id)}/labels/${encodeURIComponent(labelId)}`,
    );
  }

  /** DELETE /conversations/:id/labels/:labelId */
  removeLabel(id: string, labelId: string): Promise<JsonObject> {
    return this.http.delete(
      `/conversations/${encodeURIComponent(id)}/labels/${encodeURIComponent(labelId)}`,
    );
  }
}
