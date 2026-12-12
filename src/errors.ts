export type JsonValue =
  | null
  | boolean
  | number
  | string
  | JsonValue[]
  | { [key: string]: JsonValue };

export type JsonObject = { [key: string]: JsonValue };

export class OmniderError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OmniderError";
  }
}

export class OmniderApiError extends OmniderError {
  readonly statusCode: number;
  readonly body: JsonObject | string | null;

  constructor(
    message: string,
    statusCode: number,
    body: JsonObject | string | null = null,
  ) {
    super(message);
    this.name = "OmniderApiError";
    this.statusCode = statusCode;
    this.body = body;
  }
}
