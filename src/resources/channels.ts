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

  /** GET /channels/:id/ai */
  ai(id: string): Promise<JsonObject> {
    return this.http.get(this.aiPath(id));
  }

  /** PATCH /channels/:id/ai — all sections or any subset. */
  updateAi(id: string, body: JsonObject): Promise<JsonObject> {
    return this.http.patch(this.aiPath(id), body);
  }

  /** GET /channels/:id/ai/persona */
  persona(id: string): Promise<JsonObject> {
    return this.http.get(this.personaPath(id));
  }

  /** PATCH /channels/:id/ai/persona — persona fields, unwrapped. */
  updatePersona(id: string, body: JsonObject): Promise<JsonObject> {
    return this.http.patch(this.personaPath(id), body);
  }

  /** GET /channels/:id/ai/auto-label */
  autoLabel(id: string): Promise<JsonObject> {
    return this.http.get(this.autoLabelPath(id));
  }

  /** PATCH /channels/:id/ai/auto-label — enabled and on_transfer, unwrapped. */
  updateAutoLabel(id: string, body: JsonObject): Promise<JsonObject> {
    return this.http.patch(this.autoLabelPath(id), body);
  }

  /** GET /channels/:id/ai/session-reminder */
  sessionReminder(id: string): Promise<JsonObject> {
    return this.http.get(this.sessionReminderPath(id));
  }

  /** PATCH /channels/:id/ai/session-reminder — gap and reminder fields, unwrapped. */
  updateSessionReminder(id: string, body: JsonObject): Promise<JsonObject> {
    return this.http.patch(this.sessionReminderPath(id), body);
  }

  private aiPath(id: string): string {
    return `/channels/${encodeURIComponent(id)}/ai`;
  }

  private personaPath(id: string): string {
    return `${this.aiPath(id)}/persona`;
  }

  private autoLabelPath(id: string): string {
    return `${this.aiPath(id)}/auto-label`;
  }

  private sessionReminderPath(id: string): string {
    return `${this.aiPath(id)}/session-reminder`;
  }
}
