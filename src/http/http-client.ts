import {
  OmniderApiError,
  OmniderError,
  type JsonObject,
  type JsonValue,
} from "../errors.js";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type QueryValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | ReadonlyArray<string | number | boolean>;

export type QueryParams = Record<string, QueryValue>;

export type HttpRequestOptions = {
  method?: HttpMethod;
  path: string;
  query?: QueryParams;
  body?: JsonValue;
  headers?: Record<string, string>;
  /** Skip Authorization / X-API-Token (OAuth token endpoint). */
  public?: boolean;
};

export type HttpClientOptions = {
  baseUri: string;
  apiKey: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
};

function appendQuery(url: URL, query?: QueryParams): void {
  if (!query) return;

  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null) continue;

    if (Array.isArray(value)) {
      for (const item of value) {
        url.searchParams.append(key, String(item));
      }
      continue;
    }

    url.searchParams.set(key, String(value));
  }
}

function messageFromBody(body: JsonObject | string | null, status: number): string {
  if (body && typeof body === "object") {
    const error = body.error;
    if (typeof error === "string" && error) return error;
    const message = body.message;
    if (typeof message === "string" && message) return message;
  }
  if (typeof body === "string" && body) return body;
  return `Omnider API request failed with status ${status}`;
}

export class HttpClient {
  readonly baseUri: string;
  readonly apiKey: string;
  readonly timeoutMs: number;
  private readonly fetchImpl: typeof fetch;

  constructor(options: HttpClientOptions) {
    this.baseUri = options.baseUri.replace(/\/$/, "");
    this.apiKey = options.apiKey;
    this.timeoutMs = options.timeoutMs ?? 30_000;
    this.fetchImpl = options.fetchImpl ?? globalThis.fetch.bind(globalThis);

    if (typeof this.fetchImpl !== "function") {
      throw new OmniderError("fetch is not available in this runtime.");
    }
  }

  async request<T = JsonObject>(options: HttpRequestOptions): Promise<T> {
    const url = new URL(
      options.path.startsWith("/") ? options.path.slice(1) : options.path,
      `${this.baseUri}/`,
    );
    appendQuery(url, options.query);

    const method = options.method ?? "GET";
    const headers: Record<string, string> = {
      Accept: "application/json",
      ...options.headers,
    };
    if (!options.public && this.apiKey) {
      headers.Authorization = `Bearer ${this.apiKey}`;
      headers["X-API-Token"] = this.apiKey;
    }

    const init: RequestInit = { method, headers };

    if (options.body !== undefined) {
      headers["Content-Type"] = "application/json";
      init.body = JSON.stringify(options.body);
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    init.signal = controller.signal;

    let response: Response;
    try {
      response = await this.fetchImpl(url, init);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        throw new OmniderError(
          `Omnider API request timed out after ${this.timeoutMs}ms`,
        );
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }

    const text = await response.text();
    let parsed: JsonObject | string | null = null;

    if (text) {
      try {
        parsed = JSON.parse(text) as JsonObject;
      } catch {
        parsed = text;
      }
    }

    if (!response.ok) {
      throw new OmniderApiError(
        messageFromBody(parsed, response.status),
        response.status,
        parsed,
      );
    }

    if (parsed === null) {
      return {} as T;
    }

    if (typeof parsed === "string") {
      return { raw: parsed } as T;
    }

    return parsed as T;
  }

  get<T = JsonObject>(path: string, query?: QueryParams): Promise<T> {
    return this.request<T>({ method: "GET", path, query });
  }

  post<T = JsonObject>(path: string, body?: JsonValue): Promise<T> {
    return this.request<T>({ method: "POST", path, body });
  }

  postPublic<T = JsonObject>(path: string, body?: JsonValue): Promise<T> {
    return this.request<T>({ method: "POST", path, body, public: true });
  }

  put<T = JsonObject>(path: string, body?: JsonValue): Promise<T> {
    return this.request<T>({ method: "PUT", path, body });
  }

  patch<T = JsonObject>(path: string, body?: JsonValue): Promise<T> {
    return this.request<T>({ method: "PATCH", path, body });
  }

  delete<T = JsonObject>(path: string, query?: QueryParams): Promise<T> {
    return this.request<T>({ method: "DELETE", path, query });
  }
}
