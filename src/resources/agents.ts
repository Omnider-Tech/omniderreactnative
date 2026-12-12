import type { JsonObject } from "../errors.js";
import type { HttpClient } from "../http/http-client.js";

export type AgentListParams = {
  page?: number;
  department_id?: string;
};

/** @see omniderrest/routes/agentRoutes.js */
export class Agents {
  constructor(private readonly http: HttpClient) {}

  /** GET /agents */
  list(params: AgentListParams = {}): Promise<JsonObject> {
    return this.http.get("/agents", {
      page: params.page,
      department_id: params.department_id,
    });
  }
}