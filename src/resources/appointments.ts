import type { JsonObject } from "../errors.js";
import type { HttpClient, QueryValue } from "../http/http-client.js";

export type AppointmentAvailabilityParams = {
  date?: string;
};

/** @see omniderrest/routes/appointmentRoutes.js */
export class Appointments {
  constructor(private readonly http: HttpClient) {}

  /** GET /appointments/availability */
  availability(params: AppointmentAvailabilityParams = {}): Promise<JsonObject> {
    const query: Record<string, QueryValue> = {};
    if (params.date !== undefined) {
      query.date = params.date;
    }
    return this.http.get("/appointments/availability", query);
  }

  /** POST /appointments */
  create(body: JsonObject): Promise<JsonObject> {
    return this.http.post("/appointments", body);
  }

  /** GET /appointments/:id */
  retrieve(id: string): Promise<JsonObject> {
    return this.http.get(`/appointments/${encodeURIComponent(id)}`);
  }

  /** PATCH /appointments/:id — defaults to status=cancelled */
  cancel(
    id: string,
    body: JsonObject = { status: "cancelled" },
  ): Promise<JsonObject> {
    return this.http.patch(`/appointments/${encodeURIComponent(id)}`, body);
  }
}
