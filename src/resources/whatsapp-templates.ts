import type { JsonObject } from "../errors.js";
import type { HttpClient } from "../http/http-client.js";

export type WhatsappTemplateListParams = {
  channel_id?: string;
  page?: number;
  search?: string;
  language?: string;
  meta_status?: string;
  local_status?: string;
};

/** @see omniderrest/routes/whatsappTemplateRoutes.js */
export class WhatsappTemplates {
  constructor(private readonly http: HttpClient) {}

  /** GET /whatsapp-templates */
  list(params: WhatsappTemplateListParams = {}): Promise<JsonObject> {
    return this.http.get("/whatsapp-templates", {
      channel_id: params.channel_id,
      page: params.page,
      search: params.search,
      language: params.language,
      meta_status: params.meta_status,
      local_status: params.local_status,
    });
  }

  /** GET /whatsapp-templates/:id */
  retrieve(id: string): Promise<JsonObject> {
    return this.http.get(`/whatsapp-templates/${encodeURIComponent(id)}`);
  }
}