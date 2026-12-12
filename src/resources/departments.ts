import type { JsonObject } from "../errors.js";
import type { HttpClient } from "../http/http-client.js";

export type DepartmentListParams = {
  page?: number;
};

/** @see omniderrest/routes/departmentRoutes.js */
export class Departments {
  constructor(private readonly http: HttpClient) {}

  /** GET /departments */
  list(params: DepartmentListParams = {}): Promise<JsonObject> {
    return this.http.get("/departments", { page: params.page });
  }
}